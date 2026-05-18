# 抖音私信聊天管理系统

基于 Tkinter 的抖音私信聊天管理工具，支持查看聊天记录、搜索联系人、发送消息。

## 功能特性

- 查看所有聊天对话列表
- 切换不同用户的聊天
- 查看历史消息记录
- 搜索联系人
- 发送新消息到 RabbitMQ 队列

## 文件结构

```
chat_manager_frontend/
├── app/
│   ├── __init__.py
│   └── chat_manager_gui.py    # 主界面程序
├── douyin_auto/
│   ├── __init__.py
│   ├── mq_utils.py             # RabbitMQ 管理器
│   ├── simple_message_db.py    # 数据库操作
│   └── mq_config.py            # 配置文件
├── config.yaml                 # 配置文件
├── requirements.txt             # Python 依赖
├── run_chat_manager.py         # 启动脚本
└── README.md
```

## 安装依赖

```bash
pip install -r requirements.txt
```

## 配置

编辑 `config.yaml` 文件，修改以下配置：

```yaml
# 数据库配置
database:
  host: "100.100.30.61"
  port: 5488
  user: "postgres"
  password: "zju.edu.cn.bj"
  name: "ai_market_message"

# RabbitMQ配置
rabbitmq:
  host: "8.136.195.32"
  port: 5672
  user: "admin"
  password: "FBREkFRESAGCffA"

# 用户配置
user:
  user_id: "user-001"
  company_id: "company-001"
  user_name: "默认用户"
  company_name: "默认企业"
```

## 运行

```bash
python run_chat_manager.py
```

## 依赖说明

- `psycopg2-binary`: PostgreSQL 数据库驱动
- `pika`: RabbitMQ 消息队列客户端
- `pyyaml`: YAML 配置文件解析
