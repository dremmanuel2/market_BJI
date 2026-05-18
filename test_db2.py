import asyncio
import asyncpg
import json

async def test_leads():
    # Connect to the database
    conn = await asyncpg.connect(
        host='100.100.30.61',
        port=5488,
        user='postgres',
        password='zju.edu.cn.bj',
        database='ai_market_message'
    )

    # Get company_id for the test user
    company_id = 'ea6b244d-bf67-43b0-84d8-062cb6df2ade'

    # Run the exact query from business.py
    query = '''
        SELECT id, name, phone, email, "companyName", address, platform, "profileUrl", source, status, tags
        FROM "Lead"
        WHERE "companyId" = $1
    '''

    leads = await conn.fetch(query, company_id)
    print(f"Found {len(leads)} leads")

    # Try to parse the first lead like LeadResponse would
    for r in leads[:1]:
        row_dict = dict(r)
        print(f"\nRaw row data: {row_dict}")
        print(f"\ntags value: {repr(row_dict['tags'])} (type: {type(row_dict['tags']).__name__})")

        # Test if tags is a list or string
        tags = row_dict['tags']
        if isinstance(tags, list):
            print("tags is already a list")
        elif isinstance(tags, str):
            print("tags is a string, parsing...")
            try:
                parsed = json.loads(tags)
                print(f"Parsed tags: {parsed}")
            except Exception as e:
                print(f"Failed to parse: {e}")

    await conn.close()

asyncio.run(test_leads())