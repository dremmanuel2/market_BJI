#!/usr/bin/env python3
"""Check B2B related tables in database"""
import asyncio
import asyncpg

DB_CONFIG = {
    "host": "100.100.30.61",
    "port": 5488,
    "user": "postgres",
    "password": "zju.edu.cn.bj",
    "database": "ai_market",
}

async def check_tables():
    print("=" * 60)
    print("B2B精准获客相关数据表检查")
    print("=" * 60)

    conn = await asyncpg.connect(**DB_CONFIG)

    tables = ['Lead', 'LeadTask', 'GaodeMerchant', 'GaodeCollectionTask', 'B2BReachLog']

    for table in tables:
        try:
            result = await conn.fetch('SELECT COUNT(*) as cnt FROM "%s"' % table)
            print('%s: %s rows' % (table, result[0]['cnt']))
        except Exception as e:
            print('%s: ERROR - %s' % (table, e))

    print("\n" + "=" * 60)
    print("数据采样")
    print("=" * 60)

    try:
        tasks = await conn.fetch('SELECT id, keyword, type, status, "companyId" FROM "LeadTask" LIMIT 5')
        if tasks:
            print("\nLeadTask 样例 (共%d条):" % len(tasks))
            for t in tasks:
                print("  - ID: %s... | keyword: %s | type: %s | status: %s" % (t['id'][:8], t['keyword'], t['type'], t['status']))
        else:
            print("\nLeadTask: 无数据")
    except Exception as e:
        print("LeadTask: ERROR - %s" % e)

    try:
        merchants = await conn.fetch('SELECT id, name, type, pname, "company_id" FROM "GaodeMerchant" LIMIT 5')
        if merchants:
            print("\nGaodeMerchant 样例 (共%d条):" % len(merchants))
            for m in merchants:
                print("  - ID: %s... | name: %s | type: %s | pname: %s" % (m['id'][:8], m['name'], m['type'], m['pname']))
        else:
            print("\nGaodeMerchant: 无数据")
    except Exception as e:
        print("GaodeMerchant: ERROR - %s" % e)

    try:
        collection_tasks = await conn.fetch('SELECT id, keywords, category, status, "company_id" FROM "GaodeCollectionTask" LIMIT 5')
        if collection_tasks:
            print("\nGaodeCollectionTask 样例 (共%d条):" % len(collection_tasks))
            for ct in collection_tasks:
                print("  - ID: %s... | keywords: %s | status: %s" % (ct['id'][:8], ct['keywords'], ct['status']))
        else:
            print("\nGaodeCollectionTask: 无数据")
    except Exception as e:
        print("GaodeCollectionTask: ERROR - %s" % e)

    await conn.close()
    print("\n" + "=" * 60)
    print("检查完成!")
    print("=" * 60)

if __name__ == "__main__":
    asyncio.run(check_tables())