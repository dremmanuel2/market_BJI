#!/usr/bin/env python3
"""Test B2B overview API directly"""
import asyncio
import asyncpg
import json

DB_CONFIG = {
    "host": "100.100.30.61",
    "port": 5488,
    "user": "postgres",
    "password": "zju.edu.cn.bj",
    "database": "ai_market",
}

async def test_b2b_overview():
    print("=" * 60)
    print("B2B数据总览 API 模拟测试")
    print("=" * 60)

    conn = await asyncpg.connect(**DB_CONFIG)

    # Get first company_id
    company = await conn.fetchrow('SELECT id FROM "Company" LIMIT 1')
    if not company:
        print("ERROR: No company found in database")
        await conn.close()
        return

    company_id = company['id']
    print("Using company_id: %s" % company_id)

    # Test stats query
    print("\n--- Stats Query ---")
    stats_query = """
        SELECT COUNT(*)::int as count FROM "Lead" WHERE "companyId" = $1
    """
    row = await conn.fetchrow(stats_query, company_id)
    print("Lead count: %s" % row['count'])

    # Test trend query
    print("\n--- Trend Query (GaodeCollectionTask) ---")
    trend_query = """
        SELECT DATE("created_at") as date, COALESCE(SUM(collected_merchants), 0)::int as merchant_count
        FROM "GaodeCollectionTask"
        WHERE "company_id" = $1 AND "created_at" >= NOW() - INTERVAL '7 days'
        GROUP BY DATE("created_at")
        ORDER BY date
    """
    rows = await conn.fetch(trend_query, company_id)
    print("Found %d trend records" % len(rows))
    for r in rows:
        print("  Date: %s, Merchant count: %s" % (r['date'], r['merchant_count']))

    # Test industry query
    print("\n--- Industry Distribution ---")
    industry_query = """
        SELECT
            CASE
                WHEN typecode LIKE '010%' THEN '科技服务'
                WHEN typecode LIKE '020%' THEN '贸易零售'
                WHEN typecode LIKE '030%' THEN '智能制造'
                WHEN typecode LIKE '080%' THEN '品牌咨询'
                ELSE '其他'
            END as industry_name,
            COUNT(*)::int as count
        FROM "GaodeMerchant"
        WHERE "company_id" = $1 AND typecode IS NOT NULL
        GROUP BY industry_name
        ORDER BY count DESC
    """
    rows = await conn.fetch(industry_query, company_id)
    print("Found %d industry categories" % len(rows))
    for r in rows:
        print("  %s: %s" % (r['industry_name'], r['count']))

    # Test region query
    print("\n--- Region Distribution ---")
    region_query = """
        SELECT
            CASE
                WHEN pname IN ('北京市', '天津市', '河北省', '山西省', '内蒙古自治区') THEN '华北地区'
                WHEN pname IN ('上海市', '江苏省', '浙江省', '安徽省', '福建省', '江西省', '山东省') THEN '华东地区'
                WHEN pname IN ('广东省', '广西壮族自治区', '海南省') THEN '华南地区'
                WHEN pname IN ('四川省', '重庆市', '贵州省', '云南省') THEN '西南地区'
                ELSE '其他地区'
            END as region_name,
            COUNT(*)::int as count
        FROM "GaodeMerchant"
        WHERE "company_id" = $1 AND pname IS NOT NULL
        GROUP BY region_name
        ORDER BY count DESC
    """
    rows = await conn.fetch(region_query, company_id)
    print("Found %d regions" % len(rows))
    for r in rows:
        print("  %s: %s" % (r['region_name'], r['count']))

    await conn.close()
    print("\n" + "=" * 60)
    print("API 测试完成!")
    print("=" * 60)

if __name__ == "__main__":
    asyncio.run(test_b2b_overview())