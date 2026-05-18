#!/usr/bin/env python3
"""验证修复后的行业和意向查询"""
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

async def verify_fixed_queries():
    conn = await asyncpg.connect(**DB_CONFIG)

    print("=" * 60)
    print("验证修复后的查询")
    print("=" * 60)

    # Industry query (fixed)
    print("\n--- 行业分布 (修复后) ---")
    industry_query = """
        WITH industry_stats AS (
            SELECT
                CASE
                    WHEN m.typecode LIKE '100%' THEN '餐饮服务'
                    WHEN m.typecode LIKE '060%' THEN '购物零售'
                    WHEN m.typecode LIKE '070%' THEN '丽人服务'
                    WHEN m.typecode LIKE '080%' THEN '酒店住宿'
                    WHEN m.typecode LIKE '050%' THEN '汽车服务'
                    WHEN m.typecode LIKE '110%' THEN '医疗健康'
                    WHEN m.typecode LIKE '090%' THEN '教育培训'
                    WHEN m.typecode LIKE '170%' THEN '休闲娱乐'
                    WHEN m.typecode LIKE '020%' THEN '金融理财'
                    WHEN m.typecode LIKE '030%' THEN '房产家居'
                    WHEN m.typecode LIKE '040%' THEN '制造业'
                    WHEN m.typecode LIKE '150%' THEN '企业服务'
                    WHEN m.typecode LIKE '180%' THEN '生活服务'
                    ELSE '其他'
                END as industry_name,
                COUNT(*)::int as count
            FROM "GaodeMerchant" m
            WHERE m."company_id" = $1 AND m.typecode IS NOT NULL
            GROUP BY industry_name
        )
        SELECT industry_name, count, ROUND(count * 100.0 / NULLIF(SUM(count) OVER (), 0), 1) as percentage
        FROM industry_stats
        ORDER BY count DESC
    """
    rows = await conn.fetch(industry_query, COMPANY_ID)
    print("找到 %d 个行业分类:" % len(rows))
    for r in rows:
        print("  %s: %d (%.1f%%)" % (r['industry_name'], r['count'], r['percentage']))

    # Intention query (fixed)
    print("\n--- 意向分析 (修复后) ---")
    intention_query = """
        WITH merchant_intention AS (
            SELECT
                CASE
                    WHEN m.typecode LIKE '100%' THEN '高意向'
                    WHEN m.typecode LIKE '090%' THEN '高意向'
                    WHEN m.typecode LIKE '110%' THEN '高意向'
                    WHEN m.typecode LIKE '050%' THEN '高意向'
                    WHEN m.typecode LIKE '170%' THEN '中意向'
                    WHEN m.typecode LIKE '080%' THEN '中意向'
                    WHEN m.typecode LIKE '020%' THEN '中意向'
                    WHEN m.typecode LIKE '030%' THEN '中意向'
                    WHEN m.typecode LIKE '150%' THEN '中意向'
                    WHEN m.typecode LIKE '060%' THEN '低意向'
                    WHEN m.typecode LIKE '070%' THEN '低意向'
                    WHEN m.typecode LIKE '180%' THEN '低意向'
                    WHEN m.typecode LIKE '040%' THEN '低意向'
                    ELSE '无意向'
                END as intention_level,
                COUNT(*)::int as count
            FROM "GaodeMerchant" m
            WHERE m."company_id" = $1 AND m.typecode IS NOT NULL
            GROUP BY intention_level
        )
        SELECT intention_level, count, ROUND(count * 100.0 / NULLIF(SUM(count) OVER (), 0), 1) as percentage
        FROM merchant_intention
        ORDER BY CASE intention_level WHEN '高意向' THEN 1 WHEN '中意向' THEN 2 WHEN '低意向' THEN 3 WHEN '无意向' THEN 4 END
    """
    rows = await conn.fetch(intention_query, COMPANY_ID)
    print("找到 %d 个意向等级:" % len(rows))
    for r in rows:
        print("  %s: %d (%.1f%%)" % (r['intention_level'], r['count'], r['percentage']))

    await conn.close()

if __name__ == "__main__":
    asyncio.run(verify_fixed_queries())