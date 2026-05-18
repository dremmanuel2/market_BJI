import asyncio
import asyncpg

async def check_all_skh_tasks():
    conn = await asyncpg.connect('postgresql://postgres:zju.edu.cn.bj@100.100.30.61:5488/ai_market_message')

    tasks = await conn.fetch(
        "SELECT id, keyword, collected_notes, collected_comments, dy_status, created_at FROM \"CollectionTask\" WHERE keyword = 'skh' ORDER BY created_at DESC"
    )
    print('=== All skh tasks ===')
    for t in tasks:
        print(f'  id={t["id"]}, notes={t["collected_notes"]}, comments={t["collected_comments"]}, status={t["dy_status"]}, created={t["created_at"]}')

        comments = await conn.fetch(
            'SELECT id, note_id, content FROM "DYComment" WHERE task_id = $1',
            t['id']
        )
        print(f'    Actual comments in DB: {len(comments)}')
        for c in comments:
            print(f'      id={c["id"]}, note_id={c["note_id"]}')

    await conn.close()

asyncio.run(check_all_skh_tasks())