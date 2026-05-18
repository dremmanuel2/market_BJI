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