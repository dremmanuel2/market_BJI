#!/usr/bin/env python3
"""Check LeadTask structure"""
import asyncio
import asyncpg

DB_CONFIG = {
    "host": "100.100.30.61",
    "port": 5488,
    "user": "postgres",
    "password": "zju.edu.cn.bj",
    "database": "ai_market",
}

async def check_lead_task():
    conn = await asyncpg.connect(**DB_CONFIG)

    print("=" * 60)
    print("LeadTask 表结构")
    print("=" * 60)

    # Get columns
    columns = await conn.fetch('''
        SELECT column_name, data_type, is_nullable, column_default
        FROM information_schema.columns
        WHERE table_name = 'LeadTask'
        ORDER BY ordinal_position
    ''')

    print("\n字段列表:")
    for col in columns:
        nullable = "NULL" if col['is_nullable'] == 'YES' else "NOT NULL"
        default = "DEFAULT %s" % col['column_default'] if col['column_default'] else ""
        print("  %s: %s %s %s" % (col['column_name'], col['data_type'], nullable, default))

    # Check existing LeadTask data
    print("\n现有 LeadTask 数据:")
    rows = await conn.fetch('SELECT id, keyword, type, status, "companyId", "userId" FROM "LeadTask" LIMIT 5')
    for r in rows:
        print("  ID: %s" % r['id'])
        print("    keyword: %s" % r['keyword'])
        print("    type: %s" % r['type'])
        print("    status: %s" % r['status'])
        print("    companyId: %s" % r['companyId'])
        print("    userId: %s" % r['userId'])
        print()

    await conn.close()

if __name__ == "__main__":
    asyncio.run(check_lead_task())