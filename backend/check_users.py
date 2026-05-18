import asyncio
import asyncpg

async def check():
    conn = await asyncpg.connect('postgresql://postgres:zju.edu.cn.bj@100.100.30.61:5488/ai_market_message')

    users = await conn.fetch('SELECT sec_uid, nickname, avatar FROM "DYUser" WHERE nickname IN (\'日复一日\', \'咕咕咕\', \'测试用户\')')
    print('=== DYUser with mock nicknames ===')
    for u in users:
        print(f'  sec_uid={u["sec_uid"]}, nickname={u["nickname"]}, avatar={u["avatar"]}')

    all_users = await conn.fetch('SELECT sec_uid, nickname FROM "DYUser" ORDER BY collected_at DESC LIMIT 20')
    print('=== DYUser all (last 20) ===')
    for u in all_users:
        print(f'  sec_uid={u["sec_uid"]}, nickname={u["nickname"]}')

    await conn.close()

asyncio.run(check())