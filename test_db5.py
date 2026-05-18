import asyncio
import asyncpg
import json

async def test():
    conn = await asyncpg.connect(
        host='100.100.30.61',
        port=5488,
        user='postgres',
        password='zju.edu.cn.bj',
        database='ai_market_message'
    )

    company_id = 'ea6b244d-bf67-43b0-84d8-062cb6df2ade'

    # Test different ways to fetch JSONB
    # Method 1: Direct column access (what we're doing now)
    result1 = await conn.fetchrow('''
        SELECT id, tags FROM "Lead" WHERE "companyId" = $1 LIMIT 1
    ''', company_id)
    print(f"Method 1 (direct): tags={repr(result1['tags'])}, type={type(result1['tags'])}")

    # Method 2: Using CAST to text
    result2 = await conn.fetchrow('''
        SELECT id, CAST(tags AS text) as tags FROM "Lead" WHERE "companyId" = $1 LIMIT 1
    ''', company_id)
    print(f"Method 2 (cast text): tags={repr(result2['tags'])}, type={type(result2['tags'])}")

    # Method 3: Using ->> to get as text
    result3 = await conn.fetchrow('''
        SELECT id, tags->>'$' as tags FROM "Lead" WHERE "companyId" = $1 LIMIT 1
    ''', company_id)
    print(f"Method 3 (->>): tags={repr(result3['tags'])}, type={type(result3['tags'])}")

    # Method 4: Using ::jsonb cast then check
    result4 = await conn.fetchrow('''
        SELECT id, tags::text as tags FROM "Lead" WHERE "companyId" = $1 LIMIT 1
    ''', company_id)
    print(f"Method 4 (::text): tags={repr(result4['tags'])}, type={type(result4['tags'])}")

    # Method 5: Check if we need to explicitly decode
    result5 = await conn.fetchrow('''
        SELECT id, jsonb_build_array() as tags FROM "Lead" WHERE "companyId" = $1 LIMIT 1
    ''', company_id)
    print(f"Method 5 (jsonb_build_array): tags={repr(result5['tags'])}, type={type(result5['tags'])}")

    await conn.close()

asyncio.run(test())