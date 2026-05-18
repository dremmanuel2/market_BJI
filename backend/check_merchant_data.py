#!/usr/bin/env python3
"""Check GaodeMerchant data quality"""
import asyncio
import asyncpg

DB_CONFIG = {
    "host": "100.100.30.61",
    "port": 5488,
    "user": "postgres",
    "password": "zju.edu.cn.bj",
    "database": "ai_market",
}

async def check_data_quality():
    conn = await asyncpg.connect(**DB_CONFIG)

    print("=" * 60)
    print("GaodeMerchant 数据质量检查")
    print("=" * 60)

    # Total count
    total = await conn.fetchval('SELECT COUNT(*) FROM "GaodeMerchant"')
    print("\n总记录数: %d" % total)

    # Count with NULL company_id
    null_company = await conn.fetchval('SELECT COUNT(*) FROM "GaodeMerchant" WHERE "company_id" IS NULL')
    print("company_id 为 NULL: %d" % null_company)

    # Count with non-NULL company_id
    non_null_company = await conn.fetchval('SELECT COUNT(*) FROM "GaodeMerchant" WHERE "company_id" IS NOT NULL')
    print("company_id 非 NULL: %d" % non_null_company)

    # Sample data without company_id
    print("\n样例数据 (前5条，无 company_id):")
    rows = await conn.fetch('SELECT id, name, type, typecode, pname, cityname, "company_id" FROM "GaodeMerchant" WHERE "company_id" IS NULL LIMIT 5')
    for r in rows:
        print("  ID: %s" % r['id'])
        print("    Name: %s" % r['name'])
        print("    Type: %s" % r['type'])
        print("    Typecode: %s" % r['typecode'])
        print("    Province: %s" % r['pname'])
        print("    City: %s" % r['cityname'])
        print("    company_id: %s" % r['company_id'])
        print()

    # Check if there's any pattern - maybe data was imported without company_id
    print("\n检查是否有其他字段可以标识数据归属...")
    check_fields = await conn.fetch('SELECT column_name FROM information_schema.columns WHERE table_name = \'GaodeMerchant\'')
    print("GaodeMerchant 表字段:")
    for f in check_fields:
        print("  - %s" % f['column_name'])

    await conn.close()

if __name__ == "__main__":
    asyncio.run(check_data_quality())