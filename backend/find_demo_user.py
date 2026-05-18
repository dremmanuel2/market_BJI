#!/usr/bin/env python3
"""Find demo@zhiliao.ai user and company"""
import asyncio
import asyncpg

DB_CONFIG = {
    "host": "100.100.30.61",
    "port": 5488,
    "user": "postgres",
    "password": "zju.edu.cn.bj",
    "database": "ai_market",
}

async def find_demo_user():
    conn = await asyncpg.connect(**DB_CONFIG)

    print("=" * 60)
    print("查找 demo@zhiliao.ai 用户信息")
    print("=" * 60)

    # Find user by email
    user = await conn.fetchrow('SELECT id, email, name, "companyId" FROM "User" WHERE email = $1', 'demo@zhiliao.ai')
    if user:
        print("\n用户信息:")
        print("  ID: %s" % user['id'])
        print("  Email: %s" % user['email'])
        print("  Name: %s" % user['name'])
        print("  Company ID: %s" % user['companyId'])

        # Get company info
        company = await conn.fetchrow('SELECT id, name, plan FROM "Company" WHERE id = $1', user['companyId'])
        if company:
            print("\n公司信息:")
            print("  ID: %s" % company['id'])
            print("  Name: %s" % company['name'])
            print("  Plan: %s" % company['plan'])
    else:
        print("未找到用户 demo@zhiliao.ai")

    await conn.close()

if __name__ == "__main__":
    asyncio.run(find_demo_user())