#!/usr/bin/env python3
"""检查 GaodeMerchant typecode 格式"""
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

async def check_typecode():
    conn = await asyncpg.connect(**DB_CONFIG)

    print("=" * 60)
    print("检查 GaodeMerchant typecode 格式")
    print("=" * 60)

    # Get distinct typecodes
    rows = await conn.fetch('''
        SELECT DISTINCT typecode, COUNT(*) as cnt
        FROM "GaodeMerchant"
        WHERE "company_id" = $1 AND typecode IS NOT NULL
        GROUP BY typecode
        ORDER BY cnt DESC
        LIMIT 20
    ''', COMPANY_ID)

    print("\ntypecode 分布 (前20):")
    for r in rows:
        print("  %s: %d 条" % (r['typecode'], r['cnt']))

    # Check actual industry query
    print("\n" + "=" * 60)
    print("测试行业分布查询")
    print("=" * 60)

    industry_query = """
        SELECT
            CASE
                WHEN typecode LIKE '010%' THEN '科技服务'
                WHEN typecode LIKE '020%' THEN '贸易零售'
                WHEN typecode LIKE '030%' THEN '智能制造'
                WHEN typecode LIKE '040%' THEN '贸易零售'
                WHEN typecode LIKE '050%' THEN '贸易零售'
                WHEN typecode LIKE '060%' THEN '贸易零售'
                WHEN typecode LIKE '070%' THEN '贸易零售'
                WHEN typecode LIKE '080%' THEN '品牌咨询'
                WHEN typecode LIKE '090%' THEN '科技服务'
                WHEN typecode LIKE '100%' THEN '品牌咨询'
                WHEN typecode LIKE '110%' THEN '品牌咨询'
                WHEN typecode LIKE '120%' THEN '智能制造'
                WHEN typecode LIKE '130%' THEN '智能制造'
                WHEN typecode LIKE '140%' THEN '智能制造'
                WHEN typecode LIKE '150%' THEN '品牌咨询'
                WHEN typecode LIKE '160%' THEN '品牌咨询'
                WHEN typecode LIKE '170%' THEN '品牌咨询'
                WHEN typecode LIKE '180%' THEN '贸易零售'
                WHEN typecode LIKE '190%' THEN '贸易零售'
                ELSE '其他'
            END as industry_name,
            COUNT(*)::int as count
        FROM "GaodeMerchant"
        WHERE "company_id" = $1 AND typecode IS NOT NULL
        GROUP BY industry_name
        ORDER BY count DESC
    """
    rows = await conn.fetch(industry_query, COMPANY_ID)
    print("\n行业分布:")
    total = sum(r['count'] for r in rows)
    for r in rows:
        pct = r['count'] * 100.0 / total if total > 0 else 0
        print("  %s: %d (%.1f%%)" % (r['industry_name'], r['count'], pct))

    await conn.close()

if __name__ == "__main__":
    asyncio.run(check_typecode())