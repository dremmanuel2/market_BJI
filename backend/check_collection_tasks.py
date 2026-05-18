#!/usr/bin/env python3
"""Check GaodeCollectionTask company_id"""
import asyncio
import asyncpg

DB_CONFIG = {
    "host": "100.100.30.61",
    "port": 5488,
    "user": "postgres",
    "password": "zju.edu.cn.bj",
    "database": "ai_market",
}

async def check_collection_tasks():
    conn = await asyncpg.connect(**DB_CONFIG)

    print("=" * 60)
    print("GaodeCollectionTask 数据检查")
    print("=" * 60)

    total = await conn.fetchval('SELECT COUNT(*) FROM "GaodeCollectionTask"')
    print("\n总记录数: %d" % total)

    null_company = await conn.fetchval('SELECT COUNT(*) FROM "GaodeCollectionTask" WHERE "company_id" IS NULL')
    print("company_id 为 NULL: %d" % null_company)

    non_null_company = await conn.fetchval('SELECT COUNT(*) FROM "GaodeCollectionTask" WHERE "company_id" IS NOT NULL')
    print("company_id 非 NULL: %d" % non_null_company)

    print("\n所有采集任务:")
    rows = await conn.fetch('SELECT id, keywords, category, status, collected_merchants, "company_id", "created_at" FROM "GaodeCollectionTask"')
    for r in rows:
        print("  ID: %s" % r['id'])
        print("    keywords: %s" % r['keywords'])
        print("    status: %s" % r['status'])
        print("    collected_merchants: %s" % r['collected_merchants'])
        print("    company_id: %s" % r['company_id'])
        print("    created_at: %s" % r['created_at'])
        print()

    await conn.close()

if __name__ == "__main__":
    asyncio.run(check_collection_tasks())