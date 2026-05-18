"""
验证消息系统数据库
"""
import psycopg2

conn = psycopg2.connect(
    host='100.100.30.61',
    port='5488',
    user='postgres',
    password='zju.edu.cn.bj',
    database='ai_market_message'
)

cur = conn.cursor()
cur.execute("""
    SELECT table_name FROM information_schema.tables 
    WHERE table_schema = 'public' 
    ORDER BY table_name
""")

tables = [row[0] for row in cur.fetchall()]

print("=" * 60)
print("消息系统数据库验证")
print("=" * 60)
print("\n数据库：ai_market_message")
print("位置：100.100.30.61:5488")
print("\n已创建的表:")
for table in tables:
    print("  - " + table)

print("\n消息系统表 (9 张):")
message_tables = [t for t in tables if t.startswith(('DY', 'KS', 'XHS'))]
for table in message_tables:
    print("  [OK] " + table)

cur.close()
conn.close()

print("\n" + "=" * 60)
if len(message_tables) == 9:
    print("验证成功！所有 9 张表已创建。")
else:
    print("警告：表数量不正确，期望 9 张，实际 " + str(len(message_tables)) + " 张")
print("=" * 60)