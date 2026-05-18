-- ============================================
-- 消息系统数据库初始化脚本
-- 数据库：ai_market_message
-- 支持：抖音、快手、小红书消息管理
-- ============================================

-- ============================================
-- 抖音消息系统 (Douyin Messaging)
-- ============================================

-- 抖音联系人表
CREATE TABLE IF NOT EXISTS "DYContact" (
    id              VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId"        VARCHAR(36) NOT NULL,
    "companyId"     VARCHAR(36) NOT NULL,
    "dyOpenId"      VARCHAR(255) NOT NULL,
    "dySecUid"      VARCHAR(255) NOT NULL,
    "dyNickname"    VARCHAR(255) NOT NULL,
    "dyAvatar"      VARCHAR(500),
    "remark"        VARCHAR(255),
    "gender"        INTEGER,
    "phone"         VARCHAR(50),
    "status"        VARCHAR(20) DEFAULT 'NORMAL',
    "lastMessageAt" TIMESTAMP,
    "createdAt"     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "DYContact_userId_companyId_idx" ON "DYContact"("userId", "companyId");
CREATE INDEX IF NOT EXISTS "DYContact_dyOpenId_idx" ON "DYContact"("dyOpenId");
CREATE INDEX IF NOT EXISTS "DYContact_companyId_idx" ON "DYContact"("companyId");

-- 抖音会话表
CREATE TABLE IF NOT EXISTS "DYConversation" (
    id                 VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId"           VARCHAR(36) NOT NULL,
    "companyId"        VARCHAR(36) NOT NULL,
    "contactId"        VARCHAR(36) UNIQUE NOT NULL,
    "dyOpenId"         VARCHAR(255) NOT NULL,
    "dyNickname"       VARCHAR(255) NOT NULL,
    "dyAvatar"         VARCHAR(500),
    "remark"           VARCHAR(255),
    "lastMessageId"    VARCHAR(36),
    "lastMessageContent" TEXT,
    "lastMessageAt"    TIMESTAMP,
    "unreadCount"      INTEGER DEFAULT 0,
    "isTop"            BOOLEAN DEFAULT FALSE,
    "isDeleted"        BOOLEAN DEFAULT FALSE,
    "createdAt"        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"        TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "DYConversation_userId_companyId_idx" ON "DYConversation"("userId", "companyId");
CREATE INDEX IF NOT EXISTS "DYConversation_companyId_idx" ON "DYConversation"("companyId");
CREATE INDEX IF NOT EXISTS "DYConversation_lastMessageAt_idx" ON "DYConversation"("lastMessageAt");

-- 抖音消息表
CREATE TABLE IF NOT EXISTS "DYMessage" (
    id            VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId"      VARCHAR(36) NOT NULL,
    "companyId"   VARCHAR(36) NOT NULL,
    "contactId"   VARCHAR(36) NOT NULL,
    "dyOpenId"    VARCHAR(255) NOT NULL,
    "direction"   VARCHAR(20) NOT NULL,
    "messageType" VARCHAR(20) NOT NULL,
    "content"     TEXT NOT NULL,
    "mediaUrl"    VARCHAR(500),
    "thumbUrl"    VARCHAR(500),
    "duration"    INTEGER,
    "fileSize"    INTEGER,
    "status"      VARCHAR(20) DEFAULT 'SENT',
    "isRevoked"   BOOLEAN DEFAULT FALSE,
    "revokedAt"   TIMESTAMP,
    "isRead"      BOOLEAN DEFAULT FALSE,
    "readAt"      TIMESTAMP,
    "createdAt"   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "DYMessage_userId_companyId_idx" ON "DYMessage"("userId", "companyId");
CREATE INDEX IF NOT EXISTS "DYMessage_contactId_createdAt_idx" ON "DYMessage"("contactId", "createdAt");
CREATE INDEX IF NOT EXISTS "DYMessage_companyId_createdAt_idx" ON "DYMessage"("companyId", "createdAt");
CREATE INDEX IF NOT EXISTS "DYMessage_dyOpenId_idx" ON "DYMessage"("dyOpenId");

-- ============================================
-- 快手消息系统 (Kuaishou Messaging)
-- ============================================

-- 快手联系人表
CREATE TABLE IF NOT EXISTS "KSContact" (
    id              VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId"        VARCHAR(36) NOT NULL,
    "companyId"     VARCHAR(36) NOT NULL,
    "ksUserId"      VARCHAR(255) NOT NULL,
    "ksKwaiId"      VARCHAR(255) NOT NULL,
    "ksNickname"    VARCHAR(255) NOT NULL,
    "ksAvatar"      VARCHAR(500),
    "remark"        VARCHAR(255),
    "gender"        INTEGER,
    "phone"         VARCHAR(50),
    "status"        VARCHAR(20) DEFAULT 'NORMAL',
    "lastMessageAt" TIMESTAMP,
    "createdAt"     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "KSContact_userId_companyId_idx" ON "KSContact"("userId", "companyId");
CREATE INDEX IF NOT EXISTS "KSContact_ksUserId_idx" ON "KSContact"("ksUserId");
CREATE INDEX IF NOT EXISTS "KSContact_companyId_idx" ON "KSContact"("companyId");

-- 快手会话表
CREATE TABLE IF NOT EXISTS "KSConversation" (
    id                 VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId"           VARCHAR(36) NOT NULL,
    "companyId"        VARCHAR(36) NOT NULL,
    "contactId"        VARCHAR(36) UNIQUE NOT NULL,
    "ksUserId"         VARCHAR(255) NOT NULL,
    "ksKwaiId"         VARCHAR(255) NOT NULL,
    "ksNickname"       VARCHAR(255) NOT NULL,
    "ksAvatar"         VARCHAR(500),
    "remark"           VARCHAR(255),
    "lastMessageId"    VARCHAR(36),
    "lastMessageContent" TEXT,
    "lastMessageAt"    TIMESTAMP,
    "unreadCount"      INTEGER DEFAULT 0,
    "isTop"            BOOLEAN DEFAULT FALSE,
    "isDeleted"        BOOLEAN DEFAULT FALSE,
    "createdAt"        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"        TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "KSConversation_userId_companyId_idx" ON "KSConversation"("userId", "companyId");
CREATE INDEX IF NOT EXISTS "KSConversation_companyId_idx" ON "KSConversation"("companyId");
CREATE INDEX IF NOT EXISTS "KSConversation_lastMessageAt_idx" ON "KSConversation"("lastMessageAt");

-- 快手消息表
CREATE TABLE IF NOT EXISTS "KSMessage" (
    id            VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId"      VARCHAR(36) NOT NULL,
    "companyId"   VARCHAR(36) NOT NULL,
    "contactId"   VARCHAR(36) NOT NULL,
    "ksUserId"    VARCHAR(255) NOT NULL,
    "direction"   VARCHAR(20) NOT NULL,
    "messageType" VARCHAR(20) NOT NULL,
    "content"     TEXT NOT NULL,
    "mediaUrl"    VARCHAR(500),
    "thumbUrl"    VARCHAR(500),
    "duration"    INTEGER,
    "fileSize"    INTEGER,
    "status"      VARCHAR(20) DEFAULT 'SENT',
    "isRevoked"   BOOLEAN DEFAULT FALSE,
    "revokedAt"   TIMESTAMP,
    "isRead"      BOOLEAN DEFAULT FALSE,
    "readAt"      TIMESTAMP,
    "createdAt"   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "KSMessage_userId_companyId_idx" ON "KSMessage"("userId", "companyId");
CREATE INDEX IF NOT EXISTS "KSMessage_contactId_createdAt_idx" ON "KSMessage"("contactId", "createdAt");
CREATE INDEX IF NOT EXISTS "KSMessage_companyId_createdAt_idx" ON "KSMessage"("companyId", "createdAt");
CREATE INDEX IF NOT EXISTS "KSMessage_ksUserId_idx" ON "KSMessage"("ksUserId");

-- ============================================
-- 小红书消息系统 (Xiaohongshu Messaging)
-- ============================================

-- 小红书联系人表
CREATE TABLE IF NOT EXISTS "XHSContact" (
    id              VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId"        VARCHAR(36) NOT NULL,
    "companyId"     VARCHAR(36) NOT NULL,
    "xhsUserId"     VARCHAR(255) NOT NULL,
    "xhsRedId"      VARCHAR(255) NOT NULL,
    "xhsNickname"   VARCHAR(255) NOT NULL,
    "xhsAvatar"     VARCHAR(500),
    "remark"        VARCHAR(255),
    "gender"        INTEGER,
    "phone"         VARCHAR(50),
    "status"        VARCHAR(20) DEFAULT 'NORMAL',
    "lastMessageAt" TIMESTAMP,
    "createdAt"     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "XHSContact_userId_companyId_idx" ON "XHSContact"("userId", "companyId");
CREATE INDEX IF NOT EXISTS "XHSContact_xhsUserId_idx" ON "XHSContact"("xhsUserId");
CREATE INDEX IF NOT EXISTS "XHSContact_companyId_idx" ON "XHSContact"("companyId");

-- 小红书会话表
CREATE TABLE IF NOT EXISTS "XHSConversation" (
    id                 VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId"           VARCHAR(36) NOT NULL,
    "companyId"        VARCHAR(36) NOT NULL,
    "contactId"        VARCHAR(36) UNIQUE NOT NULL,
    "xhsUserId"        VARCHAR(255) NOT NULL,
    "xhsRedId"         VARCHAR(255) NOT NULL,
    "xhsNickname"      VARCHAR(255) NOT NULL,
    "xhsAvatar"        VARCHAR(500),
    "remark"           VARCHAR(255),
    "lastMessageId"    VARCHAR(36),
    "lastMessageContent" TEXT,
    "lastMessageAt"    TIMESTAMP,
    "unreadCount"      INTEGER DEFAULT 0,
    "isTop"            BOOLEAN DEFAULT FALSE,
    "isDeleted"        BOOLEAN DEFAULT FALSE,
    "createdAt"        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"        TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "XHSConversation_userId_companyId_idx" ON "XHSConversation"("userId", "companyId");
CREATE INDEX IF NOT EXISTS "XHSConversation_companyId_idx" ON "XHSConversation"("companyId");
CREATE INDEX IF NOT EXISTS "XHSConversation_lastMessageAt_idx" ON "XHSConversation"("lastMessageAt");

-- 小红书消息表
CREATE TABLE IF NOT EXISTS "XHSMessage" (
    id            VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId"      VARCHAR(36) NOT NULL,
    "companyId"   VARCHAR(36) NOT NULL,
    "contactId"   VARCHAR(36) NOT NULL,
    "xhsUserId"   VARCHAR(255) NOT NULL,
    "direction"   VARCHAR(20) NOT NULL,
    "messageType" VARCHAR(20) NOT NULL,
    "content"     TEXT NOT NULL,
    "mediaUrl"    VARCHAR(500),
    "thumbUrl"    VARCHAR(500),
    "duration"    INTEGER,
    "fileSize"    INTEGER,
    "status"      VARCHAR(20) DEFAULT 'SENT',
    "isRevoked"   BOOLEAN DEFAULT FALSE,
    "revokedAt"   TIMESTAMP,
    "isRead"      BOOLEAN DEFAULT FALSE,
    "readAt"      TIMESTAMP,
    "createdAt"   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "XHSMessage_userId_companyId_idx" ON "XHSMessage"("userId", "companyId");
CREATE INDEX IF NOT EXISTS "XHSMessage_contactId_createdAt_idx" ON "XHSMessage"("contactId", "createdAt");
CREATE INDEX IF NOT EXISTS "XHSMessage_companyId_createdAt_idx" ON "XHSMessage"("companyId", "createdAt");
CREATE INDEX IF NOT EXISTS "XHSMessage_xhsUserId_idx" ON "XHSMessage"("xhsUserId");

-- ============================================
-- 外键约束 (逻辑关联，不强制外键)
-- ============================================
-- 注意：这里不使用物理外键约束，因为 userId 和 companyId 是跨数据库的逻辑关联
-- 应用层负责数据一致性

-- ============================================
-- 数据初始化完成
-- ============================================