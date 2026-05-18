# 部署指南

本文档详细说明如何将 AIMarket 项目部署到生产服务器。

## 目录

- [环境要求](#环境要求)
- [服务器配置](#服务器配置)
- [配置文件](#配置文件)
- [部署方式](#部署方式)
- [Nginx 配置](#nginx-配置)
- [systemd 服务配置](#systemd-服务配置)
- [验证部署](#验证部署)

---

## 环境要求

- Ubuntu 20.04+ / CentOS 8+
- Node.js 18+
- Python 3.10+
- PostgreSQL 14+
- Nginx
- Git

---

## 服务器配置

### 1. 安装基础软件

```bash
# Ubuntu
sudo apt update
sudo apt install -y nodejs npm python3 python3-pip nginx git

# CentOS
sudo yum install -y nodejs npm python310 python3-pip nginx git
```

### 2. 安装 PostgreSQL

```bash
# Ubuntu
sudo apt install -y postgresql postgresql-contrib

# 启动服务
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### 3. 配置数据库

```bash
# 登录 PostgreSQL
sudo -u postgres psql

# 创建数据库和用户
CREATE DATABASE ai_market;
CREATE USER market_user WITH ENCRYPTED PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE ai_market TO market_user;
\q
```

---

## 配置文件

本项目使用 `config.txt` 文件存储所有配置（不再使用 .env 文件）。

### 配置文件位置

- 前端配置: 项目根目录 `.env.local`
- 后端配置: `backend/config.txt`（或 `backend/` 目录下的 `config.txt`）

### 后端 config.txt 示例

```txt
# AIMarket 后端配置文件
# 请将此文件复制为 config.txt 并填入实际值

# 数据库配置
DB_HOST=localhost
DB_PORT=5432
DB_USER=market_user
DB_PASSWORD=your_password
DB_NAME=ai_market

# AsyncPG Pool 设置
DATABASE_POOL_MIN=5
DATABASE_POOL_MAX=20

# 服务器配置
SERVER_HOST=0.0.0.0
SERVER_PORT=8110
DEBUG=false
WORKERS=4

# JWT 配置
JWT_SECRET=your-super-secret-key-at-least-32-chars
JWT_ALGORITHM=HS256
JWT_EXPIRATION=86400

# AI API 配置
OPENAI_API_KEY=your_api_key
OPENAI_BASE_URL=https://api.siliconflow.cn/v1
OPENAI_BASE_NAME=deepseek-ai/DeepSeek-V3.2

# MiniMax AI API 配置
MINIMAX_API_KEY=your_minimax_key
MINIMAX_BASE_URL=https://api.minimaxi.com/v1
MINIMAX_MODEL=minimax-01-ai-agent

# RabbitMQ 配置
RABBITMQ_HOST=localhost
RABBITMQ_PORT=5672
RABBITMQ_USER=admin
RABBITMQ_PASSWORD=your_password
RABBITMQ_VHOST=/
RABBITMQ_QUEUE=douyin_message_queue

# CORS 配置
CORS_ORIGINS=http://your-domain.com,http://localhost:3000
```

### 前端 .env.local 示例

```env
NEXT_PUBLIC_API_URL=http://your-domain.com:8110/api/v1
```

---

## 部署方式

### 方式一：手动部署

#### 步骤 1: 上传代码

```bash
# 在本地项目根目录打包
cd market
tar -czvf market.tar.gz .

# 上传到服务器
scp market.tar.gz user@your-server:/home/user/
```

#### 步骤 2: 解压并安装依赖

```bash
# 在服务器上
ssh user@your-server
cd /home/user/market

# 安装前端依赖
npm install

# 安装后端依赖
cd backend
pip3 install -r requirements.txt
```

#### 步骤 3: 配置 config.txt

```bash
cd /home/user/market/backend

# 创建配置文件
cp config.txt.example config.txt

# 编辑配置文件
vim config.txt
```

#### 步骤 4: 构建前端

```bash
cd /home/user/market
npm run build
```

#### 步骤 5: 启动服务

```bash
# 启动后端
cd backend
python3 -m uvicorn src.main:app --host 0.0.0.0 --port 8110 --workers 4

# 启动前端 (新开终端)
npm start
```

---

### 方式二：Docker 部署

#### 1. 创建 Dockerfile

在项目根目录已创建 `Dockerfile`，内容如下:

```dockerfile
# Frontend build stage
FROM node:18-alpine AS frontend-builder

WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Backend stage
FROM python:3.10-slim

WORKDIR /app
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY --from=frontend-builder /app/src ./src
COPY --from=frontend-builder /app/public ./public
COPY backend/ ./backend/

EXPOSE 3000 8110

ENV NODE_ENV=production
ENV PORT=3000

CMD ["sh", "-c", "cd backend && python -m uvicorn app.main:app --host 0.0.0.0 --port 8110"]
```

#### 2. 创建 docker-compose.yml

已创建 `docker-compose.yml`:

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
      - "8110:8110"
    environment:
      - DATABASE_URL=postgresql://market_user:password@db:5432/ai_market
    depends_on:
      db:
        condition: service_healthy
    restart: unless-stopped

  db:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=ai_market
      - POSTGRES_USER=market_user
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U market_user"]
      interval: 10s
      timeout: 5s
      retries: 5
    restart: unless-stopped

volumes:
  postgres_data:
```

#### 3. 启动服务

```bash
docker-compose up -d
```

---

## Nginx 配置

### 生产环境完整配置

```nginx
# /etc/nginx/sites-available/aimarket

# HTTP 重定向到 HTTPS
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}

# HTTPS 前端
server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;

    root /home/user/market/.next;
    index index.html;

    # Next.js 静态资源
    location /_next/ {
        alias /home/user/market/.next/;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # 前端路由
    location / {
        try_files $uri $uri/ /index.html;
    }

    # 后端 API 反向代理
    location /api/ {
        proxy_pass http://127.0.0.1:8110;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
    }
}
```

启用配置:
```bash
sudo ln -s /etc/nginx/sites-available/aimarket /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

---

## systemd 服务配置

### 后端服务

```bash
sudo vim /etc/systemd/system/aimarket-backend.service
```

内容:
```ini
[Unit]
Description=AIMarket Backend API
After=network.target postgresql.service

[Service]
Type=simple
User=www-data
Group=www-data
WorkingDirectory=/home/user/market/backend
ExecStart=/usr/bin/python3 -m uvicorn src.main:app --host 127.0.0.1 --port 8110 --workers 4
Restart=always
RestartSec=5
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
```

启动服务:
```bash
sudo systemctl daemon-reload
sudo systemctl start aimarket-backend
sudo systemctl enable aimarket-backend
```

### PM2 管理前端

```bash
# 安装 PM2
npm install -g pm2

# 启动前端
cd /home/user/market
pm2 start npm --name "aimarket-frontend" -- start

# 保存 PM2 配置
pm2 save
pm2 startup
```

PM2 配置文件 `ecosystem.config.js`:

```javascript
module.exports = {
  apps: [{
    name: 'aimarket-frontend',
    script: 'npm',
    args: 'start',
    cwd: '/home/user/market',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    }
  }]
};
```

---

## 验证部署

### 1. 检查服务状态

```bash
# 后端服务状态
sudo systemctl status aimarket-backend

# PM2 状态
pm2 status

# Nginx 状态
sudo systemctl status nginx
```

### 2. 检查端口监听

```bash
sudo netstat -tlnp | grep -E '3000|8110'
```

### 3. 测试 API

```bash
# 健康检查
curl http://localhost:8110/health

# API 文档
curl http://localhost:8110/docs
```

### 4. 查看日志

```bash
# 后端日志
sudo journalctl -u aimarket-backend -f

# PM2 日志
pm2 logs

# Nginx 日志
sudo tail -f /var/log/nginx/error.log
```

---

## 常见问题

### 1. 数据库连接失败

检查 PostgreSQL 服务状态和连接信息:
```bash
sudo systemctl status postgresql
psql -U market_user -d ai_market -h localhost
```

### 2. 前端构建失败

清除缓存后重试:
```bash
rm -rf node_modules package-lock.json .next
npm install
npm run build
```

### 3. 502 Bad Gateway

检查后端是否正常运行:
```bash
curl http://127.0.0.1:8110/health
```

检查 Nginx 日志:
```bash
sudo tail -f /var/log/nginx/error.log
```

### 4. CORS 错误

确保 `config.txt` 中的 `CORS_ORIGINS` 包含你的域名:
```txt
CORS_ORIGINS=https://your-domain.com,http://localhost:3000
```

---

## 维护命令

```bash
# 重启后端
sudo systemctl restart aimarket-backend

# 重启 Nginx
sudo systemctl reload nginx

# 查看后端日志
sudo journalctl -u aimarket-backend --no-page -f

# 数据库备份
pg_dump -U market_user -h localhost ai_market > backup_$(date +%Y%m%d).sql

# 恢复数据库
psql -U market_user -h localhost ai_market < backup_file.sql
```