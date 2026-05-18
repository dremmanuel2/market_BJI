import asyncio
import asyncpg

async def check():
    conn = await asyncpg.connect('postgresql://postgres:zju.edu.cn.bj@100.100.30.61:5488/ai_market_message')

    notes = await conn.fetch('SELECT id, title, user_nickname, collected_at FROM "DYNote" ORDER BY collected_at DESC LIMIT 10')
    print('=== DYNote ===')
    for n in notes:
        print(f'  id={n["id"]}, title={n["title"]}, nickname={n["user_nickname"]}, at={n["collected_at"]}')

    users = await conn.fetch('SELECT sec_uid, nickname, avatar FROM "DYUser" LIMIT 10')
    print('=== DYUser ===')
    for u in users:
        print(f'  sec_uid={u["sec_uid"]}, nickname={u["nickname"]}')

    tasks = await conn.fetch('SELECT id, keyword, collected_notes, collected_comments, dy_status FROM "CollectionTask" ORDER BY created_at DESC LIMIT 3')
    print('=== CollectionTask ===')
    for t in tasks:
        print(f'  id={t["id"]}, keyword={t["keyword"]}, notes={t["collected_notes"]}, comments={t["collected_comments"]}, status={t["dy_status"]}')

    await conn.close()

asyncio.run(check())