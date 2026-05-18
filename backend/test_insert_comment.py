import asyncio
import asyncpg

async def test_insert():
    conn = await asyncpg.connect('postgresql://postgres:zju.edu.cn.bj@100.100.30.61:5488/ai_market_message')

    # Get latest skh task
    task = await conn.fetchrow("SELECT id FROM \"CollectionTask\" WHERE keyword = 'skh' ORDER BY created_at DESC LIMIT 1")
    if not task:
        print("No skh task found")
        return

    task_id = task['id']
    print(f"Task ID: {task_id}")

    # Get the notes for this task
    notes = await conn.fetch('SELECT id FROM "DYNote" WHERE task_id = $1', task_id)
    print(f"Notes for this task: {[n['id'] for n in notes]}")

    # Try to insert a mock comment directly
    try:
        await conn.execute('''
            INSERT INTO "DYComment" (
                id, task_id, note_id, parent_comment_id, content,
                like_count, sub_comment_count, time,
                user_uid, user_sec_uid, user_nickname, user_unique_id, user_avatar,
                target_user_nickname, raw_data
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
            ON CONFLICT (id) DO UPDATE SET
                task_id = EXCLUDED.task_id,
                like_count = EXCLUDED.like_count
        ''',
            'test_mock_comment_1',
            task_id,
            '56283084690',
            None,
            '这是测试评论内容',
            10,
            0,
            1715222400,
            '56283084690',
            'test_sec_uid_56283084690',
            '日复一日',
            None,
            'https://p26.douyinpic.com/aweme-avatar/tos-cn-i-0813c001_5d187ae5dff14f17a10829e271b8f76e~tplv-dy-shrink:64:64.jpeg?from=2956013662',
            None,
            '{"test": "data"}'
        )
        print("INSERT successful!")
    except Exception as e:
        print(f"INSERT failed: {e}")

    # Verify
    comments = await conn.fetch('SELECT * FROM "DYComment" WHERE id = $1', 'test_mock_comment_1')
    print(f"Comments found: {len(comments)}")
    if comments:
        print(f"  content: {comments[0]['content']}")
        print(f"  user_nickname: {comments[0]['user_nickname']}")

    await conn.close()

asyncio.run(test_insert())