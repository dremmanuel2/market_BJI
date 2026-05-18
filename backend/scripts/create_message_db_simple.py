"""
使用 psycopg2 创建数据库和执行迁移
"""
import os
import sys

# 数据库配置
DB_HOST = '100.100.30.61'
DB_PORT = '5488'
DB_USER = 'postgres'
DB_PASSWORD = 'zju.edu.cn.bj'
DB_NAME_MESSAGE = 'ai_market_message'

def main():
    print("=" * 60)
    print("消息系统数据库迁移")
    print("=" * 60)
    
    # 尝试使用 psycopg2
    try:
        import psycopg2
        print("检测到 psycopg2，开始自动创建数据库...")
        
        # 步骤 1: 连接到 postgres 数据库
        print("\n连接到 PostgreSQL 服务器...")
        conn = psycopg2.connect(
            host=DB_HOST,
            port=DB_PORT,
            user=DB_USER,
            password=DB_PASSWORD,
            database='postgres'
        )
        conn.autocommit = True
        cur = conn.cursor()
        
        # 检查数据库是否存在
        cur.execute("SELECT 1 FROM pg_database WHERE datname = %s", (DB_NAME_MESSAGE,))
        exists = cur.fetchone()
        
        if exists:
            print("数据库 ai_market_message 已存在")
        else:
            cur.execute("CREATE DATABASE " + DB_NAME_MESSAGE)
            print("数据库 ai_market_message 创建成功")
        
        cur.close()
        conn.close()
        
        # 步骤 2: 连接到消息数据库并执行迁移
        print("\n连接到消息数据库...")
        conn = psycopg2.connect(
            host=DB_HOST,
            port=DB_PORT,
            user=DB_USER,
            password=DB_PASSWORD,
            database=DB_NAME_MESSAGE
        )
        conn.autocommit = True
        cur = conn.cursor()
        
        # 读取 SQL 文件
        sql_file = os.path.join(os.path.dirname(__file__), '..', 'migrations', 'message_system_init.sql')
        sql_file = os.path.normpath(sql_file)
        print("读取 SQL 文件：" + sql_file)
        
        with open(sql_file, 'r', encoding='utf-8') as f:
            sql_script = f.read()
        
        print("执行 SQL 迁移脚本...")
        cur.execute(sql_script)
        
        print("SQL 迁移执行成功！")
        
        # 验证表是否创建
        cur.execute("""
            SELECT table_name FROM information_schema.tables 
            WHERE table_schema = 'public' 
            ORDER BY table_name
        """)
        tables = [row[0] for row in cur.fetchall()]
        
        print("\n创建的表:")
        message_tables = [t for t in tables if t.startswith(('DY', 'KS', 'XHS'))]
        for table in message_tables:
            print("  - " + table)
        
        cur.close()
        conn.close()
        
        print("\n" + "=" * 60)
        print("消息系统数据库迁移完成！")
        print("=" * 60)
        print("\n创建的 9 张表:")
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
        print("\n下一步:")
        print("1. 在代码中使用：from src.db.message import get_message_db")
        print("2. 查看文档：MESSAGE_SYSTEM_USAGE.md")
        return True
        
    except ImportError as e:
        print("错误：psycopg2 不可用")
        print("请安装：pip install psycopg2-binary")
        print("\n或者手动执行以下命令:")
        base_url = "postgresql://" + DB_USER + ":***@" + DB_HOST + ":" + DB_PORT
        print("1. 创建数据库:")
        print("   psql " + base_url + "/postgres -c \"CREATE DATABASE " + DB_NAME_MESSAGE + ";\"")
        print("2. 执行迁移:")
        print("   psql " + base_url + "/" + DB_NAME_MESSAGE + " -f migrations/message_system_init.sql")
        return False
        
    except Exception as e:
        print("迁移失败：" + str(e))
        print("\n请检查:")
        print("1. 数据库服务器是否可访问")
        print("2. 数据库凭据是否正确")
        print("3. 是否有创建数据库的权限")
        return False

if __name__ == '__main__':
    success = main()
    sys.exit(0 if success else 1)