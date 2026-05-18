import asyncio
import asyncpg

async def test_save_comment():
    db_pool = await asyncpg.create_pool(
        'postgresql://postgres:zju.edu.cn.bj@100.100.30.61:5488/ai_market_message',
        min_size=1,
        max_size=5
    )

    from src.services.dy_service import DYService, DYCollectionProcessor

    dy_service = DYService()
    processor = DYCollectionProcessor(db_pool, "test-task-id-2")

    print("=== Test save_comment for 56283084690 ===")
    result1 = await dy_service.get_video_comments("56283084690", 1)
    comments1 = result1.get('data', {}).get('comments', [])
    print(f"Got {len(comments1)} comments")
    for c in comments1:
        try:
            await processor.save_comment(c, "test-task-id-2", "56283084690")
            print(f"  Saved comment: {c.get('cid')}")
        except Exception as e:
            print(f"  Error saving comment: {e}")

    print("\n=== Test save_comment for 86759655452 ===")
    result2 = await dy_service.get_video_comments("86759655452", 1)
    comments2 = result2.get('data', {}).get('comments', [])
    print(f"Got {len(comments2)} comments")
    for c in comments2:
        try:
            await processor.save_comment(c, "test-task-id-2", "86759655452")
            print(f"  Saved comment: {c.get('cid')}")
        except Exception as e:
            print(f"  Error saving comment: {e}")

    print("\n=== Verify in database ===")
    async with db_pool.acquire() as conn:
        saved_comments = await conn.fetch(
            'SELECT id, note_id, content FROM "DYComment" WHERE task_id = $1',
            "test-task-id-2"
        )
        print(f"Saved comments count: {len(saved_comments)}")
        for c in saved_comments:
            print(f"  id={c['id']}, note_id={c['note_id']}")

    await db_pool.close()

asyncio.run(test_save_comment())