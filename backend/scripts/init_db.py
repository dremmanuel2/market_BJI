"""
数据库初始化脚本
- 检查数据表是否存在
- 不存在则创建
- 存在则检查字段更新与增加
"""
import sys
import os

# 添加项目根目录到 Python 路径
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from peewee import OperationalError, InternalError
from app.db.database import get_sync_db
from app.models.models import (
    Company, User, Role, UserRole,
    SocialAccount, WechatAccount,
    ContentTopic, HotTrend, MarketingStrategy, ScriptTemplate,
    Material, VideoProject, DigitalHuman, CopywriteTask, ImageGenTask,
    PublishTask, ScheduledTask,
    LeadTask, Lead, LivestreamMonitor, CustomerTag, LeadTag,
    AIEmployee, AIReplyRule, AIConversation, QuickReply, SalesScript, SalesFunnel, PromotionRule,
    DMAggregation, Consultation, KnowledgeBase,
    Workflow, WorkflowExecution, Task,
    NFCCard, NFCTouchLog,
)


# 所有模型按依赖顺序排列
ALL_MODELS = [
    Company, User, Role, UserRole,
    SocialAccount, WechatAccount,
    ContentTopic, HotTrend, MarketingStrategy, ScriptTemplate,
    Material, VideoProject, DigitalHuman, CopywriteTask, ImageGenTask,
    PublishTask, ScheduledTask,
    LeadTask, Lead, LivestreamMonitor, CustomerTag, LeadTag,
    AIEmployee, AIReplyRule, AIConversation, QuickReply, SalesScript, SalesFunnel, PromotionRule,
    DMAggregation, Consultation, KnowledgeBase,
    Workflow, WorkflowExecution, Task,
    NFCCard, NFCTouchLog,
]


def get_table_fields(model_class):
    """
    获取模型的所有字段信息
    返回: {field_name: (field_type, nullable, default, index, unique)}
    """
    fields = {}
    for field_name, field_obj in model_class._meta.fields.items():
        # 获取字段类型
        field_type = type(field_obj).__name__
        # 是否可空
        nullable = field_obj.null
        # 默认值
        default = field_obj.default
        # 是否索引
        index = field_name in model_class._meta.indexes
        # 是否唯一
        unique = any(
            idx.unique and field_name in idx.fields
            for idx in model_class._meta.indexes
        ) if hasattr(model_class._meta, 'indexes') else False
        fields[field_name] = {
            'type': field_type,
            'nullable': nullable,
            'default': default,
            'index': index,
            'unique': unique,
        }
    return fields


def get_existing_columns(db, table_name):
    """
    获取数据库中表的列信息
    """
    try:
        cursor = db.execute_sql(f"SHOW COLUMNS FROM `{table_name}`")
        columns = {}
        for row in cursor.fetchall():
            column_name = row[0]
            column_type = row[1]
            nullable = row[2] == 'YES'
            default = row[4]
            # 解析类型
            column_type_str = column_type
            if 'int' in column_type.lower():
                column_type_str = 'IntegerField'
            elif 'varchar' in column_type.lower():
                column_type_str = 'CharField'
            elif 'text' in column_type.lower():
                column_type_str = 'TextField'
            elif 'datetime' in column_type.lower():
                column_type_str = 'DateTimeField'
            elif 'json' in column_type.lower():
                column_type_str = 'JSONField'
            elif 'bigint' in column_type.lower():
                column_type_str = 'BigAutoField'
            elif 'float' in column_type.lower():
                column_type_str = 'FloatField'
            elif 'decimal' in column_type.lower():
                column_type_str = 'DecimalField'
            elif 'bool' in column_type.lower():
                column_type_str = 'BooleanField'
            columns[column_name] = {
                'type': column_type_str,
                'nullable': nullable,
                'default': default,
            }
        return columns
    except (OperationalError, InternalError) as e:
        return {}


def table_exists(db, table_name):
    """检查表是否存在"""
    try:
        cursor = db.execute_sql(f"SHOW TABLES LIKE '{table_name}'")
        return cursor.fetchone() is not None
    except (OperationalError, InternalError):
        return False


def add_missing_columns(db, table_name, model_fields, existing_columns):
    """添加缺失的列"""
    for field_name, field_info in model_fields.items():
        if field_name not in existing_columns:
            print(f"  → 添加列: {field_name} ({field_info['type']})")
            # 构造 ALTER TABLE ADD COLUMN 语句
            col_def = _get_column_definition(field_name, field_info)
            try:
                db.execute_sql(f"ALTER TABLE `{table_name}` ADD COLUMN {col_def}")
            except (OperationalError, InternalError) as e:
                print(f"    警告: 添加列失败 - {e}")


def _get_column_definition(field_name, field_info):
    """生成列定义 SQL"""
    field_type = field_info['type']

    # 映射字段类型到 MySQL 类型
    type_mapping = {
        'AutoField': 'INT AUTO_INCREMENT',
        'BigAutoField': 'BIGINT AUTO_INCREMENT',
        'CharField': 'VARCHAR(255)',
        'TextField': 'TEXT',
        'DateTimeField': 'DATETIME',
        'BooleanField': 'TINYINT(1)',
        'IntegerField': 'INT',
        'BigIntegerField': 'BIGINT',
        'FloatField': 'FLOAT',
        'DecimalField': 'DECIMAL(10,2)',
        'JSONField': 'JSON',
    }

    mysql_type = type_mapping.get(field_type, 'VARCHAR(255)')
    nullable = '' if field_info['nullable'] else 'NOT NULL'

    return f"`{field_name}` {mysql_type} {nullable}".strip()


def sync_table(db, model_class):
    """
    同步单个表
    - 如果不存在，创建表
    - 如果存在，检查并添加缺失的列
    """
    table_name = model_class._meta.table_name

    print(f"\n{'='*50}")
    print(f"同步表: {table_name}")
    print(f"{'='*50}")

    if table_exists(db, table_name):
        print(f"  表已存在，检查字段...")

        # 获取模型定义的字段
        model_fields = get_table_fields(model_class)
        # 获取数据库中现有的列
        existing_columns = get_existing_columns(db, table_name)

        # 检查缺失的列
        missing = set(model_fields.keys()) - set(existing_columns.keys())
        if missing:
            print(f"  发现 {len(missing)} 个新字段需要添加:")
            add_missing_columns(db, table_name, model_fields, existing_columns)
            print(f"  字段同步完成")
        else:
            print(f"  表结构已是最新，无需更新")
        return False  # 表已存在
    else:
        print(f"  表不存在，创建中...")
        try:
            db.create_tables([model_class])
            print(f"  表创建成功")
            return True  # 新建表
        except (OperationalError, InternalError) as e:
            print(f"  表创建失败: {e}")
            return False


def main():
    """主函数"""
    print("\n" + "=" * 60)
    print("汇客智能营销系统 - 数据库初始化")
    print("=" * 60)

    db = get_sync_db()

    new_tables = 0
    synced_tables = 0

    for model_class in ALL_MODELS:
        try:
            is_new = sync_table(db, model_class)
            if is_new:
                new_tables += 1
            else:
                synced_tables += 1
        except Exception as e:
            print(f"  错误: {e}")

    print("\n" + "=" * 60)
    print("初始化完成!")
    print(f"  新建表: {new_tables}")
    print(f"  同步表: {synced_tables}")
    print("=" * 60 + "\n")


if __name__ == "__main__":
    main()
