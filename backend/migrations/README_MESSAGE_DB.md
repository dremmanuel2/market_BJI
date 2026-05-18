# 消息系统数据库迁移指南

## 概述

消息系统使用独立的 PostgreSQL 数据库 `ai_market_message`，与核心业务数据库隔离。

## 数据库配置

在 `.env` 文件中添加：

```env
MESSAGE_DATABASE_URL="postgresql://postgres:zju.edu.cn.bj@100.100.30.61:5488/ai_market_message?schema=public"
```

## 迁移步骤

### 步骤 1: 创建数据库

使用 psql 或其他 PostgreSQL 客户端执行：

```sql
CREATE DATABASE ai_market_message;
```

或通过命令行：

```bash
psql postgresql://postgres:zju.edu.cn.bj@100.100.30.61:5488/postgres -c "CREATE DATABASE ai_market_message;"
```

### 步骤 2: 执行 SQL 迁移脚本

迁移脚本位置：`migrations/message_system_init.sql`

使用 psql 执行：

```bash
psql postgresql://postgres:zju.edu.cn.bj@100.100.30.61:5488/ai_market_message -f migrations/message_system_init.sql
```

或在 psql 交互模式中：

```sql
\i migrations/message_system_init.sql
```

### 步骤 3: 验证迁移

连接到数据库并检查表：

```sql
\dt
```

应该看到以下 9 张表：
- DYContact, DYConversation, DYMessage (抖音)
- KSContact, KSConversation, KSMessage (快手)
- XHSContact, XHSConversation, XHSMessage (小红书)

## 表结构说明

### 联系人表 (Contact)
每个平台一个表，存储聊天联系人信息：
- `userId`: 关联企业用户 ID（逻辑关联）
- `companyId`: 关联企业 ID（逻辑关联）
- 平台特定的用户 ID（如 dyOpenId, ksUserId, xhsUserId）
- 联系人信息：昵称、头像、备注、性别、手机等

### 会话表 (Conversation)
每个平台一个表，存储会话列表信息：
- `contactId`: 关联联系人
- `lastMessageId`: 最后一条消息 ID
- `lastMessageContent`: 最后消息内容预览
- `unreadCount`: 未读消息数
- `isTop`: 是否置顶
- `isDeleted`: 是否删除会话

### 消息表 (Message)
每个平台一个表，存储聊天记录：
- `contactId`: 关联联系人
- `direction`: SEND(发送)/RECEIVE(接收)
- `messageType`: TEXT/IMAGE/VIDEO/VOICE/FILE/LINK
- `content`: 消息内容
- `mediaUrl`: 媒体文件 URL
- `status`: SENT/DELIVERED/READ/FAILED
- `isRevoked`: 是否已撤回
- `isRead`: 是否已读

## 数据关联说明

消息数据库通过 `userId` 和 `companyId` 字段与核心业务数据库进行**逻辑关联**：

```
消息数据库                    核心业务数据库
┌─────────────────┐          ┌─────────────────┐
│ DYContact       │          │ Company         │
│ - userId  ──────┼─────────▶│ - id            │
│ - companyId ────┼──┐       │                 │
└─────────────────┘  │       │ User            │
                     └──────▶│ - id            │
                             │ - companyId     │
                             └─────────────────┘
```

**注意**：不使用物理外键约束，由应用层保证数据一致性。

## Prisma Client 使用

### 生成 Prisma Client

```bash
cd backend
npx prisma generate --schema=prisma/message-schema.prisma
```

### 使用示例 (Python)

```python
from prisma import Prisma

# 消息系统 Prisma Client
db = Prisma(
    datasource_url=os.getenv('MESSAGE_DATABASE_URL')
)
await db.connect()

# 查询联系人
contacts = await db.dycontact.find_many(
    where={'userId': user_id, 'companyId': company_id}
)

# 创建消息
message = await db.dymessage.create(
    data={
        'userId': user_id,
        'companyId': company_id,
        'contactId': contact_id,
        'dyOpenId': dy_open_id,
        'direction': 'SEND',
        'messageType': 'TEXT',
        'content': '你好',
    }
)

await db.disconnect()
```

## 索引说明

为提高查询性能，每个表都创建了适当的索引：
- 复合索引：`(userId, companyId)` - 用于按用户和企业筛选
- 时间索引：`(contactId, createdAt)` - 用于按时间排序消息
- 平台 ID 索引：`(dyOpenId)`, `(ksUserId)`, `(xhsUserId)` - 用于快速查找联系人

## 扩展其他平台

如需添加新平台（如微信、微博），需要：
1. 在 `message-schema.prisma` 中添加新的 Contact/Conversation/Message 模型
2. 创建对应的 SQL 迁移脚本
3. 生成新的 Prisma Client

## 故障排查

### 问题：无法连接数据库
- 检查网络连接
- 验证数据库凭据
- 确认数据库已创建

### 问题：表不存在
- 确认已执行 SQL 迁移脚本
- 检查 schema 是否正确（应为 public）

### 问题：Prisma 客户端报错
- 重新生成 Prisma Client：`npx prisma generate`
- 检查环境变量 `MESSAGE_DATABASE_URL` 是否正确