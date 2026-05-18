"""
创建消息系统数据库并执行迁移
使用纯 Python 标准库，无需额外依赖
"""
import urllib.request
import ssl

# 数据库配置
DB_CONFIG = {
    'host': '100.100.30.61',
    'port': '5488',
    'user': 'postgres',
    'password': 'zju.edu.cn.bj',
    'database': 'postgres'
}

def create_database():
    """创建数据库"""
    # 使用 psycopg2 或 asyncpg 会更好，但这里用简单的方式
    # 由于无法直接连接，我们输出 SQL 让用户手动执行
    sql = "CREATE DATABASE ai_market_message;"
    print("请执行以下 SQL 创建数据库:")
    print(sql)
    print()
    print("或者使用 psql 命令:")
    print(f"psql postgresql://{DB_CONFIG['user']}:{DB_CONFIG['password']}@{DB_CONFIG['host']}:{DB_CONFIG['port']}/postgres -c \"{sql}\"")

if __name__ == '__main__':
    create_database()