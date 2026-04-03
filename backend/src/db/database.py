"""
Database connection module using AsyncPG Pool.
Provides async database access with connection pooling.
"""
import asyncpg
from contextlib import asynccontextmanager
from typing import Optional, AsyncGenerator

from ..core.config import get_settings

settings = get_settings()

# Global pool instance
_pool: Optional[asyncpg.Pool] = None


async def init_pool() -> asyncpg.Pool:
    """
    Initialize the AsyncPG connection pool.
    Should be called on application startup.
    """
    global _pool
    if _pool is None:
        _pool = await asyncpg.create_pool(
            host=settings.database.host,
            port=settings.database.port,
            user=settings.database.user,
            password=settings.database.password,
            database=settings.database.name,
            min_size=settings.database.pool_min,
            max_size=settings.database.pool_max,
            command_timeout=60,
            max_queries=50000,
            max_inactive_connection_lifetime=300.0,
        )
    return _pool


async def close_pool() -> None:
    """
    Close the AsyncPG connection pool.
    Should be called on application shutdown.
    """
    global _pool
    if _pool is not None:
        await _pool.close()
        _pool = None


async def get_pool() -> asyncpg.Pool:
    """Get the current connection pool instance."""
    global _pool
    if _pool is None:
        await init_pool()
    return _pool


async def get_connection() -> asyncpg.Connection:
    """Get a connection from the pool."""
    pool = await get_pool()
    return await pool.acquire()


async def release_connection(connection: asyncpg.Connection) -> None:
    """Release a connection back to the pool."""
    pool = await get_pool()
    await pool.release(connection)


@asynccontextmanager
async def get_db_connection() -> AsyncGenerator[asyncpg.Connection, None]:
    """
    Context manager for database connections.
    Automatically acquires and releases connections.

    Usage:
        async with get_db_connection() as conn:
            result = await conn.fetch("SELECT * FROM users")
    """
    conn = await get_connection()
    try:
        yield conn
    finally:
        await release_connection(conn)


@asynccontextmanager
async def get_db_transaction() -> AsyncGenerator[asyncpg.Connection, None]:
    """
    Context manager for database transactions.
    Automatically handles commit/rollback.

    Usage:
        async with get_db_transaction() as conn:
            await conn.execute("INSERT INTO users (name) VALUES ($1)", name)
    """
    async with get_db_connection() as conn:
        async with conn.transaction():
            yield conn


async def execute_query(
    query: str,
    *args,
    fetch: bool = True,
    fetch_one: bool = False,
    fetchval: bool = False
):
    """
    Execute a query with optional fetch behavior.

    Args:
        query: SQL query string
        *args: Query parameters
        fetch: If True, returns all rows (default: True)
        fetch_one: If True, returns single row
        fetchval: If True, returns single scalar value

    Returns:
        List of rows, single row, or single value based on flags
    """
    async with get_db_connection() as conn:
        if fetchval:
            return await conn.fetchval(query, *args)
        elif fetch_one:
            return await conn.fetchrow(query, *args)
        elif fetch:
            return await conn.fetch(query, *args)
        else:
            return await conn.execute(query, *args)
