#!/usr/bin/env python3
"""直接测试 acquisition_overview API 的 SQL 查询"""
import asyncio
import asyncpg
from datetime import datetime, timedelta

DB_CONFIG = {
    "host": "100.100.30.61",
    "port": 5488,
    "user": "postgres",
    "password": "zju.edu.cn.bj",
    "database": "ai_market",
}

USER_ID = "1927f235-a2f1-4003-b54f-64c151ab9dae"
COMPANY_ID = "ea6b244d-bf67-43b0-84d8-062cb6df2ade"

async def test():
    conn = await asyncpg.connect(**DB_CONFIG)

    time_range = "7d"
    end_date = datetime.now()
    days = int(time_range.replace('d', ''))
    start_date = end_date - timedelta(days=days)

    print(f"Testing overview query from {start_date} to {end_date}")

    try:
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
        rows = await conn.fetch(query, start_date, end_date, USER_ID, COMPANY_ID)
        print(f"Success! Got {len(rows)} rows")

        # Test overview query
        overview_query = """
            WITH funnel_data AS (
                SELECT
                    (SELECT COALESCE(SUM(liked_count + collected_count + comments_count), 0)
                     FROM "XHSNote" n
                     JOIN "CollectionTask" t ON n.task_id = t.id
                     WHERE t.user_id = $1 AND t.company_id = $2
                       AND t.created_at >= $3 AND t.created_at <= $4
                    ) AS exposure_count,
                    (SELECT COUNT(DISTINCT n.id)
                     FROM "XHSNote" n
                     JOIN "CollectionTask" t ON n.task_id = t.id
                     WHERE t.user_id = $1 AND t.company_id = $2
                       AND t.created_at >= $3 AND t.created_at <= $4
                       AND (n.liked_count > 0 OR n.collected_count > 0 OR n.comments_count > 0)
                    ) AS click_count,
                    (SELECT COUNT(DISTINCT c.id)
                     FROM "XHSComment" c
                     JOIN "CollectionTask" t ON c.task_id = t.id
                     WHERE t.user_id = $1 AND t.company_id = $2
                       AND t.created_at >= $3 AND t.created_at <= $4
                    ) AS inquiry_count,
                    (SELECT COUNT(DISTINCT u.userid)
                     FROM "XHSUser" u
                     JOIN "XHSComment" c ON c.user_nickname = u.nickname
                     JOIN "CollectionTask" t ON c.task_id = t.id
                     WHERE t.user_id = $1 AND t.company_id = $2
                       AND t.created_at >= $3 AND t.created_at <= $4
                    ) AS intention_count,
                    (SELECT COUNT(*)
                     FROM "Lead" l
                     WHERE l."companyId" = $2
                       AND l.status = 'CONVERTED'
                       AND l."createdAt" >= $3 AND l."createdAt" <= $4
                    ) AS conversion_count
            )
            SELECT * FROM funnel_data
        """
        row = await conn.fetchrow(overview_query, USER_ID, COMPANY_ID, start_date, end_date)
        print(f"Funnel data: exposure={row['exposure_count']}, click={row['click_count']}, inquiry={row['inquiry_count']}, intention={row['intention_count']}, conversion={row['conversion_count']}")

    except Exception as e:
        print(f"Error: {type(e).__name__}: {e}")

    await conn.close()

if __name__ == "__main__":
    asyncio.run(test())