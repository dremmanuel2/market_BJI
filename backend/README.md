# 汇客 (Huike) Backend - 智能营销生态系统后端

## 技术栈

- **Framework**: FastAPI + Uvicorn
- **Database**: PostgreSQL + Prisma ORM + AsyncPG Pool
- **Authentication**: JWT (python-jose)
- **Password Hashing**: Bcrypt (passlib)

## 项目结构

```
backend/
├── prisma/
│   └── schema.prisma          # Prisma 数据模型
├── src/
│   ├── api/                  # API 路由
│   │   ├── auth.py           # 认证接口
│   │   ├── workspace.py      # 工作台接口
│   │   ├── content_planner.py # 内容策划官接口
│   │   ├── multimedia.py     # 多媒体制作人接口
│   │   ├── promoter.py       # 推广专员接口
│   │   ├── business.py       # 市场情报官接口
│   │   ├── sales.py          # 销售中心接口
│   │   ├── knowledge_base.py # 知识库接口
│   │   └── infrastructure.py # 基础设施接口
│   ├── core/                 # 核心配置
│   │   ├── config.py         # 配置管理
│   │   └── security.py       # 安全工具
│   ├── db/                   # 数据库连接
│   │   └── database.py       # AsyncPG 连接池
│   └── main.py               # 应用入口
├── .env.example              # 环境变量示例
└── requirements.txt          # Python 依赖
```

## 快速开始

### 1. 安装依赖

```bash
cd backend
pip install -r requirements.txt
```

### 2. 配置环境变量

```bash
cp .env.example .env
# 编辑 .env 文件，修改数据库配置
```

### 3. 初始化数据库

```bash
# 安装 Prisma CLI
npm install -g prisma

# 生成 Prisma Client
prisma generate

# 推送数据库 schema
prisma db push
```

### 4. 启动服务器

```bash
# 开发模式
python -m uvicorn src.main:app --reload --host 0.0.0.0 --port 8110

# 或直接运行
python src/main.py
```

## API 文档

启动服务后访问:
- Swagger UI: http://localhost:8110/docs
- ReDoc: http://localhost:8110/redoc

## 数据库连接

```
Host: 100.100.30.61
Port: 5488
User: postgres
Password: zju.edu.cn.bj
Database: ai_market
```

## 主要功能模块

| 模块 | 前缀 | 描述 |
|------|------|------|
| 认证 | `/api/v1/auth` | 用户注册、登录 |
| 工作台 | `/api/v1/workspace` | 数据统计仪表盘 |
| 内容策划官 | `/api/v1/content-planner` | 热点追踪、选题规划、营销策略、脚本生成 |
| 多媒体制作人 | `/api/v1/multimedia` | 素材管理、智能剪辑、数字人、文案仿写、图片生成 |
| 推广专员 | `/api/v1/promoter` | 账号绑定、智能发布、定时任务、投放分析 |
| 市场情报官 | `/api/v1/business` | 公域获客、B2B获客、客户标签、批量触达 |
| 销售中心 | `/api/v1/sales` | 私信聚合、微助手、销售话术、销售漏斗、AI配置 |
| 知识库 | `/api/v1/knowledge-base` | 知识管理、智能问答 |
| 基础设施 | `/api/v1/infrastructure` | 工作流自动化、任务中心 |
