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

    # Check what .get() returns vs direct indexing
    result = await conn.fetchrow('''
        SELECT id, tags FROM "Lead" WHERE "companyId" = $1 LIMIT 1
    ''', company_id)

    print(f"Direct access result['tags']: {repr(result['tags'])}")
    print(f"Type: {type(result['tags'])}")

    # asyncpg might return JSONB as string when using fetchrow
    # But maybe we can convert it properly
    # Let's check the connection's encoding settings
    print(f"\nConnection encoding: {conn.get_encoding()}")

    # Try using row.items() to see what dict() does
    print(f"\nUsing row.items():")
    for k, v in result.items():
        print(f"  {k}: {repr(v)} (type: {type(v)})")

    # Check if the issue is with how the pool works
    # Let's try a fresh connection for this query
    print("\n--- Fresh connection test ---")
    fresh_conn = await asyncpg.connect(
        host='100.100.30.61',
        port=5488,
        user='postgres',
        password='zju.edu.cn.bj',
        database='ai_market_message'
    )
    fresh_result = await fresh_conn.fetchrow('''
        SELECT id, tags FROM "Lead" WHERE "companyId" = $1 LIMIT 1
    ''', company_id)
    print(f"Fresh conn result['tags']: {repr(fresh_result['tags'])}")
    print(f"Fresh conn type: {type(fresh_result['tags'])}")
    await fresh_conn.close()

    # Also check with ARRAY_AGG on JSONB
    print("\n--- ARRAY_AGG test ---")
    arr_result = await conn.fetchrow('''
        SELECT ARRAY_AGG(tags) as tag_array FROM "Lead" WHERE "companyId" = $1 GROUP BY "companyId"
    ''', company_id)
    print(f"ARRAY_AGG result: {repr(arr_result['tag_array'])}")
    print(f"Type: {type(arr_result['tag_array'])}")

    await conn.close()

asyncio.run(test())