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

    # Check the column type for tags
    result = await conn.fetchrow('''
        SELECT column_name, data_type, udt_name
        FROM information_schema.columns
        WHERE table_name = 'Lead' AND column_name = 'tags'
    ''')
    print(f"Lead.tags column info: {dict(result) if result else 'Not found'}")

    # Check if the tags column is JSONB
    result2 = await conn.fetchrow('''
        SELECT atttypid::regtype AS type
        FROM pg_attribute
        JOIN pg_class ON pg_class.oid = pg_attribute.attrelid
        WHERE pg_class.relname = 'Lead' AND attname = 'tags'
    ''')
    print(f"Lead.tags actual type: {result2['type'] if result2 else 'Not found'}")

    # Get the company_id from JWT token
    company_id = 'ea6b244d-bf67-43b0-84d8-062cb6df2ade'

    # Fetch leads and check how asyncpg returns the data
    query = '''
        SELECT id, name, phone, email, "companyName", address, platform, "profileUrl", source, status, tags
        FROM "Lead"
        WHERE "companyId" = $1
    '''

    leads = await conn.fetch(query, company_id)

    # Check a single row's tags column type
    for r in leads[:1]:
        row_dict = dict(r)
        tags_val = row_dict['tags']
        print(f"\nFirst lead tags value: {repr(tags_val)}")
        print(f"Type of tags: {type(tags_val)}")

        # Try to access it as if it were JSONB (should be list in Python)
        if isinstance(tags_val, list):
            print("Tags is already a Python list (JSONB)")
        elif isinstance(tags_val, str):
            print("Tags is a string, needs parsing")

    await conn.close()

asyncio.run(test())