# 🚀 消息系统 - 快速开始

## 3 分钟快速部署

### 第 1 步：创建数据库（30 秒）

```bash
psql postgresql://postgres:zju.edu.cn.bj@100.100.30.61:5488/postgres \
  -c "CREATE DATABASE ai_market_message;"
```

### 第 2 步：执行迁移（1 分钟）

```bash
psql postgresql://postgres:zju.edu.cn.bj@100.100.30.61:5488/ai_market_message \
  -f migrations/message_system_init.sql
```

### 第 3 步：验证（30 秒）

```bash
psql postgresql://postgres:zju.edu.cn.bj@100.100.30.61:5488/ai_market_message \
  -c "\dt"
```

看到 9 张表即成功：
```
DYContact, DYConversation, DYMessage
KSContact, KSConversation, KSMessage
XHSContact, XHSConversation, XHSMessage
```

### 第 4 步：在代码中使用（1 分钟）

```python
# 1. 导入模块
from src.db.message import get_message_db

# 2. 连接数据库
db = get_message_db()
await db.connect()

# 3. 创建联系人
contact = await db.dycontact.create(
    data={
        'userId': 'user-123',
        'companyId': 'company-456',
        'dyOpenId': 'dy_open_123',
        'dySecUid': 'MS4wLjABxxxx',
        'dyNickname': '测试用户',
    }
)

# 4. 发送消息
message = await db.dymessage.create(
    data={
        'userId': 'user-123',
        'companyId': 'company-456',
        'contactId': contact.id,
        'dyOpenId': 'dy_open_123',
        'direction': 'SEND',
        'messageType': 'TEXT',
        'content': '你好！',
    }
)

# 5. 关闭连接
await db.disconnect()
```

---

## 📚 详细文档

- 📖 [完整使用指南](MESSAGE_SYSTEM_USAGE.md)
- 📖 [数据库迁移指南](migrations/README_MESSAGE_DB.md)
- 📖 [实现总结](MESSAGE_SYSTEM_SUMMARY.md)

---

## 🆘 遇到问题？

### 问题 1: 无法连接数据库

**检查**:
```bash
# 测试数据库连接
psql postgresql://postgres:zju.edu.cn.bj@100.100.30.61:5488/postgres -c "\l"
```

### 问题 2: 表不存在

**解决**: 重新执行迁移
```bash
psql postgresql://postgres:zju.edu.cn.bj@100.100.30.61:5488/ai_market_message \
  -f migrations/message_system_init.sql
```

### 问题 3: Python 导入错误

**解决**: 确保已生成 Prisma Client
```bash
pip install prisma
prisma generate --schema=prisma/message-schema.prisma
```

---

## ✅ 完成检查清单

- [ ] 数据库 `ai_market_message` 已创建
- [ ] 9 张表已创建（\dt 验证）
- [ ] `.env` 文件已添加 `MESSAGE_DATABASE_URL`
- [ ] Python 代码可以导入 `src.db.message`
- [ ] 成功创建第一个联系人
- [ ] 成功发送第一条消息

---

**恭喜！消息系统已就绪！🎉**