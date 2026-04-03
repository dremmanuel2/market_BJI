"""
数据库连接池管理 - Playhouse PooledMySQLDatabase
"""
import logging
from contextlib import asynccontextmanager
from typing import AsyncIterator, Optional

import aiomysql
from playhouse.pool import PooledMySQLDatabase

from app.core.config import settings

logger = logging.getLogger(__name__)

# 全局连接池
_pool: Optional[aiomysql.Pool] = None


async def init_db_pool() -> None:
    """初始化数据库连接池"""
    global _pool
    logger.info("初始化数据库连接池...")

    _pool = await aiomysql.create_pool(
        host=settings.db_host,
        port=settings.db_port,
        user=settings.db_user,
        password=settings.db_password,
        db=settings.db_name,
        charset="utf8mb4",
        autocommit=True,
        minsize=5,
        maxsize=settings.db_max_connections,
        pool_recycle=3600,
        wait_timeout=settings.db_stale_timeout,
    )
    logger.info(f"数据库连接池已初始化: {settings.db_host}:{settings.db_port}/{settings.db_name}")


async def close_db_pool() -> None:
    """关闭数据库连接池"""
    global _pool
    if _pool:
        logger.info("关闭数据库连接池...")
        _pool.close()
        await _pool.wait_closed()
        _pool = None
        logger.info("数据库连接池已关闭")


def get_pool() -> aiomysql.Pool:
    """获取连接池实例"""
    if _pool is None:
        raise RuntimeError("数据库连接池未初始化，请先调用 init_db_pool()")
    return _pool


@asynccontextmanager
async def get_db_connection() -> AsyncIterator[aiomysql.Connection]:
    """获取数据库连接的上下文管理器"""
    pool = get_pool()
    async with pool.acquire() as conn:
        yield conn


@asynccontextmanager
async def get_db_cursor() -> AsyncIterator[aiomysql.DictCursor]:
    """获取数据库游标的上下文管理器（返回字典）"""
    async with get_db_connection() as conn:
        async with conn.cursor(aiomysql.DictCursor) as cursor:
            yield cursor


class SyncDatabase:
    """
    同步数据库实例（用于 Peewee ORM 和迁移）
    使用 Playhouse PooledMySQLDatabase 实现连接池
    """

    _instance: Optional["SyncDatabase"] = None

    def __init__(self):
        self._db: Optional[PooledMySQLDatabase] = None

    @classmethod
    def get_instance(cls) -> "SyncDatabase":
        if cls._instance is None:
            cls._instance = cls()
            cls._instance._setup_db()
        return cls._instance

    def _setup_db(self) -> None:
        """设置 Peewee 连接池数据库"""
        self._db = PooledMySQLDatabase(
            database=settings.db_name,
            host=settings.db_host,
            port=settings.db_port,
            user=settings.db_user,
            password=settings.db_password,
            charset="utf8mb4",
            max_connections=settings.db_max_connections,
            stale_timeout=settings.db_stale_timeout,
            autocommit=True,
        )

    @property
    def database(self) -> PooledMySQLDatabase:
        if self._db is None:
            self._setup_db()
        return self._db


def get_sync_db() -> PooledMySQLDatabase:
    """获取同步数据库实例（连接池）"""
    return SyncDatabase.get_instance().database
