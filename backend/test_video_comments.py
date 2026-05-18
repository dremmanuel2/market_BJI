import asyncio
import sys
sys.path.insert(0, '.')

from src.services.dy_service import DYService

async def test():
    dy = DYService()

    print("=== Test get_video_comments for 56283084690 ===")
    result1 = await dy.get_video_comments("56283084690", 1)
    print(f"code: {result1.get('code')}")
    print(f"comments count: {len(result1.get('data', {}).get('comments', []))}")
    print(f"comments: {result1.get('data', {}).get('comments', [])}")

    print("\n=== Test get_video_comments for 86759655452 ===")
    result2 = await dy.get_video_comments("86759655452", 1)
    print(f"code: {result2.get('code')}")
    print(f"comments count: {len(result2.get('data', {}).get('comments', []))}")
    print(f"comments: {result2.get('data', {}).get('comments', [])}")

asyncio.run(test())