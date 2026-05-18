# -*- coding: utf-8 -*-
"""
简化版消息数据库模块
使用 psycopg2 直接操作 PostgreSQL
从 config.yaml 读取配置
"""

import os
import sys
import logging
import yaml
from datetime import datetime
from typing import Optional, List, Dict, Any
from difflib import SequenceMatcher

try:
    import psycopg2
    from psycopg2.extras import RealDictCursor
    PSYCOPG2_AVAILABLE = True
except ImportError:
    PSYCOPG2_AVAILABLE = False
    logging.warning("psycopg2 未安装，数据库功能不可用")

logger = logging.getLogger(__name__)

CONFIG_FILE = os.path.join(os.path.dirname(__file__), "..", "config.yaml")

def load_config():
    """加载配置文件"""
    config_path = CONFIG_FILE
    if os.path.exists(config_path):
        with open(config_path, "r", encoding="utf-8") as f:
            return yaml.safe_load(f)
    return {}

def fuzzy_match_score(s1: str, s2: str) -> float:
    """计算两个字符串的相似度 (0-1)"""
    if not s1 or not s2:
        return 0.0
    return SequenceMatcher(None, s1.lower(), s2.lower()).ratio()


class SimpleMessageDatabase:
    """简化版消息数据库管理器"""

    def __init__(self):
        """初始化数据库连接"""
        self.conn = None
        self.cursor = None

        config = load_config()
        db_cfg = config.get("database", {})

        self.db_config = {
            'user': db_cfg.get("user", "postgres"),
            'password': db_cfg.get("password", ""),
            'host': db_cfg.get("host", "localhost"),
            'port': db_cfg.get("port", 5432),
            'database': db_cfg.get("name", "ai_market_message"),
        }

    def connect(self) -> bool:
        """连接数据库"""
        if not PSYCOPG2_AVAILABLE:
            logger.error("psycopg2 未安装")
            return False

        try:
            self.conn = psycopg2.connect(
                user=self.db_config.get('user'),
                password=self.db_config.get('password'),
                host=self.db_config.get('host'),
                port=self.db_config.get('port'),
                database=self.db_config.get('database'),
                cursor_factory=RealDictCursor
            )
            self.cursor = self.conn.cursor()
            logger.info("数据库连接成功")
            return True
        except Exception as e:
            logger.error("数据库连接失败：%s" % e)
            return False

    def disconnect(self):
        """断开数据库连接"""
        try:
            if self.cursor:
                self.cursor.close()
                self.cursor = None
            if self.conn:
                self.conn.close()
                self.conn = None
            logger.info("数据库连接已关闭")
        except Exception as e:
            logger.error("断开连接异常：%s" % e)

    def get_conversations(self, user_id: str, company_id: str, limit: int = 50) -> List[Dict]:
        """获取会话列表"""
        if not self.conn:
            return []

        try:
            query = """
                SELECT c.*,
                       cont."dyNickname" as contact_nickname,
                       cont."dyOpenId" as contact_dy_open_id,
                       cont."dyAvatar" as contact_avatar
                FROM "DYConversation" c
                LEFT JOIN "DYContact" cont ON c."contactId" = cont.id
                WHERE c."userId" = %s AND c."companyId" = %s AND c."isDeleted" = false
                ORDER BY c."lastMessageAt" DESC
                LIMIT %s
            """
            self.cursor.execute(query, (user_id, company_id, limit))
            results = self.cursor.fetchall()
            return [dict(row) for row in results]
        except Exception as e:
            logger.error("获取会话列表失败：%s" % e)
            return []

    def get_messages_by_contact(self, contact_id: str, limit: int = 100) -> List[Dict]:
        """获取联系人的消息"""
        if not self.conn:
            return []

        try:
            query = """
                SELECT * FROM "DYMessage"
                WHERE "contactId" = %s
                ORDER BY "createdAt" DESC
                LIMIT %s
            """
            self.cursor.execute(query, (contact_id, limit))
            results = self.cursor.fetchall()
            return [dict(row) for row in results]
        except Exception as e:
            logger.error("获取消息失败：%s" % e)
            return []

    def search_contacts(self, keyword: str, company_id: str, limit: int = 20) -> List[Dict]:
        """搜索联系人"""
        if not self.conn:
            return []

        try:
            query = """
                SELECT * FROM "DYContact"
                WHERE "companyId" = %s
                AND ("dyNickname" LIKE %s OR "dyOpenId" LIKE %s)
                LIMIT %s
            """
            search_pattern = "%%%s%%" % keyword
            self.cursor.execute(query, (company_id, search_pattern, search_pattern, limit))
            results = self.cursor.fetchall()
            return [dict(row) for row in results]
        except Exception as e:
            logger.error("搜索联系人失败：%s" % e)
            return []

    def find_user_by_nickname_fuzzy(self, nickname: str, company_id: str, limit: int = 5) -> Optional[Dict]:
        """通过模糊匹配查找用户"""
        if not self.conn or not nickname:
            return None

        try:
            query = """
                SELECT * FROM "DYContact"
                WHERE "companyId" = %s AND "dyNickname" IS NOT NULL
            """
            self.cursor.execute(query, (company_id,))
            results = self.cursor.fetchall()

            if not results:
                return None

            best_match = None
            best_score = 0.0

            for row in results:
                db_nickname = row.get('dyNickname', '')
                score = fuzzy_match_score(nickname, db_nickname)
                if score > best_score and score >= 0.85:
                    best_score = score
                    best_match = dict(row)

            if best_match:
                logger.debug("Fuzzy match user: input='%s' -> matched='%s' (score=%.2f)",
                           nickname, best_match['dyNickname'], best_score)

            return best_match
        except Exception as e:
            logger.error("模糊匹配用户失败：%s" % e)
            return None

    def find_contact_by_dy_open_id(self, dy_open_id: str, company_id: str) -> Optional[Dict]:
        """通过抖音ID查找联系人"""
        if not self.conn:
            return None

        try:
            query = """
                SELECT * FROM "DYContact"
                WHERE "dyOpenId" = %s AND "companyId" = %s
                LIMIT 1
            """
            self.cursor.execute(query, (dy_open_id, company_id))
            result = self.cursor.fetchone()
            return dict(result) if result else None
        except Exception as e:
            logger.error("查找联系人失败：%s" % e)
            return None

    def find_or_create_contact(
        self,
        user_id: str,
        company_id: str,
        dy_open_id: str,
        dy_sec_uid: Optional[str] = None,
        nickname: Optional[str] = None,
        avatar: Optional[str] = None,
    ) -> Optional[Dict]:
        """查找或创建联系人"""
        if not self.conn:
            return None

        try:
            existing = self.find_contact_by_dy_open_id(dy_open_id, company_id)
            if existing:
                if nickname and existing.get('dyNickname') != nickname:
                    self.update_contact(existing['id'], nickname=nickname)
                    existing['dyNickname'] = nickname
                return existing

            query = """
                INSERT INTO "DYContact" ("id", "userId", "companyId", "dyOpenId", "dySecUid", "dyNickname", "dyAvatar", "status", "createdAt", "updatedAt")
                VALUES (uuid_generate_v4(), %s, %s, %s, %s, %s, %s, 'NORMAL', NOW(), NOW())
                RETURNING *
            """
            self.cursor.execute(query, (user_id, company_id, dy_open_id, dy_sec_uid, nickname, avatar))
            result = self.cursor.fetchone()
            self.conn.commit()
            logger.info("Create new contact: dyOpenId=%s, nickname=%s", dy_open_id, nickname)
            return dict(result) if result else None
        except Exception as e:
            logger.error("创建联系人失败：%s" % e)
            self.conn.rollback()
            return None

    def update_contact(self, contact_id: str, nickname: Optional[str] = None, lastMessageAt: Optional[datetime] = None) -> bool:
        """更新联系人信息"""
        if not self.conn:
            return False

        try:
            updates = []
            params = []
            if nickname:
                updates.append('"dyNickname" = %s')
                params.append(nickname)
            if lastMessageAt:
                updates.append('"lastMessageAt" = %s')
                params.append(lastMessageAt)

            if not updates:
                return True

            params.append(contact_id)
            query = 'UPDATE "DYContact" SET ' + ', '.join(updates) + ' WHERE "id" = %s'
            self.cursor.execute(query, params)
            self.conn.commit()
            return True
        except Exception as e:
            logger.error("更新联系人失败：%s" % e)
            self.conn.rollback()
            return False

    def find_or_create_conversation(
        self,
        user_id: str,
        company_id: str,
        contact_id: str,
        dy_open_id: str,
        nickname: Optional[str] = None,
    ) -> Optional[Dict]:
        """查找或创建会话"""
        if not self.conn:
            return None

        try:
            query = """
                SELECT * FROM "DYConversation"
                WHERE "contactId" = %s AND "userId" = %s AND "companyId" = %s AND "isDeleted" = false
                LIMIT 1
            """
            self.cursor.execute(query, (contact_id, user_id, company_id))
            result = self.cursor.fetchone()

            if result:
                return dict(result)

            query = """
                INSERT INTO "DYConversation" ("id", "userId", "companyId", "contactId", "dyOpenId", "unreadCount", "isTop", "isDeleted", "createdAt", "updatedAt")
                VALUES (uuid_generate_v4(), %s, %s, %s, %s, 0, false, false, NOW(), NOW())
                RETURNING *
            """
            self.cursor.execute(query, (user_id, company_id, contact_id, dy_open_id))
            result = self.cursor.fetchone()
            self.conn.commit()
            logger.info("Create new conversation: contactId=%s, nickname=%s", contact_id, nickname)
            return dict(result) if result else None
        except Exception as e:
            logger.error("创建会话失败：%s" % e)
            self.conn.rollback()
            return None

    def update_conversation_last_message(self, conversation_id: str, message_id: str, content: str) -> bool:
        """更新会话的最后消息"""
        if not self.conn:
            return False

        try:
            query = """
                UPDATE "DYConversation"
                SET "lastMessageId" = %s, "lastMessageContent" = %s, "lastMessageAt" = NOW(), "updatedAt" = NOW()
                WHERE "id" = %s
            """
            self.cursor.execute(query, (message_id, content[:200] if content else '', conversation_id))
            self.conn.commit()
            return True
        except Exception as e:
            logger.error("更新会话失败：%s" % e)
            self.conn.rollback()
            return False

    def save_message(
        self,
        user_id: str,
        company_id: str,
        contact_id: str,
        dy_open_id: str,
        direction: str,
        content: str,
        message_type: str = "TEXT",
    ) -> Optional[Dict]:
        """保存消息"""
        if not self.conn:
            return None

        try:
            query = """
                INSERT INTO "DYMessage" ("id", "userId", "companyId", "contactId", "dyOpenId", "direction", "messageType", "content", "status", "isRevoked", "isRead", "createdAt")
                VALUES (uuid_generate_v4(), %s, %s, %s, %s, %s, %s, %s, 'SENT', false, %s, NOW())
                RETURNING *
            """
            is_read = direction == "RECEIVE"
            self.cursor.execute(query, (user_id, company_id, contact_id, dy_open_id, direction, message_type, content, is_read))
            result = self.cursor.fetchone()
            self.conn.commit()
            logger.debug("Save message success: direction=%s, content=%s...", direction, content[:30] if content else "")
            return dict(result) if result else None
        except Exception as e:
            logger.error("保存消息失败：%s" % e)
            self.conn.rollback()
            return None

    def save_received_message(
        self,
        user_id: str,
        company_id: str,
        dy_open_id: str,
        content: str,
        nickname: Optional[str] = None,
        dy_sec_uid: Optional[str] = None,
    ) -> Optional[Dict]:
        """保存接收到的消息"""
        if not self.conn:
            return None

        try:
            contact = self.find_or_create_contact(
                user_id=user_id,
                company_id=company_id,
                dy_open_id=dy_open_id,
                dy_sec_uid=dy_sec_uid,
                nickname=nickname,
            )
            if not contact:
                logger.error("Save received message failed: cannot get contact")
                return None

            conversation = self.find_or_create_conversation(
                user_id=user_id,
                company_id=company_id,
                contact_id=contact['id'],
                dy_open_id=dy_open_id,
                nickname=nickname,
            )
            if not conversation:
                logger.error("Save received message failed: cannot get conversation")
                return None

            message = self.save_message(
                user_id=user_id,
                company_id=company_id,
                contact_id=contact['id'],
                dy_open_id=dy_open_id,
                direction="RECEIVE",
                content=content,
            )

            if message:
                self.update_conversation_last_message(conversation['id'], message['id'], content)
                self.update_contact(contact['id'], lastMessageAt=datetime.now())

            return message
        except Exception as e:
            logger.error("保存接收消息异常：%s" % e)
            return None

    def __enter__(self):
        """上下文管理器入口"""
        self.connect()
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        """上下文管理器出口"""
        self.disconnect()


class SyncSimpleMessageDatabase:
    """同步消息数据库包装器"""

    def __init__(self):
        self.db = SimpleMessageDatabase()

    def connect(self) -> bool:
        return self.db.connect()

    def disconnect(self):
        self.db.disconnect()

    def get_conversations(self, user_id: str, company_id: str, limit: int = 50):
        return self.db.get_conversations(user_id, company_id, limit)

    def get_messages_by_contact(self, contact_id: str, limit: int = 100):
        return self.db.get_messages_by_contact(contact_id, limit)

    def search_contacts(self, keyword: str, company_id: str, limit: int = 20):
        return self.db.search_contacts(keyword, company_id, limit)

    def find_user_by_nickname_fuzzy(self, nickname: str, company_id: str, limit: int = 5):
        return self.db.find_user_by_nickname_fuzzy(nickname, company_id, limit)

    def find_contact_by_dy_open_id(self, dy_open_id: str, company_id: str):
        return self.db.find_contact_by_dy_open_id(dy_open_id, company_id)

    def find_or_create_contact(self, **kwargs):
        return self.db.find_or_create_contact(**kwargs)

    def find_or_create_conversation(self, **kwargs):
        return self.db.find_or_create_conversation(**kwargs)

    def save_message(self, **kwargs):
        return self.db.save_message(**kwargs)

    def save_received_message(self, **kwargs):
        return self.db.save_received_message(**kwargs)

    def update_contact(self, contact_id: str, **kwargs):
        return self.db.update_contact(contact_id, **kwargs)


def get_simple_message_db() -> SyncSimpleMessageDatabase:
    """获取简化版数据库实例"""
    return SyncSimpleMessageDatabase()
