#!/usr/bin/env python3
"""测试 acquisition_overview API"""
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

async def test_api():
    from datetime import datetime, timedelta

    conn = await asyncpg.connect(**DB_CONFIG)

    print("测试 acquisition_overview SQL 查询...")
    print(f"User ID: {USER_ID}")
    print(f"Company ID: {COMPANY_ID}")

    time_range = "7d"
    end_date = datetime.now()
    days = int(time_range.replace('d', ''))
    start_date = end_date - timedelta(days=days)

    query = """
        WITH date_range AS (
            SELECT generate_series(
                $1::date,
                $2::date,
                '1 day'::interval
            )::date AS date
        ),
        daily_stats AS (
            SELECT
                DATE(t.created_at) AS date,
                COUNT(DISTINCT u.userid) AS acquisition_count,
                COALESCE(SUM(n.liked_count + n.collected_count + n.comments_count), 0)::int AS exposure_count,
                COUNT(DISTINCT c.id) AS inquiry_count
            FROM "CollectionTask" t
            LEFT JOIN "XHSUser" u ON u.collected_at >= t.created_at AND u.collected_at < t.created_at + INTERVAL '1 day'
            LEFT JOIN "XHSNote" n ON n.task_id = t.id
            LEFT JOIN "XHSComment" c ON c.task_id = t.id
            WHERE t.user_id = $3
              AND t.company_id = $4
              AND t.created_at >= $1
              AND t.created_at <= $2
            GROUP BY DATE(t.created_at)
        )
        SELECT
            dr.date,
            COALESCE(ds.acquisition_count, 0) AS acquisition_count,
            COALESCE(ds.exposure_count, 0) AS exposure_count,
            COALESCE(ds.inquiry_count, 0) AS inquiry_count,
            0 AS conversion_count
        FROM date_range dr
        LEFT JOIN daily_stats ds ON dr.date = ds.date
        ORDER BY dr.date
    """

    rows = await conn.fetch(
        query,
        start_date,
        end_date,
        USER_ID,
        COMPANY_ID
    )

    print(f"\n查询结果: {len(rows)} 行")
    for row in rows:
        print(f"  {row['date']}: 获客={row['acquisition_count']}, 曝光={row['exposure_count']}, 咨询={row['inquiry_count']}")

    await conn.close()

if __name__ == "__main__":
    asyncio.run(test_api())