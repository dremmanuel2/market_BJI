"""
消息系统数据库迁移脚本
执行 SQL 脚本创建所有表
"""
import asyncio
import asyncpg
import os
from pathlib import Path

async def migrate():
    # 数据库连接配置
    host = os.getenv('DB_HOST', '100.100.30.61')
    port = int(os.getenv('DB_PORT', '5488'))
    user = os.getenv('DB_USER', 'postgres')
    password = os.getenv('DB_PASSWORD', 'zju.edu.cn.bj')
    database = os.getenv('DB_NAME_MESSAGE', 'ai_market_message')
    
    print(f"连接到数据库：{database}@{host}:{port}")
    
    # 连接到消息数据库
    conn = await asyncpg.connect(
        host=host,
        port=port,
        user=user,
        password=password,
        database=database
    )
    
    try:
        # 读取 SQL 迁移文件
        sql_file = Path(__file__).parent / 'message_system_init.sql'
        with open(sql_file, 'r', encoding='utf-8') as f:
            sql_script = f.read()
        
        print("执行 SQL 迁移脚本...")
        
        # 执行 SQL 脚本
        await conn.execute(sql_script)
        
        print("✅ 消息系统数据库迁移完成！")
        print(f"数据库：{database}")
        print("创建的表:")
        print("  - DYContact (抖音联系人)")
        print("  - DYConversation (抖音会话)")
        print("  - DYMessage (抖音消息)")
        print("  - KSContact (快手联系人)")
        print("  - KSConversation (快手会话)")
        print("  - KSMessage (快手消息)")
        print("  - XHSContact (小红书联系人)")
        print("  - XHSConversation (小红书会话)")
        print("  - XHSMessage (小红书消息)")
        
    except Exception as e:
        print(f"❌ 迁移失败：{e}")
        raise
    finally:
        await conn.close()

if __name__ == '__main__':
    asyncio.run(migrate())