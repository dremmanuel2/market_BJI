import asyncio
import asyncpg

async def check():
    conn = await asyncpg.connect('postgresql://postgres:zju.edu.cn.bj@100.100.30.61:5488/ai_market_message')

    # Check DYComment count
    count = await conn.fetchval('SELECT COUNT(*) FROM "DYComment"')
    print(f'DYComment total count: {count}')

    # Check latest task with skh keyword
    task = await conn.fetchrow("SELECT id, keyword, collected_notes, collected_comments, dy_status FROM \"CollectionTask\" WHERE keyword = 'skh' ORDER BY created_at DESC LIMIT 1")
    if task:
        print(f'Task: id={task["id"]}, notes={task["collected_notes"]}, comments={task["collected_comments"]}, status={task["dy_status"]}')

        # Check comments for this task
        comments = await conn.fetch('SELECT COUNT(*) FROM "DYComment" WHERE task_id = $1', task['id'])
        print(f'DYComment count for this task: {comments[0]["count"]}')

        # Check notes for this task
        notes = await conn.fetch('SELECT COUNT(*) FROM "DYNote" WHERE task_id = $1', task['id'])
        print(f'DYNote count for this task: {notes[0]["count"]}')

    await conn.close()

asyncio.run(check())