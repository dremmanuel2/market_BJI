#!/usr/bin/env python3
"""Check GaodeMerchant company_id"""
import asyncio
import asyncpg

DB_CONFIG = {
    "host": "100.100.30.61",
    "port": 5488,
    "user": "postgres",
    "password": "zju.edu.cn.bj",
    "database": "ai_market",
}

async def check_company_ids():
    conn = await asyncpg.connect(**DB_CONFIG)

    print("=" * 60)
    print("检查 company_id 情况")
    print("=" * 60)

    # Get distinct company_ids from GaodeMerchant
    merchant_companies = await conn.fetch('SELECT DISTINCT "company_id" FROM "GaodeMerchant" LIMIT 10')
    print("\nGaodeMerchant 中的 company_ids:")
    for c in merchant_companies:
        count = await conn.fetchval('SELECT COUNT(*) FROM "GaodeMerchant" WHERE "company_id" = $1', c['company_id'])
        print("  %s - %d 条记录" % (c['company_id'], count))

    # Get all companies
    companies = await conn.fetch('SELECT id, name FROM "Company"')
    print("\nCompany 表中的公司:")
    for c in companies:
        print("  %s - %s" % (c['id'], c['name']))

    # Check if LeadTask has any data
    task_companies = await conn.fetch('SELECT DISTINCT "companyId" FROM "LeadTask" LIMIT 10')
    print("\nLeadTask 中的 company_ids:")
    for c in task_companies:
        print("  %s" % c['companyId'])

    # Check SocialAccount
    sa_companies = await conn.fetch('SELECT DISTINCT "companyId" FROM "SocialAccount" LIMIT 10')
    print("\nSocialAccount 中的 company_ids:")
    for c in sa_companies:
        print("  %s" % c['companyId'])

    await conn.close()

if __name__ == "__main__":
    asyncio.run(check_company_ids())