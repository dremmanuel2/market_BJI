#!/usr/bin/env python3
"""模拟前端调用 API"""
import asyncio
import asyncpg
from datetime import datetime, timedelta
import jwt

DB_CONFIG = {
    "host": "100.100.30.61",
    "port": 5488,
    "user": "postgres",
    "password": "zju.edu.cn.bj",
    "database": "ai_market",
}

USER_ID = "1927f235-a2f1-4003-b54f-64c151ab9dae"
COMPANY_ID = "ea6b244d-bf67-43b0-84d8-062cb6df2ade"
JWT_SECRET = "your-super-secret-key-change-in-production"

def create_test_token():
    payload = {
        "sub": USER_ID,
        "email": "demo@zhiliao.ai",
        "company_id": COMPANY_ID,
        "exp": datetime.utcnow().timestamp() + 86400
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")

async def test_full_flow():
    token = create_test_token()
    print(f"Test token created: {token[:50]}...")

    conn = await asyncpg.connect(**DB_CONFIG)

    time_range = "7d"
    end_date = datetime.now()
    days = int(time_range.replace('d', ''))
    start_date = end_date - timedelta(days=days)

    # Test get_intention_distribution which uses a complex join
    print("\nTesting get_intention_distribution query...")

    query = """
        WITH user_intention AS (
            SELECT
                u.userid,
                u.follows,
                u.fans,
                u.liked,
                u.collected,
                COALESCE(u.fans, 0) + COALESCE(u.liked, 0) + COALESCE(u.collected, 0) AS total_interaction,
                CASE
                    WHEN COALESCE(u.fans, 0) > 1000 OR COALESCE(u.liked, 0) > 500 THEN '高意向'
                    WHEN COALESCE(u.fans, 0) > 100 OR COALESCE(u.liked, 0) > 100 THEN '中意向'
                    WHEN COALESCE(u.fans, 0) > 0 OR COALESCE(u.liked, 0) > 0 THEN '低意向'
                    ELSE '无意向'
                END AS intention_level
            FROM "XHSUser" u
            JOIN "XHSComment" c ON c.user_nickname = u.nickname
            JOIN "CollectionTask" t ON c.task_id = t.id
            WHERE t.user_id = $1
              AND t.company_id = $2
              AND t.created_at >= $3
              AND t.created_at <= $4
            GROUP BY u.userid, u.follows, u.fans, u.liked, u.collected
        )
        SELECT
            intention_level,
            COUNT(*) AS count
        FROM user_intention
        GROUP BY intention_level
        ORDER BY
            CASE intention_level
                WHEN '高意向' THEN 1
                WHEN '中意向' THEN 2
                WHEN '低意向' THEN 3
                WHEN '无意向' THEN 4
            END
    """

    try:
        rows = await conn.fetch(query, USER_ID, COMPANY_ID, start_date, end_date)
        print(f"Success! Got {len(rows)} rows for intention distribution")
        for row in rows:
            print(f"  {row['intention_level']}: {row['count']}")
    except Exception as e:
        print(f"Error in intention distribution query: {type(e).__name__}: {e}")
        import traceback
        traceback.print_exc()

    await conn.close()

if __name__ == "__main__":
    asyncio.run(test_full_flow())