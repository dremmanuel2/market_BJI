import asyncio
import asyncpg

async def test_mock_comments():
    conn = await asyncpg.connect('postgresql://postgres:zju.edu.cn.bj@100.100.30.61:5488/ai_market_message')

    # Get latest skh task
    task = await conn.fetchrow("SELECT id FROM \"CollectionTask\" WHERE keyword = 'skh' ORDER BY created_at DESC LIMIT 1")
    if not task:
        print("No skh task found")
        return

    task_id = task['id']
    print(f"Task ID: {task_id}")

    # Check if there are any comments at all for this task
    all_comments = await conn.fetch('SELECT id, note_id, content FROM "DYComment" WHERE task_id = $1', task_id)
    print(f"All comments for this task: {len(all_comments)}")

    # Try to call get_video_comments mock directly
    from src.services.dy_service import DYService

    dy = DYService()
    result = await dy.get_video_comments("56283084690", 1)
    print(f"\nget_video_comments mock result:")
    print(f"  code: {result.get('code')}")
    print(f"  comments: {result.get('data', {}).get('comments', [])}")

    await conn.close()

asyncio.run(test_mock_comments())