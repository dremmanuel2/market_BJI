import asyncio
import asyncpg
import sys
import time
sys.path.insert(0, '.')

from src.services.dy_service import DYService, DYCollectionProcessor

async def test_with_none_return():
    db_pool = await asyncpg.create_pool(
        'postgresql://postgres:zju.edu.cn.bj@100.100.30.61:5488/ai_market_message',
        min_size=1,
        max_size=5
    )

    async with db_pool.acquire() as conn:
        task_id = "495dbb80-47b6-436d-ae14-58fbfc559a9c"

        processor = DYCollectionProcessor(db_pool, task_id)

        # 第一次调用 - 模拟第一个视频
        print("=== First call (note_id=56283084690, aweme_id=56283084690) ===")
        result1 = await processor.collect_comments_for_note("56283084690", "56283084690", 0)
        print(f"Result: {result1}, type: {type(result1)}")

        # 第二次调用 - 模拟第二个视频，传入上次的累计值
        print("\n=== Second call (note_id=86759655452, aweme_id=86759655452) ===")
        result2 = await processor.collect_comments_for_note("86759655452", "86759655452", result1)
        print(f"Result: {result2}, type: {type(result2)}")

        if result2 is None:
            print("WARNING: result2 is None! This would cause early return in outer loop!")
        else:
            print(f"Final count: {result2}")

        print("\n=== Verify in DB ===")
        comments = await conn.fetch(
            'SELECT id, note_id FROM "DYComment" WHERE task_id = $1',
            task_id
        )
        print(f"Total comments: {len(comments)}")

    await db_pool.close()

asyncio.run(test_with_none_return())