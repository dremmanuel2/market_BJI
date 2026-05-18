#!/usr/bin/env python3
"""Check GaodeCollectionTask structure"""
import asyncio
import asyncpg

DB_CONFIG = {
    "host": "100.100.30.61",
    "port": 5488,
    "user": "postgres",
    "password": "zju.edu.cn.bj",
    "database": "ai_market",
}

async def check_table():
    conn = await asyncpg.connect(**DB_CONFIG)

    print("=" * 60)
    print("GaodeCollectionTask 表结构")
    print("=" * 60)

    columns = await conn.fetch('''
        SELECT column_name, data_type, is_nullable, column_default
        FROM information_schema.columns
        WHERE table_name = 'GaodeCollectionTask'
        ORDER BY ordinal_position
    ''')

    print("\n字段列表:")
    for col in columns:
        nullable = "NULL" if col['is_nullable'] == 'YES' else "NOT NULL"
        default = "DEFAULT %s" % col['column_default'] if col['column_default'] else ""
        print("  %s: %s %s %s" % (col['column_name'], col['data_type'], nullable, default))

    print("\n现有数据样例:")
    rows = await conn.fetch('SELECT * FROM "GaodeCollectionTask" LIMIT 3')
    for r in rows:
        print("  %s" % dict(r))

    await conn.close()

if __name__ == "__main__":
    asyncio.run(check_table())