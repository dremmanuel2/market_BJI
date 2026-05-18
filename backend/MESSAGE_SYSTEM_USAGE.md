# 消息系统使用指南

## 目录

1. [概述](#概述)
2. [数据库架构](#数据库架构)
3. [快速开始](#快速开始)
4. [API 使用示例](#api-使用示例)
5. [数据模型说明](#数据模型说明)
6. [常见问题](#常见问题)

---

## 概述

消息系统是独立的数据库模块，用于管理多平台（抖音、快手、小红书）的即时消息通信。

### 核心特性

- ✅ **独立数据库**：与核心业务数据库隔离，性能互不影响
- ✅ **多平台支持**：抖音、快手、小红书，每个平台独立表结构
- ✅ **完整消息功能**：文本、图片、视频、语音、文件、链接
- ✅ **会话管理**：置顶、未读数、最后消息预览
- ✅ **消息状态**：发送、送达、已读、失败
- ✅ **消息撤回**：支持撤回消息并记录撤回时间
- ✅ **企业多租户**：通过 `userId` 和 `companyId` 实现数据隔离

---

## 数据库架构

### 数据库连接

```env
# .env 文件
MESSAGE_DATABASE_URL="postgresql://postgres:zju.edu.cn.bj@100.100.30.61:5488/ai_market_message?schema=public"
```

### 表结构（9 张表）

```
抖音 (Douyin)
├── DYContact       - 联系人
├── DYConversation  - 会话
└── DYMessage       - 消息

快手 (Kuaishou)
├── KSContact       - 联系人
├── KSConversation  - 会话
└── KSMessage       - 消息

小红书 (Xiaohongshu)
├── XHSContact      - 联系人
├── XHSConversation - 会话
└── XHSMessage      - 消息
```

### 数据关系

```
User (核心库) ──(逻辑关联)──> DYContact/KSContact/XHSContact
                                  │
                                  │ 1:N
                                  ▼
                            DYConversation/KSConversation/XHSConversation
                                  │
                                  │ 1:N
                                  ▼
                            DYMessage/KSMessage/XHSMessage
```

---

## 快速开始

### 步骤 1: 创建数据库

```bash
# 使用 psql 创建数据库
psql postgresql://postgres:zju.edu.cn.bj@100.100.30.61:5488/postgres \
  -c "CREATE DATABASE ai_market_message;"
```

### 步骤 2: 执行迁移

```bash
# 方式 1: 使用 Python 脚本（需要 asyncpg）
python scripts/run_message_migration.py

# 方式 2: 手动执行 SQL
psql postgresql://postgres:zju.edu.cn.bj@100.100.30.61:5488/ai_market_message \
  -f migrations/message_system_init.sql
```

### 步骤 3: 生成 Prisma Client

```bash
cd backend
npx prisma generate --schema=prisma/message-schema.prisma
```

### 步骤 4: 在代码中使用

```python
from src.db.message import get_message_db

# 获取数据库连接
db = get_message_db()
await db.connect()

# 使用...

await db.disconnect()
```

---

## API 使用示例

### 1. 创建联系人

```python
from src.db.message import create_dy_contact, get_message_db

db = get_message_db()
await db.connect()

try:
    contact = await create_dy_contact(
        db=db,
        user_id="user-123",
        company_id="company-456",
        dy_open_id="dy_open_123",
        dy_sec_uid="MS4wLjABxxxx",
        dy_nickname="抖音用户",
        dy_avatar="https://...",
        remark="重要客户",
        phone="13800138000",
    )
    print(f"创建联系人成功：{contact.id}")
finally:
    await db.disconnect()
```

### 2. 创建会话

```python
from src.db.message import create_dy_conversation

conversation = await create_dy_conversation(
    db=db,
    user_id="user-123",
    company_id="company-456",
    contact_id=contact.id,
    dy_open_id="dy_open_123",
    dy_nickname="抖音用户",
    remark="重要客户",
)
```

### 3. 发送消息

```python
from src.db.message import create_dy_message

# 发送文本消息
message = await create_dy_message(
    db=db,
    user_id="user-123",
    company_id="company-456",
    contact_id=contact.id,
    dy_open_id="dy_open_123",
    direction="SEND",
    message_type="TEXT",
    content="您好，欢迎光临！",
)

# 发送图片消息
message = await create_dy_message(
    db=db,
    user_id="user-123",
    company_id="company-456",
    contact_id=contact.id,
    dy_open_id="dy_open_123",
    direction="SEND",
    message_type="IMAGE",
    content="图片描述",
    media_url="https://cdn.example.com/image.jpg",
    thumb_url="https://cdn.example.com/thumb.jpg",
)
```

### 4. 获取会话列表

```python
from src.db.message import get_dy_conversations

conversations = await get_dy_conversations(
    db=db,
    user_id="user-123",
    company_id="company-456",
    skip=0,
    take=20,
)

for conv in conversations:
    print(f"{conv.dyNickname}: {conv.lastMessageContent}")
```

### 5. 获取消息列表

```python
from src.db.message import get_dy_messages

messages = await get_dy_messages(
    db=db,
    contact_id=contact.id,
    skip=0,
    take=50,
)

# 按时间正序显示（前端聊天窗口）
for msg in reversed(messages):
    print(f"[{msg.direction}] {msg.content}")
```

### 6. 标记消息已读

```python
from src.db.message import mark_message_as_read

await mark_message_as_read(db=db, message_id=message_id)
```

### 7. 撤回消息

```python
from src.db.message import revoke_message

await revoke_message(db=db, message_id=message_id)
```

### 8. 更新会话未读数

```python
from src.db.message import update_conversation_unread

await update_conversation_unread(
    db=db,
    conversation_id=conv_id,
    unread_count=5,
)
```

---

## 数据模型说明

### DYContact (抖音联系人)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| userId | String | 企业用户 ID |
| companyId | String | 企业 ID |
| dyOpenId | String | 抖音用户唯一标识 |
| dySecUid | String | 抖音安全 ID |
| dyNickname | String | 昵称 |
| dyAvatar | String? | 头像 |
| remark | String? | 备注 |
| gender | Int? | 性别 |
| phone | String? | 手机号 |
| status | String | 状态 (NORMAL/BLOCKED/DELETED) |
| lastMessageAt | DateTime? | 最后消息时间 |

### DYConversation (抖音会话)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| userId | String | 企业用户 ID |
| companyId | String | 企业 ID |
| contactId | String | 联系人 ID (unique) |
| dyOpenId | String | 抖音号 |
| dyNickname | String | 昵称 |
| dyAvatar | String? | 头像 |
| remark | String? | 备注 |
| lastMessageId | String? | 最后消息 ID |
| lastMessageContent | String? | 最后消息预览 |
| lastMessageAt | DateTime? | 最后消息时间 |
| unreadCount | Int | 未读数 |
| isTop | Boolean | 置顶 |
| isDeleted | Boolean | 已删除 |

### DYMessage (抖音消息)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| userId | String | 企业用户 ID |
| companyId | String | 企业 ID |
| contactId | String | 联系人 ID |
| dyOpenId | String | 抖音号 |
| direction | String | SEND/RECEIVE |
| messageType | String | TEXT/IMAGE/VIDEO/VOICE/FILE/LINK |
| content | String | 消息内容 |
| mediaUrl | String? | 媒体 URL |
| thumbUrl | String? | 缩略图 |
| duration | Int? | 时长 (秒) |
| fileSize | Int? | 大小 (字节) |
| status | String | SENT/DELIVERED/READ/FAILED |
| isRevoked | Boolean | 已撤回 |
| revokedAt | DateTime? | 撤回时间 |
| isRead | Boolean | 已读 |
| readAt | DateTime? | 已读时间 |

---

## 常见问题

### Q1: 为什么要使用独立数据库？

**A:** 消息系统读写频繁，数据量大，独立数据库可以：
- 避免影响核心业务性能
- 便于水平扩展和分库分表
- 独立备份和优化
- 更灵活的架构演进

### Q2: 如何保证数据一致性？

**A:** 通过 `userId` 和 `companyId` 进行逻辑关联，应用层负责：
- 确保用户和企业存在
- 处理用户删除时的级联清理
- 维护跨库查询的一致性

### Q3: 如何添加新平台（如微信）？

**A:** 
1. 在 `message-schema.prisma` 添加 `WXContact`, `WXConversation`, `WXMessage`
2. 在 SQL 迁移脚本添加对应的建表语句
3. 在 `src/db/message.py` 添加便捷函数
4. 生成 Prisma Client

### Q4: 消息表数据量太大怎么办？

**A:** 
- 定期归档旧消息（如 3 个月前）
- 按 `companyId` 分表
- 使用 TimescaleDB 等时序数据库扩展
- 前端分页加载，限制单次查询数量

### Q5: 如何实现实时消息推送？

**A:** 
- WebSocket 长连接
- Server-Sent Events (SSE)
- 第三方推送服务（如极光推送）
- 消息队列（如 Redis Pub/Sub）

---

## 相关文件

- Schema: `prisma/message-schema.prisma`
- 迁移脚本：`migrations/message_system_init.sql`
- 数据库模块：`src/db/message.py`
- 迁移指南：`migrations/README_MESSAGE_DB.md`

---

## 技术支持

如有问题，请查看：
1. Prisma 文档：https://www.prisma.io/docs/
2. 项目 README
3. 联系开发团队