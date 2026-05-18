-- 批量触达示例数据 (PostgreSQL)
-- 版本: v2 - 根据新表结构更新
-- 执行时间: 2026-05-08

-- ============================================
-- 1. 批量消息模板表 - 示例数据
-- ============================================
INSERT INTO "BatchMessageTemplate" ("id", "name", "content", "category", "usageCount", "effectScore", "description", "platform", "userId", "companyId")
VALUES
    ('tpl_001', '初次问候', '您好！我是看到您在评论中对我们的产品感兴趣，特来打扰。想了解一下您有哪些需求呢？', '开场白', 0, 28.5, '用于首次接触客户的开场白模板', 'ALL', '1927f235-a2f1-4003-b54f-64c151ab9dae', 'ea6b244d-bf67-43b0-84d8-062cb6df2ade'),
    ('tpl_002', '产品推荐', '根据您的需求，我推荐您了解我们的明星产品XXX，它特别适合您这样的情况...', '产品介绍', 0, 35.2, '根据客户需求推荐产品', 'ALL', '1927f235-a2f1-4003-b54f-64c151ab9dae', 'ea6b244d-bf67-43b0-84d8-062cb6df2ade'),
    ('tpl_003', '限时优惠', '告诉您一个好消息！现在联系我们，可以享受限时8折优惠，名额有限哦～', '促单', 0, 42.8, '限时促销优惠模板', 'ALL', '1927f235-a2f1-4003-b54f-64c151ab9dae', 'ea6b244d-bf67-43b0-84d8-062cb6df2ade'),
    ('tpl_004', '跟进咨询', '您好，之前给您发的资料看了吗？有什么疑问随时问我哦～', '跟进', 0, 18.3, '用于跟进已有客户的模板', 'ALL', '1927f235-a2f1-4003-b54f-64c151ab9dae', 'ea6b244d-bf67-43b0-84d8-062cb6df2ade'),
    ('tpl_005', '加微引流', '感谢您的关注！点击链接添加我的微信，获取更多专属服务：xxx', '引流', 0, 52.1, '引导客户添加微信的模板', 'ALL', '1927f235-a2f1-4003-b54f-64c151ab9dae', 'ea6b244d-bf67-43b0-84d8-062cb6df2ade'),
    ('tpl_006', '节日祝福', '【节日祝福】尊敬的客户，祝您节日快乐！感谢一直以来的支持与信任～', '节日', 0, 15.8, '节日问候模板', 'ALL', '1927f235-a2f1-4003-b54f-64c151ab9dae', 'ea6b244d-bf67-43b0-84d8-062cb6df2ade')
ON CONFLICT (id) DO UPDATE SET
    "name" = EXCLUDED."name",
    "content" = EXCLUDED."content",
    "category" = EXCLUDED."category",
    "description" = EXCLUDED."description",
    "platform" = EXCLUDED."platform",
    "userId" = EXCLUDED."userId";

-- ============================================
-- 2. 发送策略表 - 示例数据
-- ============================================
INSERT INTO "BatchSendStrategy" ("id", "name", "description", "type", "config", "platform", "priority", "status", "startDate", "endDate", "totalLimit", "dailyLimit", "userId", "companyId")
VALUES
    ('str_001', '工作日策略', '工作日白天按固定间隔发送，避免打扰客户休息时间', 'INTERVAL', '{"interval": 30, "startTime": "09:00", "endTime": "18:00", "maxPerDay": 100, "excludeWeekend": true}', 'ALL', 100, 'ACTIVE', NULL, NULL, 0, 100, '1927f235-a2f1-4003-b54f-64c151ab9dae', 'ea6b244d-bf67-43b0-84d8-062cb6df2ade'),
    ('str_002', '周末策略', '周末灵活时段发送，客户可能有更多时间回复', 'INTERVAL', '{"interval": 45, "startTime": "10:00", "endTime": "20:00", "maxPerDay": 50, "excludeWeekday": true}', 'ALL', 80, 'ACTIVE', NULL, NULL, 0, 50, '1927f235-a2f1-4003-b54f-64c151ab9dae', 'ea6b244d-bf67-43b0-84d8-062cb6df2ade'),
    ('str_003', '即时发送策略', '高优先级客户立即发送，不受时间限制', 'IMMEDIATE', '{"maxPerDay": 200}', 'ALL', 200, 'ACTIVE', NULL, NULL, 0, 200, '1927f235-a2f1-4003-b54f-64c151ab9dae', 'ea6b244d-bf67-43b0-84d8-062cb6df2ade'),
    ('str_004', '促销活动策略', '配合营销活动的时间段集中发送', 'SCHEDULED', '{"startTime": "09:00", "endTime": "21:00", "maxPerDay": 500}', 'ALL', 150, 'PAUSED', '2026-05-01', '2026-05-31', 5000, 500, '1927f235-a2f1-4003-b54f-64c151ab9dae', 'ea6b244d-bf67-43b0-84d8-062cb6df2ade')
ON CONFLICT (id) DO UPDATE SET
    "name" = EXCLUDED."name",
    "description" = EXCLUDED."description",
    "type" = EXCLUDED."type",
    "config" = EXCLUDED."config",
    "platform" = EXCLUDED."platform",
    "priority" = EXCLUDED."priority",
    "status" = EXCLUDED."status",
    "startDate" = EXCLUDED."startDate",
    "endDate" = EXCLUDED."endDate",
    "totalLimit" = EXCLUDED."totalLimit",
    "dailyLimit" = EXCLUDED."dailyLimit",
    "userId" = EXCLUDED."userId";

-- ============================================
-- 3. 发送记录表示例数据（可选，用于测试）
-- ============================================
-- 插入几条示例发送记录，方便测试发送记录查询功能
-- 注意：实际使用时 leadId 和 templateId 需要替换为真实存在的 ID
/*
INSERT INTO "BatchSendRecord" ("id", "leadId", "templateId", "userId", "platform", "status", "sendTime", "deliverTime", "responseTime", "readStatus", "companyId")
VALUES
    ('rec_001', 'lead_001', 'tpl_001', 'user_001', '抖音', 'REPLIED', NOW() - INTERVAL '2 hours', NOW() - INTERVAL '1 hour 55 minutes', NOW() - INTERVAL '1 hour', true, 'default_company'),
    ('rec_002', 'lead_002', 'tpl_002', 'user_001', '快手', 'DELIVERED', NOW() - INTERVAL '3 hours', NOW() - INTERVAL '2 hours 50 minutes', NULL, true, 'default_company'),
    ('rec_003', 'lead_003', 'tpl_003', 'user_001', '小红书', 'SENT', NOW() - INTERVAL '30 minutes', NULL, NULL, false, 'default_company'),
    ('rec_004', 'lead_004', 'tpl_001', 'user_001', '微博', 'FAILED', NOW() - INTERVAL '1 hour', NULL, NULL, false, 'default_company')
ON CONFLICT (id) DO NOTHING;
*/

-- ============================================
-- 4. 添加意向度标签到 CustomerTag 表（预置数据）
-- ============================================
INSERT INTO "CustomerTag" (id, name, color, type, "companyId")
VALUES
    ('tag_high_intent', '高意向', '#10B981', 'intention', '50e37cc8-d6ff-4d2d-b8ca-240cc097069a'),
    ('tag_medium_intent', '中意向', '#3B82F6', 'intention', '50e37cc8-d6ff-4d2d-b8ca-240cc097069a'),
    ('tag_low_intent', '低意向', '#F59E0B', 'intention', '50e37cc8-d6ff-4d2d-b8ca-240cc097069a'),
    ('tag_active_user', '活跃用户', '#10B981', 'behavior', '50e37cc8-d6ff-4d2d-b8ca-240cc097069a'),
    ('tag_silent_user', '沉默用户', '#6B7280', 'behavior', '50e37cc8-d6ff-4d2d-b8ca-240cc097069a'),
    ('tag_high_interact', '高互动', '#3B82F6', 'behavior', '50e37cc8-d6ff-4d2d-b8ca-240cc097069a')
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    color = EXCLUDED.color,
    type = EXCLUDED.type;

-- ============================================
-- 数据初始化完成
-- ============================================
DO $$
BEGIN
    RAISE NOTICE '批量触达示例数据导入完成';
END $$;