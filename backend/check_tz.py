import asyncio
import asyncpg
from datetime import datetime

async def check():
    conn = await asyncpg.connect('postgresql://postgres:zju.edu.cn.bj@100.100.30.61:5488/ai_market_message')

    timezone = await conn.fetchval('SHOW TIMEZONE')
    print(f'Database timezone: {timezone}')

    task = await conn.fetchrow('SELECT id, keyword, created_at, updated_at FROM "CollectionTask" ORDER BY created_at DESC LIMIT 1')
    print(f'created_at type: {type(task["created_at"])}')
    print(f'created_at value: {task["created_at"]}')
    print(f'created_at iso: {task["created_at"].isoformat() if task["created_at"] else None}')

    await conn.close()

asyncio.run(check())