#!/usr/bin/env python3
"""
数据库数据检查脚本
"""
import asyncio
import asyncpg
from datetime import datetime

# 数据库配置
DB_CONFIG = {
    "host": "100.100.30.61",
    "port": 5488,
    "user": "postgres",
    "password": "zju.edu.cn.bj",
    "database": "ai_market",
}

async def check_data():
    """检查数据库中的账号权限相关数据"""
    print("=" * 60)
    print("数据库数据检查")
    print("=" * 60)

    try:
        conn = await asyncpg.connect(**DB_CONFIG)

        # 1. 检查 User 表
        print("\n【1. User 表】")
        users = await conn.fetch('SELECT id, email, name, role, "companyId", "createdAt" FROM "User" ORDER BY "createdAt" DESC')
        if users:
            print(f"共有 {len(users)} 个用户:")
            for u in users:
                print(f"  - {u['name']} ({u['email']}) | 角色: {u['role']} | 公司ID: {u['companyId'][:8]}...")
        else:
            print("  无用户数据")

        # 2. 检查 Company 表
        print("\n【2. Company 表】")
        companies = await conn.fetch('SELECT id, name, plan, "createdAt" FROM "Company"')
        if companies:
            print(f"共有 {len(companies)} 家公司:")
            for c in companies:
                print(f"  - {c['name']} | 套餐: {c['plan']} | ID: {c['id'][:8]}...")
        else:
            print("  无公司数据")

        # 3. 检查 Role 表
        print("\n【3. Role 表】")
        roles = await conn.fetch('SELECT id, name, permissions, description, "createdAt" FROM "Role"')
        if roles:
            print(f"共有 {len(roles)} 个角色:")
            for r in roles:
                perms = r['permissions'] if isinstance(r['permissions'], list) else []
                print(f"  - {r['name']} | 权限数: {len(perms)} | 描述: {r['description'] or '无'}")
        else:
            print("  无角色数据")

        # 4. 检查 Permission 表
        print("\n【4. Permission 表】")
        permissions = await conn.fetch('SELECT id, resource, action, description FROM "Permission" ORDER BY resource, action')
        if permissions:
            print(f"共有 {len(permissions)} 个权限:")
            # 按 resource 分组
            by_resource = {}
            for p in permissions:
                if p['resource'] not in by_resource:
                    by_resource[p['resource']] = []
                by_resource[p['resource']].append(p['action'])
            for res, actions in by_resource.items():
                print(f"  {res}: {', '.join(actions)}")
        else:
            print("  无权限数据")

        # 5. 检查 UserRole 表
        print("\n【5. UserRole 表】")
        user_roles = await conn.fetch('SELECT id, "userId", "roleId", "companyId", "createdAt" FROM "UserRole"')
        if user_roles:
            print(f"共有 {len(user_roles)} 条用户角色关联:")
            for ur in user_roles:
                print(f"  - 用户ID: {ur['userId'][:8]}... | 角色ID: {ur['roleId'][:8]}... | 公司ID: {ur['companyId'][:8]}...")
        else:
            print("  无用户角色关联数据")

        # 6. 检查 SocialAccount 表 (如果有)
        print("\n【6. SocialAccount 表】")
        social_accounts = await conn.fetch('SELECT id, platform, "accountName", status, "companyId" FROM "SocialAccount" LIMIT 10')
        if social_accounts:
            print(f"共有社交账号: {len(social_accounts)} 条 (显示前10条)")
            for sa in social_accounts:
                print(f"  - {sa['platform']} | {sa['accountName']} | 状态: {sa['status']}")
        else:
            print("  无社交账号数据")

        print("\n" + "=" * 60)
        print("检查完成!")
        print("=" * 60)

        await conn.close()

    except asyncpg.InvalidCatalogNameError:
        print(f"错误: 数据库 'ai_market' 不存在!")
    except asyncpg.InvalidPasswordError:
        print(f"错误: 数据库密码错误!")
    except ConnectionRefusedError:
        print(f"错误: 无法连接到数据库服务器 {DB_CONFIG['host']}:{DB_CONFIG['port']}")
    except Exception as e:
        print(f"错误: {e}")

if __name__ == "__main__":
    asyncio.run(check_data())
