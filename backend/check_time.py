import asyncio
import asyncpg

async def check():
    conn = await asyncpg.connect('postgresql://postgres:zju.edu.cn.bj@100.100.30.61:5488/ai_market_message')

    tasks = await conn.fetch('SELECT id, keyword, created_at, updated_at, dy_status FROM "CollectionTask" ORDER BY created_at DESC LIMIT 5')
    print('=== CollectionTask 最近5条 ===')
    for t in tasks:
        print(f'  id={t["id"]}, keyword={t["keyword"]}, created_at={t["created_at"]}, updated_at={t["updated_at"]}, dy_status={t["dy_status"]}')

    await conn.close()

asyncio.run(check())