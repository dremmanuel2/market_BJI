#!/usr/bin/env python3
"""
数据库初始化脚本
读取 config.txt 配置，初始化 Prisma Client
"""
import asyncio
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from src.core.config import get_config
from src.db.prisma import init_prisma, close_prisma


async def init_database():
    """初始化数据库连接"""
    print("=" * 50)
    print("AIMarket 数据库初始化")
    print("=" * 50)

    config = get_config()
    print(f"\n数据库配置:")
    print(f"  Host: {config.database.host}")
    print(f"  Port: {config.database.port}")
    print(f"  Database: {config.database.name}")
    print(f"  User: {config.database.user}")

    print("\n正在连接数据库...")
    try:
        client = await init_prisma()
        print("✓ 数据库连接成功")

        print("\n正在验证表结构...")
        tables = await client.query_raw("""
            SELECT table_name FROM information_schema.tables
            WHERE table_schema = 'public'
            ORDER BY table_name
        """)
        print(f"✓ 找到 {len(tables)} 张表")

        print("\n表列表:")
        for table in tables:
            print(f"  - {table['table_name']}")

        await close_prisma()
        print("\n✓ 数据库初始化完成")
        return True

    except Exception as e:
        print(f"\n✗ 数据库初始化失败: {e}")
        return False


if __name__ == "__main__":
    success = asyncio.run(init_database())
    sys.exit(0 if success else 1)