import asyncio
import asyncpg

async def check():
    conn = await asyncpg.connect('postgresql://postgres:zju.edu.cn.bj@100.100.30.61:5488/ai_market_message')

    # Get latest skh task
    task = await conn.fetchrow("SELECT id, created_at FROM \"CollectionTask\" WHERE keyword = 'skh' ORDER BY created_at DESC LIMIT 1")
    if not task:
        print("No skh task found")
        return

    task_id = task['id']
    task_created_at = task['created_at']
    print(f"Task created at: {task_created_at}")

    # Get all comments for this task with exact timestamps
    comments = await conn.fetch('''
        SELECT c.id, c.note_id, c.content, c.collected_at
        FROM "DYComment" c
        WHERE c.task_id = $1
        ORDER BY c.collected_at DESC
    ''', task_id)

    print(f"\nComments for task (created at {task_created_at}):")
    for c in comments:
        print(f"  id={c['id']}, note_id={c['note_id']}, collected_at={c['collected_at']}")

    # Check if there's a comment for note 86759655452
    comment_for_867 = [c for c in comments if c['note_id'] == '86759655452']
    print(f"\nComments for note 86759655452: {len(comment_for_867)}")

    await conn.close()

asyncio.run(check())