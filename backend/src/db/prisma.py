"""
Prisma client module.
Initializes Prisma client with database URL from config.txt.
"""
import os
from functools import lru_cache

from .config import get_config
from ._base_client import load_env

_config = get_config()
os.environ['DATABASE_URL'] = _config.database_url

load_env(override=True)

from .client import Prisma

_client = None


def get_prisma_client() -> Prisma:
    """Get Prisma client singleton."""
    global _client
    if _client is None:
        _client = Prisma()
    return _client


async def init_prisma():
    """Initialize Prisma client connection."""
    client = get_prisma_client()
    if not client.is_connected:
        await client.connect()
    return client


async def close_prisma():
    """Close Prisma client connection."""
    global _client
    if _client is not None and _client.is_connected:
        await _client.disconnect()
        _client = None