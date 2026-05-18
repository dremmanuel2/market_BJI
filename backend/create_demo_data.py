#!/usr/bin/env python3
"""为 demo@zhiliao.ai 用户创建演示数据 - 修正版"""
import asyncio
import asyncpg
from datetime import datetime, timedelta
import random

DB_CONFIG = {
    "host": "100.100.30.61",
    "port": 5488,
    "user": "postgres",
    "password": "zju.edu.cn.bj",
    "database": "ai_market",
}

COMPANY_ID = "ea6b244d-bf67-43b0-84d8-062cb6df2ade"
USER_ID = "1927f235-a2f1-4003-b54f-64c151ab9dae"  # demo@zhiliao.ai user ID

async def fix_gaode_merchant_company_id():
    """修复 GaodeMerchant 表的 company_id"""
    conn = await asyncpg.connect(**DB_CONFIG)

    print("修复 GaodeMerchant company_id...")

    # 检查是否已有非 NULL 的 company_id
    existing = await conn.fetchval('''
        SELECT COUNT(*) FROM "GaodeMerchant"
        WHERE "company_id" IS NOT NULL AND "company_id" = $1
    ''', COMPANY_ID)

    if existing > 0:
        print("  GaodeMerchant 已有 %d 条记录属于此公司，跳过更新" % existing)
    else:
        # 更新所有 company_id 为 NULL 的记录
        result = await conn.execute('''
            UPDATE "GaodeMerchant"
            SET "company_id" = $1
            WHERE "company_id" IS NULL
        ''', COMPANY_ID)
        print("  已更新 %s 条记录的 company_id" % result)

    await conn.close()

async def create_lead_task():
    """创建 LeadTask 记录"""
    conn = await asyncpg.connect(**DB_CONFIG)

    print("\n创建 LeadTask 记录...")

    # 检查是否已有数据
    existing = await conn.fetchval('SELECT COUNT(*) FROM "LeadTask" WHERE "companyId" = $1', COMPANY_ID)
    if existing > 0:
        print("  LeadTask 已有 %d 条记录，跳过创建" % existing)
        await conn.close()
        return

    # 创建最近7天的 LeadTask 记录
    now = datetime.now()
    tasks_data = [
        ('人工智能企业采集', 'ENTERPRISE', now - timedelta(days=1)),
        ('医疗器械企业采集', 'ENTERPRISE', now - timedelta(days=3)),
        ('教育培训企业采集', 'ENTERPRISE', now - timedelta(days=5)),
        ('餐饮服务企业采集', 'ENTERPRISE', now - timedelta(days=6)),
    ]

    for keyword, ltype, created_at in tasks_data:
        await conn.execute('''
            INSERT INTO "LeadTask" (id, "companyId", "userId", keyword, type, status, "createdAt", "updatedAt")
            VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $6)
        ''', COMPANY_ID, USER_ID, keyword, ltype, 'COMPLETED', created_at)

    print("  已创建 %d 条 LeadTask 记录" % len(tasks_data))

    await conn.close()

async def create_leads():
    """创建 Lead 记录"""
    conn = await asyncpg.connect(**DB_CONFIG)

    print("\n创建 Lead 记录...")

    # 检查是否已有数据
    existing = await conn.fetchval('SELECT COUNT(*) FROM "Lead" WHERE "companyId" = $1', COMPANY_ID)
    if existing > 0:
        print("  Lead 已有 %d 条记录，跳过创建" % existing)
        await conn.close()
        return

    now = datetime.now()
    leads_data = []

    # 生成近7天的线索
    for i in range(50):
        created_at = now - timedelta(days=random.randint(0, 6), hours=random.randint(0, 23))
        leads_data.append((
            '高意向客户 %d' % (i + 1),
            random.choice(['科技服务', '贸易零售', '智能制造', '品牌咨询']),
            created_at
        ))

    for name, industry, created_at in leads_data:
        await conn.execute('''
            INSERT INTO "Lead" (id, "companyId", name, industry, status, "createdAt", "updatedAt")
            VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $5)
        ''', COMPANY_ID, name, industry, 'NEW', created_at)

    print("  已创建 %d 条 Lead 记录" % len(leads_data))

    await conn.close()

async def create_recent_collection_tasks():
    """创建最近的采集任务（用于趋势图）"""
    conn = await asyncpg.connect(**DB_CONFIG)

    print("\n创建/更新 GaodeCollectionTask 记录...")

    now = datetime.now()

    # 先删除旧的测试任务
    await conn.execute('''
        DELETE FROM "GaodeCollectionTask"
        WHERE "company_id" = $1
    ''', COMPANY_ID)

    # 创建最近7天的任务
    tasks_data = [
        ('咖啡厅', 'COMPLETED', 45, now - timedelta(days=1)),
        ('健身房', 'COMPLETED', 32, now - timedelta(days=2)),
        ('美容院', 'COMPLETED', 28, now - timedelta(days=3)),
        ('餐厅', 'COMPLETED', 67, now - timedelta(days=4)),
        ('超市', 'COMPLETED', 53, now - timedelta(days=5)),
        ('酒店', 'COMPLETED', 21, now - timedelta(days=6)),
        ('学校', 'COMPLETED', 15, now - timedelta(days=6)),
    ]

    for keywords, status, collected, created_at in tasks_data:
        await conn.execute('''
            INSERT INTO "GaodeCollectionTask"
            (id, "company_id", "user_id", keywords, category, status, collected_merchants, "created_at", "updated_at")
            VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $7)
        ''', COMPANY_ID, USER_ID, keywords, '全部', status, collected, created_at)

    print("  已创建 %d 条 GaodeCollectionTask 记录" % len(tasks_data))

    await conn.close()

async def create_b2b_reach_logs():
    """创建触达日志"""
    conn = await asyncpg.connect(**DB_CONFIG)

    print("\n创建 B2BReachLog 记录...")

    # 检查是否已有数据
    existing = await conn.fetchval('SELECT COUNT(*) FROM "B2BReachLog" WHERE company_id = $1', COMPANY_ID)
    if existing > 0:
        print("  B2BReachLog 已有 %d 条记录，跳过创建" % existing)
        await conn.close()
        return

    now = datetime.now()
    logs_data = []

    # 生成触达日志
    for i in range(30):
        created_at = now - timedelta(days=random.randint(0, 6), hours=random.randint(0, 23))
        success = random.random() > 0.3  # 70% 成功率
        response_time = random.randint(10, 3600) if success else None
        logs_data.append((
            'MERCHANT',
            'merchant_%d' % random.randint(1, 100),
            random.choice(['SMS', 'PHONE', 'WECHAT']),
            success,
            response_time,
            created_at
        ))

    for target_type, target_id, method, success, response_time, created_at in logs_data:
        await conn.execute('''
            INSERT INTO "B2BReachLog" (id, company_id, target_type, target_id, reach_method, success, response_time, reach_time, created_at)
            VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $7)
        ''', COMPANY_ID, target_type, target_id, method, success, response_time, created_at)

    print("  已创建 %d 条 B2BReachLog 记录" % len(logs_data))

    await conn.close()

async def main():
    print("=" * 60)
    print("为 demo@zhiliao.ai 创建演示数据")
    print("Company ID: %s" % COMPANY_ID)
    print("User ID: %s" % USER_ID)
    print("=" * 60)

    await fix_gaode_merchant_company_id()
    await create_lead_task()
    await create_leads()
    await create_recent_collection_tasks()
    await create_b2b_reach_logs()

    print("\n" + "=" * 60)
    print("演示数据创建完成!")
    print("=" * 60)

if __name__ == "__main__":
    asyncio.run(main())