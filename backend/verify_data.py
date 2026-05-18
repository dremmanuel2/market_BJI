#!/usr/bin/env python3
"""验证演示数据"""
import asyncio
import asyncpg

DB_CONFIG = {
    "host": "100.100.30.61",
    "port": 5488,
    "user": "postgres",
    "password": "zju.edu.cn.bj",
    "database": "ai_market",
}

COMPANY_ID = "ea6b244d-bf67-43b0-84d8-062cb6df2ade"

async def verify_data():
    conn = await asyncpg.connect(**DB_CONFIG)

    print("=" * 60)
    print("验证演示数据")
    print("Company ID: %s" % COMPANY_ID)
    print("=" * 60)

    # Check GaodeMerchant
    merchant_count = await conn.fetchval('''
        SELECT COUNT(*) FROM "GaodeMerchant" WHERE "company_id" = $1
    ''', COMPANY_ID)
    print("\nGaodeMerchant: %d 条记录 (属于此公司)" % merchant_count)

    # Check LeadTask
    leadtask_count = await conn.fetchval('''
        SELECT COUNT(*) FROM "LeadTask" WHERE "companyId" = $1
    ''', COMPANY_ID)
    print("LeadTask: %d 条记录" % leadtask_count)

    # Check Lead
    lead_count = await conn.fetchval('''
        SELECT COUNT(*) FROM "Lead" WHERE "companyId" = $1
    ''', COMPANY_ID)
    print("Lead: %d 条记录" % lead_count)

    # Check GaodeCollectionTask
    collection_count = await conn.fetchval('''
        SELECT COUNT(*) FROM "GaodeCollectionTask" WHERE "company_id" = $1
    ''', COMPANY_ID)
    print("GaodeCollectionTask: %d 条记录" % collection_count)

    # Check B2BReachLog
    reachlog_count = await conn.fetchval('''
        SELECT COUNT(*) FROM "B2BReachLog" WHERE company_id = $1
    ''', COMPANY_ID)
    print("B2BReachLog: %d 条记录" % reachlog_count)

    # Test API queries
    print("\n" + "=" * 60)
    print("API 查询测试")
    print("=" * 60)

    # Stats query
    stats_query = """
        SELECT COUNT(*)::int as count FROM "Lead" WHERE "companyId" = $1
    """
    row = await conn.fetchrow(stats_query, COMPANY_ID)
    print("\n本周新增线索统计: %d" % row['count'])

    # Trend query
    trend_query = """
        SELECT DATE("created_at") as date, COALESCE(SUM(collected_merchants), 0)::int as merchant_count
        FROM "GaodeCollectionTask"
        WHERE "company_id" = $1 AND "created_at" >= NOW() - INTERVAL '7 days'
        GROUP BY DATE("created_at")
        ORDER BY date
    """
    rows = await conn.fetch(trend_query, COMPANY_ID)
    print("\n趋势数据 (%d 天):" % len(rows))
    for r in rows:
        print("  %s: %d 条商家" % (r['date'], r['merchant_count']))

    # Industry distribution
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
    rows = await conn.fetch(industry_query, COMPANY_ID)
    print("\n行业分布 (%d 类):" % len(rows))
    for r in rows:
        print("  %s: %d" % (r['industry_name'], r['count']))

    await conn.close()

if __name__ == "__main__":
    asyncio.run(verify_data())