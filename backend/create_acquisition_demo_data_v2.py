#!/usr/bin/env python3
"""重新创建公域流量获客演示数据（修复nickname匹配问题）"""
import asyncio
import asyncpg
from datetime import datetime, timedelta
import random

DB_CONFIG = {
    "host": "100.100.30.61",
    "port": 5488,
    "user": "postgres",
    "password": "zju.edu.cn.bj",
    "database": "ai_market",
}

COMPANY_ID = "ea6b244d-bf67-43b0-84d8-062cb6df2ade"
USER_ID = "1927f235-a2f1-4003-b54f-64c151ab9dae"

async def create_xhs_users():
    conn = await asyncpg.connect(**DB_CONFIG)

    print("\n创建 XHSUser 记录...")

    existing = await conn.fetchval('SELECT COUNT(*) FROM "XHSUser"')
    if existing > 0:
        print("  删除已有的 XHSUser 记录")
        await conn.execute('DELETE FROM "XHSUser"')

    nicknames = ["用户%d" % i for i in range(100, 200)]

    for i, nickname in enumerate(nicknames):
        userid = "xhs_user_%06d" % i
        fans = random.choice([
            random.randint(100, 500),
            random.randint(500, 2000),
            random.randint(2000, 10000),
        ])
        liked = random.randint(100, 5000) if fans > 500 else random.randint(50, 500)
        follows = random.randint(50, 500)
        collected = random.randint(10, 500)

        await conn.execute('''
            INSERT INTO "XHSUser"
            (userid, nickname, red_id, avatar, gender, follows, fans, liked, collected,
             ndiscovery, red_official_verified, collected_at)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        ''', userid, nickname, "red_%06d" % i,
            "https://avatar.example.com/default.jpg",
            random.choice([0, 1]), follows, fans, liked, collected,
            random.randint(5, 100), random.random() > 0.8,
            datetime.now() - timedelta(days=random.randint(0, 30)))

    print("  已创建 %d 条 XHSUser 记录" % len(nicknames))
    await conn.close()


async def create_collection_tasks():
    conn = await asyncpg.connect(**DB_CONFIG)

    print("\n创建 CollectionTask 记录...")

    existing = await conn.fetchval('SELECT COUNT(*) FROM "CollectionTask" WHERE "company_id" = $1', COMPANY_ID)
    if existing > 0:
        print("  CollectionTask 已有 %d 条记录，先删除关联数据" % existing)
        await conn.execute('DELETE FROM "DYComment" WHERE "task_id" IN (SELECT id FROM "CollectionTask" WHERE "company_id" = $1)', COMPANY_ID)
        await conn.execute('DELETE FROM "DYNote" WHERE "task_id" IN (SELECT id FROM "CollectionTask" WHERE "company_id" = $1)', COMPANY_ID)
        await conn.execute('DELETE FROM "KSComment" WHERE "task_id" IN (SELECT id FROM "CollectionTask" WHERE "company_id" = $1)', COMPANY_ID)
        await conn.execute('DELETE FROM "KSNote" WHERE "task_id" IN (SELECT id FROM "CollectionTask" WHERE "company_id" = $1)', COMPANY_ID)
        await conn.execute('DELETE FROM "XHSComment" WHERE "task_id" IN (SELECT id FROM "CollectionTask" WHERE "company_id" = $1)', COMPANY_ID)
        await conn.execute('DELETE FROM "XHSNote" WHERE "task_id" IN (SELECT id FROM "CollectionTask" WHERE "company_id" = $1)', COMPANY_ID)
        await conn.execute('DELETE FROM "CollectionTask" WHERE "company_id" = $1', COMPANY_ID)

    now = datetime.now()
    tasks_data = [
        ("人工智能", "latest", "_0", ["xhs"], "COMPLETED", 45),
        ("智能家居", "hot", "_1", ["xhs"], "COMPLETED", 32),
        ("科技产品", "latest", "_0", ["xhs", "ks"], "COMPLETED", 28),
        ("数码评测", "hot", "_0", ["xhs"], "COMPLETED", 67),
        ("创业分享", "latest", "_1", ["xhs", "ks", "dy"], "COMPLETED", 53),
        ("职场干货", "general", "_0", ["xhs"], "COMPLETED", 21),
        ("AI工具", "hot", "_1", ["xhs", "ks"], "COMPLETED", 15),
    ]

    task_ids = []
    for item in tasks_data:
        keyword, sort, note_type, platforms, status, collected_comments = item
        created_at = now - timedelta(days=random.randint(1, 6))
        task_id = await conn.fetchval('''
            INSERT INTO "CollectionTask"
            (id, keyword, sort, note_type, platforms, xhs_status, ks_status, dy_status,
             collected_notes, collected_comments, user_id, company_id, created_at, updated_at)
            VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $12)
            RETURNING id
        ''', keyword, sort, note_type, platforms,
            'COMPLETED' if 'xhs' in platforms else 'PENDING',
            'COMPLETED' if 'ks' in platforms else 'PENDING',
            'COMPLETED' if 'dy' in platforms else 'PENDING',
            random.randint(10, 50), collected_comments, USER_ID, COMPANY_ID, created_at)
        task_ids.append((task_id, created_at))

    print("  已创建 %d 条 CollectionTask 记录" % len(tasks_data))
    await conn.close()
    return task_ids


async def create_xhs_notes(task_ids):
    conn = await asyncpg.connect(**DB_CONFIG)

    print("\n创建 XHSNote 记录...")

    note_titles = [
        "这家AI产品真的太智能了",
        "分享一款提升效率的神器",
        "科技改变生活，体验分享",
        "深度测评 | 这款产品值得入手",
        "职场人必看！效率提升攻略",
        "创业路上的坑与经验",
        "数码产品真实测评",
        "AI工具使用心得分享",
    ]

    notes_data = []
    counter = 0

    existing_users = await conn.fetch('SELECT userid FROM "XHSUser" LIMIT 200')
    user_ids = [row['userid'] for row in existing_users] if existing_users else []
    if not user_ids:
        print("  错误: 没有可用的 XHSUser，请先创建 XHSUser")
        await conn.close()
        return []

    for task_id, task_created in task_ids:
        for i in range(random.randint(3, 8)):
            counter += 1
            note_id = "xhs_note_%s_%d_%d" % (task_id[:8], i, counter)
            title = random.choice(note_titles) + " #%d" % (i+1)
            liked = random.randint(50, 5000)
            collected = random.randint(20, 2000)
            comments_count = random.randint(5, 300)
            ts = task_created - timedelta(days=random.randint(0, 3))
            timestamp = int(ts.timestamp())

            user_id = random.choice(user_ids)

            await conn.execute('''
                INSERT INTO "XHSNote"
                (id, task_id, title, liked_count, collected_count, comments_count, shared_count,
                 timestamp, user_id, user_nickname, user_red_id, user_avatar, type, collected_at)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
            ''', note_id, task_id, title, liked, collected, comments_count,
                random.randint(10, 500), timestamp,
                user_id,
                "用户%d" % random.randint(100, 199),
                "red_%d" % random.randint(10000, 99999),
                "https://avatar.example.com/default.jpg",
                random.choice(["normal", "video"]),
                task_created)

            notes_data.append((note_id, task_id, task_created))

    print("  已创建 %d 条 XHSNote 记录" % len(notes_data))
    await conn.close()
    return notes_data


async def create_xhs_comments(notes_data):
    conn = await asyncpg.connect(**DB_CONFIG)

    print("\n创建 XHSComment 记录...")

    comment_contents = [
        "这款产品真的很好用，强烈推荐",
        "请问在哪里可以购买？",
        "已经购买了，使用体验很棒",
        "期待更多测评内容",
        "收藏了，等有优惠再买",
        "有点贵但质量不错",
        "有没有优惠券可以分享？",
        "已入手，期待效果",
        "求推荐类似的产品",
        "关注很久了，终于下手",
    ]

    if not notes_data:
        print("  没有笔记数据，跳过创建评论")
        await conn.close()
        return 0

    existing_users = await conn.fetch('SELECT nickname FROM "XHSUser" LIMIT 200')
    user_nicknames = [row['nickname'] for row in existing_users] if existing_users else []
    if not user_nicknames:
        print("  错误: 没有可用的 XHSUser nickname，请先创建 XHSUser")
        await conn.close()
        return 0

    comments_count = 0
    comment_counter = 0
    for note_id, task_id, note_created in notes_data:
        for i in range(random.randint(5, 20)):
            comment_counter += 1
            comment_id = "xhs_comment_%s_%d_%d" % (note_id[:8], i, comment_counter)
            content = random.choice(comment_contents)
            like_count = random.randint(0, 100)
            sub_count = random.randint(0, 5)
            time_int = int((note_created - timedelta(hours=random.randint(1, 48))).timestamp())

            user_nickname = random.choice(user_nicknames)
            user_red_id = "red_%d" % random.randint(10000, 99999)

            await conn.execute('''
                INSERT INTO "XHSComment"
                (id, task_id, note_id, content, like_count, sub_comment_count,
                 time, user_nickname, user_red_id, collected_at)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
            ''', comment_id, task_id, note_id, content, like_count, sub_count, time_int, user_nickname, user_red_id, note_created)

            comments_count += 1

    print("  已创建 %d 条 XHSComment 记录" % comments_count)
    await conn.close()
    return comments_count


async def create_leads():
    conn = await asyncpg.connect(**DB_CONFIG)

    print("\n创建 Lead 记录...")

    existing = await conn.fetchval('SELECT COUNT(*) FROM "Lead" WHERE "companyId" = $1', COMPANY_ID)
    if existing > 0:
        print("  Lead 已有 %d 条记录，先删除" % existing)
        await conn.execute('DELETE FROM "Lead" WHERE "companyId" = $1', COMPANY_ID)

    now = datetime.now()

    industries = ['科技服务', '贸易零售', '智能制造', '品牌咨询', '教育培训', '医疗健康']
    statuses = ['NEW', 'CONTACTED', 'QUALIFIED', 'CONVERTED']

    for i in range(30):
        created_at = now - timedelta(days=random.randint(0, 6), hours=random.randint(0, 23))
        name = "潜在客户 %d" % (i + 1)
        industry = random.choice(industries)
        status = random.choice(statuses)

        await conn.execute('''
            INSERT INTO "Lead" (id, "companyId", name, industry, status, "createdAt", "updatedAt")
            VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $5)
        ''', COMPANY_ID, name, industry, status, created_at)

    print("  已创建 30 条 Lead 记录")
    await conn.close()


async def main():
    print("=" * 60)
    print("为公域流量获客重新创建演示数据（修复nickname匹配）")
    print("Company ID: %s" % COMPANY_ID)
    print("User ID: %s" % USER_ID)
    print("=" * 60)

    await create_xhs_users()
    task_ids = await create_collection_tasks()
    notes_data = await create_xhs_notes(task_ids)
    comment_count = await create_xhs_comments(notes_data)
    await create_leads()

    print("\n" + "=" * 60)
    print("演示数据创建完成!")
    print("现在可以访问公域流量获客页面查看数据")
    print("=" * 60)


if __name__ == "__main__":
    asyncio.run(main())