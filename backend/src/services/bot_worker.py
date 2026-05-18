"""
AI Bot Worker - 自动回复服务
随 FastAPI 应用启动，负责对开启 AI 托管的会话自动生成回复
"""
import asyncio
import logging
from datetime import datetime
from typing import Optional, List, Dict, Any

import asyncpg
import httpx

from ..core.config import get_settings
from ..db.database import get_pool

logger = logging.getLogger(__name__)
settings = get_settings()


class BotWorker:
    """AI Bot Worker - 处理自动回复"""

    def __init__(self):
        self.pool: Optional[asyncpg.Pool] = None
        self.running = False
        self._task: Optional[asyncio.Task] = None
        self._processed_conversations: set = set()

    async def start(self):
        """启动 worker"""
        logger.info("[BotWorker] 启动 AI Bot Worker")
        self.pool = await get_pool()
        self.running = True
        self._task = asyncio.create_task(self._run())
        logger.info("[BotWorker] AI Bot Worker 已启动")

    async def stop(self):
        """停止 worker"""
        logger.info("[BotWorker] 正在停止 AI Bot Worker")
        self.running = False
        if self._task:
            self._task.cancel()
            try:
                await self._task
            except asyncio.CancelledError:
                pass
        logger.info("[BotWorker] AI Bot Worker 已停止")

    async def _run(self):
        """主循环"""
        while self.running:
            try:
                await self.process_all_companies()
                await asyncio.sleep(10)
            except asyncio.CancelledError:
                break
            except Exception as e:
                logger.error(f"[BotWorker] 处理异常: {e}")
                await asyncio.sleep(5)

    async def process_all_companies(self):
        """获取所有开启了AI托管的企业，处理其待回复会话"""
        async with self.pool.acquire() as conn:
            rows = await conn.fetch(
                'SELECT "companyId" FROM "BotConfig" WHERE enabled = true'
            )

            for row in rows:
                company_id = row['companyId']
                try:
                    await self.process_company_conversations(company_id)
                except Exception as e:
                    logger.error(f"[BotWorker] 处理企业 {company_id} 会话失败: {e}")

    async def process_company_conversations(self, company_id: str):
        """处理单个企业的待回复会话"""
        async with self.pool.acquire() as conn:
            query = """
                SELECT
                    c.id as conversation_id,
                    c."contactId" as contact_id,
                    c."dyOpenId" as dy_open_id,
                    ct."dyNickname" as dy_nickname,
                    c."unreadCount" as unread_count,
                    c."companyId" as company_id,
                    c."userId" as user_id
                FROM "DYConversation" c
                JOIN "DYContact" ct ON c."contactId" = ct.id
                WHERE c."isDeleted" = false
                  AND c."unreadCount" > 0
                  AND c."companyId" = $1
                  AND c."dyOpenId" IN (
                      SELECT DISTINCT "dyOpenId"
                      FROM "DYMessage"
                      WHERE "direction" = 'RECEIVE'
                        AND "isRead" = false
                        AND "companyId" = $1
                  )
                ORDER BY c."lastMessageAt" ASC
                LIMIT 50
            """
            rows = await conn.fetch(query, company_id)

            for row in rows:
                conv_id = row['conversation_id']
                if conv_id in self._processed_conversations:
                    continue

                try:
                    await self.process_conversation(dict(row))
                    self._processed_conversations.add(conv_id)
                except Exception as e:
                    logger.error(f"[BotWorker] 处理会话 {conv_id} 失败: {e}")

            if len(self._processed_conversations) > 1000:
                self._processed_conversations.clear()

    async def process_conversation(self, conversation: Dict[str, Any]):
        """处理单个会话"""
        contact_id = conversation['contact_id']
        dy_open_id = conversation['dy_open_id']
        company_id = conversation['company_id']
        user_id = conversation['user_id']

        async with self.pool.acquire() as conn:
            msg_query = """
                SELECT direction, content, "createdAt"
                FROM "DYMessage"
                WHERE "contactId" = $1
                  AND "companyId" = $2
                  AND "userId" = $3
                ORDER BY "createdAt" DESC
                LIMIT 20
            """
            msg_rows = await conn.fetch(msg_query, contact_id, company_id, user_id)

            if not msg_rows:
                return

            messages = []
            for row in reversed(msg_rows):
                role = "user" if row['direction'] == 'RECEIVE' else "assistant"
                messages.append({
                    "role": role,
                    "content": row['content']
                })

            ai_reply = await self.generate_reply(messages)

            if ai_reply:
                await self.send_ai_reply(
                    conn=conn,
                    contact_id=contact_id,
                    dy_open_id=dy_open_id,
                    company_id=company_id,
                    user_id=user_id,
                    content=ai_reply
                )

                await conn.execute("""
                    UPDATE "DYConversation"
                    SET "unreadCount" = 0,
                        "lastMessageContent" = $1,
                        "lastMessageAt" = NOW()
                    WHERE "contactId" = $2
                      AND "companyId" = $3
                """, ai_reply[:100], contact_id, company_id)

    async def generate_reply(self, messages: List[Dict[str, str]]) -> Optional[str]:
        """调用 MiniMax API 生成回复"""
        if not settings.ai.minimax_api_key:
            logger.warning("[BotWorker] MiniMax API Key 未配置")
            return None

        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                system_prompt = """你是一个专业、友好的抖音客服助手。请根据对话历史，生成一条简洁、温暖的回复消息。

要求：
1. 回复长度控制在 50 字以内
2. 语气友好、专业
3. 如果客户有问题，尽量提供帮助
4. 如果是问候，可以适当热情
5. 不要使用表情符号
6. 直接回复客户的问题或需求，不要添加"亲爱的用户"等开场白"""

                all_messages = [{"role": "system", "content": system_prompt}] + messages

                response = await client.post(
                    f"{settings.ai.minimax_base_url}/text/chatcompletion_v2",
                    headers={
                        "Authorization": f"Bearer {settings.ai.minimax_api_key}",
                        "Content-Type": "application/json"
                    },
                    json={
                        "model": settings.ai.minimax_model,
                        "messages": all_messages,
                        "temperature": 0.7,
                        "max_tokens": 200
                    }
                )

                if response.status_code == 200:
                    result = response.json()
                    return result.get("choices", [{}])[0].get("message", {}).get("content", "").strip()
                else:
                    logger.error(f"[BotWorker] MiniMax API 错误: {response.status_code} - {response.text}")
                    return None

        except Exception as e:
            logger.error(f"[BotWorker] 调用 MiniMax API 失败: {e}")
            return None

    async def send_ai_reply(
        self,
        conn: asyncpg.Connection,
        contact_id: str,
        dy_open_id: str,
        company_id: str,
        user_id: str,
        content: str
    ):
        """发送 AI 回复并保存到数据库"""
        now = datetime.now()

        await conn.execute("""
            INSERT INTO "DYMessage" (
                id, "userId", "companyId", "contactId", "dyOpenId",
                direction, "messageType", content, status,
                "isRead", "isBot", "createdAt", "updatedAt"
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
        """,
            f"bot_{now.timestamp()}",
            user_id,
            company_id,
            contact_id,
            dy_open_id,
            "SEND",
            "TEXT",
            content,
            "SENT",
            True,
            True,
            now,
            now
        )

        logger.info(f"[BotWorker] AI 回复已保存: contact_id={contact_id}, content={content[:30]}...")


bot_worker = BotWorker()