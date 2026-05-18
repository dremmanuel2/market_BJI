"""
消息系统数据库迁移脚本
自动创建数据库并执行 SQL 迁移

使用方法:
    python scripts/run_message_migration.py

依赖:
    pip install asyncpg
"""
import asyncio
import asyncpg
import os
from pathlib import Path

# 数据库配置
DB_HOST = os.getenv('DB_HOST', '100.100.30.61')
DB_PORT = int(os.getenv('DB_PORT', '5488'))
DB_USER = os.getenv('DB_USER', 'postgres')
DB_PASSWORD = os.getenv('DB_PASSWORD', 'zju.edu.cn.bj')
DB_NAME_CORE = os.getenv('DB_NAME', 'ai_market')
DB_NAME_MESSAGE = 'ai_market_message'

async def create_database_if_not_exists():
    """创建消息数据库（如果不存在）"""
    print(f"连接到数据库服务器：{DB_HOST}:{DB_PORT}")
    
    # 连接到 postgres 数据库
    conn = await asyncpg.connect(
        host=DB_HOST,
        port=DB_PORT,
        user=DB_USER,
        password=DB_PASSWORD,
        database='postgres'
    )
    
    try:
        # 检查数据库是否存在
        exists = await conn.fetchval(
            "SELECT 1 FROM pg_database WHERE datname = $1",
            DB_NAME_MESSAGE
        )
        
        if exists:
            print(f"✓ 数据库 {DB_NAME_MESSAGE} 已存在")
        else:
            # 创建数据库
            await conn.execute(f"CREATE DATABASE {DB_NAME_MESSAGE}")
            print(f"✓ 数据库 {DB_NAME_MESSAGE} 创建成功")
    finally:
        await conn.close()

async def run_migration():
    """执行 SQL 迁移脚本"""
    print(f"连接到数据库：{DB_NAME_MESSAGE}@{DB_HOST}:{DB_PORT}")
    
    # 连接到消息数据库
    conn = await asyncpg.connect(
        host=DB_HOST,
        port=DB_PORT,
        user=DB_USER,
        password=DB_PASSWORD,
        database=DB_NAME_MESSAGE
    )
    
    try:
        # 读取 SQL 迁移文件
        sql_file = Path(__file__).parent.parent / 'migrations' / 'message_system_init.sql'
        
        if not sql_file.exists():
            print(f"✗ SQL 文件不存在：{sql_file}")
            return False
        
        with open(sql_file, 'r', encoding='utf-8') as f:
            sql_script = f.read()
        
        print(f"执行 SQL 迁移脚本：{sql_file}")
        
        # 执行 SQL 脚本
        await conn.execute(sql_script)
        
        print("✓ 消息系统数据库迁移完成！")
        print()
        print("创建的表:")
        print("  抖音:")
        print("    - DYContact (联系人)")
        print("    - DYConversation (会话)")
        print("    - DYMessage (消息)")
        print("  快手:")
        print("    - KSContact (联系人)")
        print("    - KSConversation (会话)")
        print("    - KSMessage (消息)")
        print("  小红书:")
        print("    - XHSContact (联系人)")
        print("    - XHSConversation (会话)")
        print("    - XHSMessage (消息)")
        
        return True
        
    except Exception as e:
        print(f"✗ 迁移失败：{e}")
        raise
    finally:
        await conn.close()

async def main():
    """主函数"""
    print("=" * 60)
    print("消息系统数据库迁移")
    print("=" * 60)
    print()
    
    try:
        # 步骤 1: 创建数据库
        await create_database_if_not_exists()
        print()
        
        # 步骤 2: 执行迁移
        success = await run_migration()
        print()
        
        if success:
            print("=" * 60)
            print("迁移成功！")
            print("=" * 60)
            print()
            print("下一步:")
            print("1. 更新 .env 文件，添加 MESSAGE_DATABASE_URL")
            print("2. 生成 Prisma Client: npx prisma generate --schema=prisma/message-schema.prisma")
            print("3. 在代码中使用消息系统 Prisma Client")
    except Exception as e:
        print()
        print("=" * 60)
        print("迁移失败")
        print("=" * 60)
        print(f"错误：{e}")
        print()
        print("请检查:")
        print("1. 数据库服务器是否可访问")
        print("2. 数据库凭据是否正确")
        print("3. 是否有创建数据库的权限")
        print()
        print("或者手动执行 SQL 脚本:")
        print(f"psql postgresql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME_MESSAGE} -f migrations/message_system_init.sql")

if __name__ == '__main__':
    try:
        asyncio.run(main())
    except ImportError as e:
        print(f"缺少依赖：{e}")
        print("请安装 asyncpg: pip install asyncpg")
    except Exception as e:
        print(f"发生错误：{e}")