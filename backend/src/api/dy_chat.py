"""
抖音私信聊天管理 API endpoints.
"""
import json
import logging
from typing import Optional, List
from datetime import datetime

import pika
from pydantic import BaseModel
from fastapi import APIRouter, Depends, HTTPException

from .base import get_current_user
from ..core.config import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()

router = APIRouter(prefix="/dy", tags=["抖音私信"])


# ============ Pydantic Models ============

class DYConversationItem(BaseModel):
    id: str
    contact_id: str
    dy_open_id: str
    dy_nickname: str
    dy_avatar: Optional[str]
    last_message_content: Optional[str]
    last_message_at: Optional[datetime]
    unread_count: int
    is_top: bool
    intent_level: Optional[str] = None


class DYMessageItem(BaseModel):
    id: str
    contact_id: str
    direction: str
    message_type: str
    content: str
    media_url: Optional[str]
    status: str
    is_read: bool
    is_bot: bool = False
    created_at: datetime


class DYSendMessageRequest(BaseModel):
    contact_id: str
    dy_open_id: str
    content: str
    message_type: str = "TEXT"


class DYContactItem(BaseModel):
    id: str
    dy_open_id: str
    dy_sec_uid: str
    dy_nickname: str
    dy_avatar: Optional[str]
    remark: Optional[str]
    phone: Optional[str]
    status: str
    last_message_at: Optional[datetime]


class DYPollResponse(BaseModel):
    has_changes: bool
    conversations: Optional[List[DYConversationItem]] = None
    message_count: Optional[int] = None
    stats: Optional['DYStatsResponse'] = None


class DYStatsResponse(BaseModel):
    pending_count: int
    today_new_count: int
    replied_count: int
    lost_warning_count: int


# ============ RabbitMQ Helper ============

def get_rabbitmq_channel():
    """获取 RabbitMQ 连接通道"""
    credentials = pika.PlainCredentials(
        settings.rabbitmq.user,
        settings.rabbitmq.password
    )
    parameters = pika.ConnectionParameters(
        host=settings.rabbitmq.host,
        port=settings.rabbitmq.port,
        virtual_host=settings.rabbitmq.virtual_host,
        credentials=credentials,
        heartbeat=600,
        blocked_connection_timeout=300,
    )
    connection = pika.BlockingConnection(parameters)
    return connection.channel()


def publish_message_to_queue(message_body: dict) -> bool:
    """发布消息到 RabbitMQ 队列"""
    try:
        channel = get_rabbitmq_channel()

        channel.queue_declare(
            queue=settings.rabbitmq.queue_name,
            durable=True,
            passive=True,
        )
        channel.exchange_declare(
            exchange=settings.rabbitmq.exchange_name,
            exchange_type='direct',
            durable=True,
        )
        try:
            channel.queue_bind(
                queue=settings.rabbitmq.queue_name,
                exchange=settings.rabbitmq.exchange_name,
                routing_key=settings.rabbitmq.queue_name,
            )
        except Exception as bind_err:
            if 'inequivalent arg' in str(bind_err) or 'already exists' in str(bind_err):
                logger.warning(f"Queue binding already exists: {bind_err}")
            else:
                raise

        properties = pika.BasicProperties(
            delivery_mode=2,
            content_type='application/json',
        )

        channel.basic_publish(
            exchange=settings.rabbitmq.exchange_name,
            routing_key=settings.rabbitmq.queue_name,
            body=json.dumps(message_body, ensure_ascii=False).encode('utf-8'),
            properties=properties,
        )

        logger.info(f"消息发布成功: dy_open_id={message_body.get('dy_open_id')}")
        return True

    except Exception as e:
        logger.error(f"消息发布失败: {e}")
        return False
    finally:
        try:
            channel.connection.close()
        except Exception:
            pass


# ============ API Endpoints ============

@router.get("/conversations", response_model=List[DYConversationItem])
async def get_conversations(
    platform: Optional[str] = "DOUYIN",
    status: Optional[str] = None,
    user_data: dict = Depends(get_current_user)
):
    """
    获取抖音会话列表

    - **platform**: 平台类型，默认 DOUYIN
    - **status**: 筛选状态 (UNREAD/READ/REPLIED)
    """
    from ..db.database import get_db_connection

    company_id = user_data.get("company_id")
    user_id = user_data.get("sub")

    async with get_db_connection() as conn:
        query = """
            SELECT
                c.id,
                c."contactId" as contact_id,
                c."dyOpenId" as dy_open_id,
                ct."dyNickname" as dy_nickname,
                ct."dyAvatar" as dy_avatar,
                c."lastMessageContent" as last_message_content,
                c."lastMessageAt" as last_message_at,
                c."unreadCount" as unread_count,
                c."isTop" as is_top,
                CASE
                    WHEN l.tags::text LIKE '%高意向%' THEN '高'
                    WHEN l.tags::text LIKE '%中意向%' THEN '中'
                    WHEN l.tags::text LIKE '%低意向%' THEN '低'
                    ELSE NULL
                END as intent_level
            FROM "DYConversation" c
            JOIN "DYContact" ct ON c."contactId" = ct.id
            LEFT JOIN "Lead" l ON l."platformUid" = c."dyOpenId" AND l."companyId" = c."companyId"
            WHERE c."companyId" = $1
              AND c."userId" = $2
              AND c."isDeleted" = false
        """
        params = [company_id, user_id]

        if status:
            query += f" AND c.status = ${len(params) + 1}"
            params.append(status)

        query += " ORDER BY c.\"lastMessageAt\" DESC NULLS LAST"

        rows = await conn.fetch(query, *params)
        return [DYConversationItem(**dict(row)) for row in rows]


@router.get("/conversations/{contact_id}/messages", response_model=List[DYMessageItem])
async def get_messages(
    contact_id: str,
    limit: int = 100,
    user_data: dict = Depends(get_current_user)
):
    """
    获取指定联系人的消息历史

    - **contact_id**: 联系人 ID
    - **limit**: 返回消息数量限制，默认 100
    """
    from ..db.database import get_db_connection

    company_id = user_data.get("company_id")
    user_id = user_data.get("sub")

    async with get_db_connection() as conn:
        query = """
            SELECT
                id,
                "contactId" as contact_id,
                direction,
                "messageType" as message_type,
                content,
                "mediaUrl" as media_url,
                status,
                "isRead" as is_read,
                "isBot" as is_bot,
                "createdAt" as created_at
            FROM "DYMessage"
            WHERE "contactId" = $1
              AND "companyId" = $2
              AND "userId" = $3
            ORDER BY "createdAt" DESC
            LIMIT $4
        """

        rows = await conn.fetch(query, contact_id, company_id, user_id, limit)

        messages = [DYMessageItem(**dict(row)) for row in rows]
        return list(reversed(messages))


@router.post("/messages/send")
async def send_message(
    request: DYSendMessageRequest,
    user_data: dict = Depends(get_current_user)
):
    """
    发送消息到 RabbitMQ 队列

    - **contact_id**: 联系人 ID
    - **dy_open_id**: 抖音用户 Open ID
    - **content**: 消息内容
    - **message_type**: 消息类型，默认 TEXT
    """
    company_id = user_data.get("company_id")
    user_id = user_data.get("sub")

    message_body = {
        "user_id": user_id,
        "company_id": company_id,
        "dy_open_id": request.dy_open_id,
        "content": request.content,
        "direction": "SEND",
        "message_type": request.message_type,
        "status": "SENT",
    }

    success = publish_message_to_queue(message_body)

    if not success:
        raise HTTPException(status_code=500, detail="消息发送失败")

    return {"success": True, "message": "消息已发送到队列"}


@router.get("/contacts/search", response_model=List[DYContactItem])
async def search_contacts(
    keyword: str,
    limit: int = 20,
    user_data: dict = Depends(get_current_user)
):
    """
    搜索联系人

    - **keyword**: 搜索关键词（昵称或 Open ID）
    - **limit**: 返回数量限制，默认 20
    """
    from ..db.database import get_db_connection

    company_id = user_data.get("company_id")
    user_id = user_data.get("sub")

    async with get_db_connection() as conn:
        query = """
            SELECT
                id,
                "dyOpenId" as dy_open_id,
                "dySecUid" as dy_sec_uid,
                "dyNickname" as dy_nickname,
                "dyAvatar" as dy_avatar,
                remark,
                phone,
                status,
                "lastMessageAt" as last_message_at
            FROM "DYContact"
            WHERE "companyId" = $1
              AND "userId" = $2
              AND (
                  "dyNickname" ILIKE $3
                  OR "dyOpenId" ILIKE $3
                  OR remark ILIKE $3
              )
            ORDER BY "lastMessageAt" DESC NULLS LAST
            LIMIT $4
        """

        search_pattern = f"%{keyword}%"
        rows = await conn.fetch(query, company_id, user_id, search_pattern, limit)
        return [DYContactItem(**dict(row)) for row in rows]


@router.get("/stats", response_model=DYStatsResponse)
async def get_stats(
    platform: Optional[str] = "DOUYIN",
    user_data: dict = Depends(get_current_user)
):
    """
    获取私信统计数据

    - **platform**: 平台类型，默认 DOUYIN
    """
    from ..db.database import get_db_connection

    company_id = user_data.get("company_id")
    user_id = user_data.get("sub")

    async with get_db_connection() as conn:
        pending_query = """
            SELECT COUNT(*) as count
            FROM "DYConversation"
            WHERE "companyId" = $1
              AND "userId" = $2
              AND "isDeleted" = false
              AND "dyOpenId" IN (
                  SELECT DISTINCT "dyOpenId"
                  FROM "DYMessage"
                  WHERE "companyId" = $1
                    AND "direction" = 'RECEIVE'
                    AND "isRead" = false
              )
        """
        pending_row = await conn.fetchrow(pending_query, company_id, user_id)
        pending_count = pending_row['count'] if pending_row else 0

        today_start = datetime.now().replace(hour=0, minute=0, second=0, microsecond=0)
        today_new_query = """
            SELECT COUNT(*) as count
            FROM "DYConversation"
            WHERE "companyId" = $1
              AND "userId" = $2
              AND "createdAt" >= $3
        """
        today_row = await conn.fetchrow(today_new_query, company_id, user_id, today_start)
        today_new_count = today_row['count'] if today_row else 0

        replied_query = """
            SELECT COUNT(*) as count
            FROM "DYConversation"
            WHERE "companyId" = $1
              AND "userId" = $2
              AND "isDeleted" = false
              AND "dyOpenId" IN (
                  SELECT DISTINCT "dyOpenId"
                  FROM "DYMessage"
                  WHERE "companyId" = $1
                    AND "direction" = 'SEND'
              )
        """
        replied_row = await conn.fetchrow(replied_query, company_id, user_id)
        replied_count = replied_row['count'] if replied_row else 0

        lost_warning_query = """
            SELECT COUNT(*) as count
            FROM "DYConversation"
            WHERE "companyId" = $1
              AND "userId" = $2
              AND "isDeleted" = false
              AND "lastMessageAt" < NOW() - INTERVAL '2 hours'
              AND "dyOpenId" IN (
                  SELECT DISTINCT "dyOpenId"
                  FROM "DYMessage"
                  WHERE "companyId" = $1
                    AND "direction" = 'RECEIVE'
                    AND "isRead" = false
              )
        """
        lost_row = await conn.fetchrow(lost_warning_query, company_id, user_id)
        lost_warning_count = lost_row['count'] if lost_row else 0

        return DYStatsResponse(
            pending_count=pending_count,
            today_new_count=today_new_count,
            replied_count=replied_count,
            lost_warning_count=lost_warning_count,
        )


@router.post("/conversations/{contact_id}/mark-read")
async def mark_conversation_read(
    contact_id: str,
    user_data: dict = Depends(get_current_user)
):
    """
    将会话标记为已读

    - **contact_id**: 联系人 ID
    """
    from ..db.database import get_db_connection

    company_id = user_data.get("company_id")
    user_id = user_data.get("sub")

    async with get_db_connection() as conn:
        await conn.execute("""
            UPDATE "DYMessage"
            SET "isRead" = true, "readAt" = NOW()
            WHERE "contactId" = $1
              AND "companyId" = $2
              AND "userId" = $3
              AND "direction" = 'RECEIVE'
              AND "isRead" = false
        """, contact_id, company_id, user_id)

        await conn.execute("""
            UPDATE "DYConversation"
            SET "unreadCount" = 0
            WHERE "contactId" = $1
              AND "companyId" = $2
              AND "userId" = $3
        """, contact_id, company_id, user_id)

    return {"success": True}


@router.get("/poll", response_model=DYPollResponse)
async def poll_updates(
    since: float,
    contact_id: Optional[str] = None,
    user_data: dict = Depends(get_current_user)
):
    """
    轮询检查会话和消息更新（懒刷新）

    - **since**: 上次轮询的时间戳（Unix timestamp）
    - **contact_id**: 可选，当前选中的会话ID，用于检查该会话的新消息数量
    """
    from ..db.database import get_db_connection

    company_id = user_data.get("company_id")
    user_id = user_data.get("sub")

    since_dt = datetime.fromtimestamp(since)

    async with get_db_connection() as conn:
        has_changes = False

        conv_query = """
            SELECT
                c.id,
                c."contactId" as contact_id,
                c."dyOpenId" as dy_open_id,
                ct."dyNickname" as dy_nickname,
                ct."dyAvatar" as dy_avatar,
                c."lastMessageContent" as last_message_content,
                c."lastMessageAt" as last_message_at,
                c."unreadCount" as unread_count,
                c."isTop" as is_top
            FROM "DYConversation" c
            JOIN "DYContact" ct ON c."contactId" = ct.id
            WHERE c."companyId" = $1
              AND c."userId" = $2
              AND c."isDeleted" = false
              AND (
                  c."updatedAt" >= $3
                  OR c."lastMessageAt" >= $3
              )
        """
        conv_rows = await conn.fetch(conv_query, company_id, user_id, since_dt)

        if conv_rows:
            has_changes = True
            conversations = [DYConversationItem(**dict(row)) for row in conv_rows]
        else:
            conversations = []

        message_count = 0
        if contact_id:
            msg_query = """
                SELECT COUNT(*) as count
                FROM "DYMessage"
                WHERE "contactId" = $1
                  AND "companyId" = $2
                  AND "userId" = $3
                  AND "createdAt" >= $4
            """
            msg_row = await conn.fetchrow(msg_query, contact_id, company_id, user_id, since_dt)
            message_count = msg_row['count'] if msg_row else 0

            if message_count > 0:
                has_changes = True

        pending_query = """
            SELECT COUNT(*) as count
            FROM "DYConversation"
            WHERE "companyId" = $1
              AND "userId" = $2
              AND "isDeleted" = false
              AND "dyOpenId" IN (
                  SELECT DISTINCT "dyOpenId"
                  FROM "DYMessage"
                  WHERE "companyId" = $1
                    AND "direction" = 'RECEIVE'
                    AND "isRead" = false
              )
        """
        pending_row = await conn.fetchrow(pending_query, company_id, user_id)
        pending_count = pending_row['count'] if pending_row else 0

        today_start = datetime.now().replace(hour=0, minute=0, second=0, microsecond=0)
        today_new_query = """
            SELECT COUNT(*) as count
            FROM "DYConversation"
            WHERE "companyId" = $1
              AND "userId" = $2
              AND "createdAt" >= $3
        """
        today_row = await conn.fetchrow(today_new_query, company_id, user_id, today_start)
        today_new_count = today_row['count'] if today_row else 0

        replied_query = """
            SELECT COUNT(*) as count
            FROM "DYConversation"
            WHERE "companyId" = $1
              AND "userId" = $2
              AND "isDeleted" = false
              AND "dyOpenId" IN (
                  SELECT DISTINCT "dyOpenId"
                  FROM "DYMessage"
                  WHERE "companyId" = $1
                    AND "direction" = 'SEND'
              )
        """
        replied_row = await conn.fetchrow(replied_query, company_id, user_id)
        replied_count = replied_row['count'] if replied_row else 0

        lost_warning_query = """
            SELECT COUNT(*) as count
            FROM "DYConversation"
            WHERE "companyId" = $1
              AND "userId" = $2
              AND "isDeleted" = false
              AND "lastMessageAt" < NOW() - INTERVAL '2 hours'
              AND "dyOpenId" IN (
                  SELECT DISTINCT "dyOpenId"
                  FROM "DYMessage"
                  WHERE "companyId" = $1
                    AND "direction" = 'RECEIVE'
                    AND "isRead" = false
              )
        """
        lost_row = await conn.fetchrow(lost_warning_query, company_id, user_id)
        lost_warning_count = lost_row['count'] if lost_row else 0

        stats = DYStatsResponse(
            pending_count=pending_count,
            today_new_count=today_new_count,
            replied_count=replied_count,
            lost_warning_count=lost_warning_count,
        )

        return DYPollResponse(
            has_changes=has_changes,
            conversations=conversations if has_changes else None,
            message_count=message_count if has_changes else 0,
            stats=stats,
        )