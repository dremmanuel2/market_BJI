#!/usr/bin/env python3
"""验证公域流量获客数据"""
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
USER_ID = "1927f235-a2f1-4003-b54f-64c151ab9dae"

async def verify_data():
    conn = await asyncpg.connect(**DB_CONFIG)

    print("=" * 60)
    print("验证公域流量获客数据")
    print("=" * 60)

    tables = [
        ("CollectionTask", 'COUNT(*)'),
        ("XHSNote", 'COUNT(*)'),
        ("XHSComment", 'COUNT(*)'),
        ("XHSUser", 'COUNT(*)'),
        ("Lead", 'COUNT(*)'),
    ]

    print("\n数据统计:")
    for table, count_query in tables:
        result = await conn.fetchval(f'SELECT {count_query} FROM "{table}"')
        print(f"  {table}: {result} 条")

    print("\n最近7天的数据统计:")
    result = await conn.fetchrow('''
        SELECT
            COUNT(DISTINCT t.id) as task_count,
            (SELECT COUNT(DISTINCT u.userid) FROM "XHSUser" u JOIN "XHSComment" c ON c.user_nickname = u.nickname JOIN "CollectionTask" t ON c.task_id = t.id WHERE t."company_id" = $1 AND t."user_id" = $2) as user_count,
            (SELECT SUM(n.liked_count + n.collected_count + n.comments_count) FROM "XHSNote" n JOIN "CollectionTask" t ON n.task_id = t.id WHERE t."company_id" = $1 AND t."user_id" = $2) as exposure_count,
            (SELECT COUNT(*) FROM "XHSComment" c JOIN "CollectionTask" t ON c.task_id = t.id WHERE t."company_id" = $1 AND t."user_id" = $2) as comment_count,
            (SELECT COUNT(*) FROM "Lead" WHERE "companyId" = $1 AND status = 'CONVERTED') as conversion_count
        FROM "CollectionTask" t
        WHERE t."company_id" = $1 AND t."user_id" = $2 AND t.created_at >= NOW() - INTERVAL '7 days'
    ''', COMPANY_ID, USER_ID)

    print(f"  任务数: {result['task_count']}")
    print(f"  用户数: {result['user_count']}")
    print(f"  曝光数: {result['exposure_count']}")
    print(f"  评论数: {result['comment_count']}")
    print(f"  转化数: {result['conversion_count']}")

    await conn.close()
    print("\n" + "=" * 60)
    print("数据验证完成!")
    print("=" * 60)

if __name__ == "__main__":
    asyncio.run(verify_data())