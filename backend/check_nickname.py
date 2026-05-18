#!/usr/bin/env python3
"""检查XHSUser和XHSComment的nickname匹配情况"""
import asyncio
import asyncpg
import sys
import io

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

DB_CONFIG = {
    "host": "100.100.30.61",
    "port": 5488,
    "user": "postgres",
    "password": "zju.edu.cn.bj",
    "database": "ai_market",
}

async def check():
    conn = await asyncpg.connect(**DB_CONFIG)

    users = await conn.fetch('SELECT nickname FROM "XHSUser" LIMIT 10')
    print("XHSUser nicknames:")
    for u in users:
        print(f"  {u['nickname']}")

    print("\nXHSComment user_nicknames:")
    comments = await conn.fetch('SELECT DISTINCT user_nickname FROM "XHSComment" LIMIT 10')
    for c in comments:
        print(f"  {c['user_nickname']}")

    # 检查匹配数量
    matched = await conn.fetchval('''
        SELECT COUNT(DISTINCT u.userid)
        FROM "XHSUser" u
        JOIN "XHSComment" c ON c.user_nickname = u.nickname
        JOIN "CollectionTask" t ON c.task_id = t.id
    ''')
    print(f"\n匹配的用户数: {matched}")

    await conn.close()

if __name__ == "__main__":
    asyncio.run(check())