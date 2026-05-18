import asyncio
import asyncpg

async def test():
    conn = await asyncpg.connect(
        host='100.100.30.61',
        port=5488,
        user='postgres',
        password='zju.edu.cn.bj',
        database='ai_market_message'
    )

    # Test Lead table
    row = await conn.fetchrow('''
        SELECT id, name, phone, email, "companyName", address, platform, "profileUrl", source, status, tags
        FROM "Lead"
        LIMIT 1
    ''')

    if row:
        print('Lead row:')
        for key, val in row.items():
            print(f'  {key}: {repr(val)} (type: {type(val).__name__})')
    else:
        print('No leads found')

    # Test BatchMessageTemplate table
    row2 = await conn.fetchrow('''
        SELECT id, name, content, category, "usageCount", "effectScore",
               "description", platform, "userId", "createdAt"
        FROM "BatchMessageTemplate"
        LIMIT 1
    ''')

    if row2:
        print('\nBatchMessageTemplate row:')
        for key, val in row2.items():
            print(f'  {key}: {repr(val)} (type: {type(val).__name__})')
    else:
        print('\nNo templates found')

    await conn.close()

asyncio.run(test())