'use client'

import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  TrendingUp, Film, Share2, Users, MessageCircle, BookOpen,
  ChevronDown, ChevronRight, LogOut, Settings, Bell, Search, Menu,
  X, Home, Zap, Clock, CheckCircle, Eye, ThumbsUp,
  Upload, Scissors, User, Play, FileText, Layers, Link2,
  MapPin, PieChart as PieChartIcon, UserPlus, Tag, Send, MessageSquare, UserCheck,
  ShoppingCart, Brain, Cpu, Workflow, UserCog, ListTodo, Plus,
  Image, Copy, FolderOpen, Clock3, Target, TrendingDown,
  Building2, Map, RefreshCw, Music, Radio, PlaySquare, Bookmark,
  Flame, FileBarChart, Sparkles, Edit3, BarChart3, Star,
  Calendar, MoreHorizontal, TrendingUp as TrendingUpIcon,
  Wallet, MousePointerClick, Download, Package, AlertTriangle,
  Flag, MoreVertical, Globe, Database
} from 'lucide-react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend
} from 'recharts'

// Promoter Components
import AccountBindingContent from '@/components/dashboard/promoter/AccountBinding'
import SmartPublishContent from '@/components/dashboard/promoter/SmartPublish'
import ScheduledTasksContent from '@/components/dashboard/promoter/ScheduledTasks'
import POIContent from '@/components/dashboard/promoter/POIManagement'
import AnalyticsContent from '@/components/dashboard/promoter/Analytics'
import BusinessModule from '@/components/dashboard/business/BusinessModule'
import B2BLeads from '@/components/dashboard/business/B2BLeads'
import CustomerAssetCenter from '@/components/dashboard/business/CustomerAssetCenter'
import BatchReachModule from '@/components/dashboard/business/BatchReachModule'
import DMAggregation from '@/components/dashboard/sales/DMAggregation'
import SalesCenterModule from '@/components/dashboard/sales/SalesCenterModule'
import WechatAssistant from '@/components/dashboard/sales/WechatAssistant'
import OrderManagement from '@/components/dashboard/sales/OrderManagement'
import { KnowledgeBaseManagement, IntelligentQA } from '@/components/dashboard/knowledge/KnowledgeAdvisorModule'

// Multimedia Components
import SmartClipContent from '@/components/dashboard/multimedia/SmartClip'
import MaterialsManagement from '@/components/dashboard/multimedia/MaterialsManagement'
import ImageGenerationContent from '@/components/dashboard/multimedia/ImageGeneration'
import DigitalHumanCloneContent from '@/components/dashboard/multimedia/DigitalHumanClone'
import VideoGenerationContent from '@/components/dashboard/multimedia/VideoGeneration'
import CopyRewriteContent from '@/components/dashboard/multimedia/CopyRewrite'
import TaskSynthesisContent from '@/components/dashboard/multimedia/TaskSynthesis'

// Competitor Analysis Mock Data
const competitorData = [
  { id: 1, name: '美妆达人小雅', avatar: '👩‍🦰', platform: '抖音', followers: '328.5万', weeklyContent: 12, avgViews: '45.2万', engagementRate: '5.8%', trend: 'up', trendValue: '+12%', lastUpdate: '2小时前' },
  { id: 2, name: '时尚潮生活', avatar: '👗', platform: '小红书', followers: '156.8万', weeklyContent: 18, avgViews: '8.6万', engagementRate: '7.2%', trend: 'up', trendValue: '+8%', lastUpdate: '30分钟前' },
  { id: 3, name: '护肤笔记官方', avatar: '💄', platform: '抖音', followers: '89.3万', weeklyContent: 8, avgViews: '12.5万', engagementRate: '4.3%', trend: 'down', trendValue: '-3%', lastUpdate: '1小时前' },
  { id: 4, name: '成分党测评', avatar: '🔬', platform: 'B站', followers: '45.6万', weeklyContent: 5, avgViews: '3.2万', engagementRate: '9.1%', trend: 'up', trendValue: '+15%', lastUpdate: '3小时前' }
]

const contentTypeData = [
  { type: '产品测评', competitor: 35, industry: 28 },
  { type: '教程分享', competitor: 25, industry: 32 },
  { type: '好物推荐', competitor: 20, industry: 18 },
  { type: '日常Vlog', competitor: 12, industry: 15 },
  { type: '直播带货', competitor: 8, industry: 7 }
]

const engagementTrend = [
  { week: '第1周', competitor: 4.2, industry: 3.8 },
  { week: '第2周', competitor: 4.5, industry: 3.9 },
  { week: '第3周', competitor: 4.8, industry: 4.1 },
  { week: '第4周', competitor: 5.2, industry: 4.0 },
  { week: '第5周', competitor: 5.5, industry: 4.2 },
  { week: '第6周', competitor: 5.8, industry: 4.3 }
]

const contentFrequency = [
  { day: '周一', posts: 2.5 }, { day: '周二', posts: 3.2 }, { day: '周三', posts: 2.8 },
  { day: '周四', posts: 3.5 }, { day: '周五', posts: 4.2 }, { day: '周六', posts: 5.1 }, { day: '周日', posts: 4.8 }
]

const topicDistribution = [
  { name: '产品功效', value: 40, color: '#FF6B00' },
  { name: '成分分析', value: 25, color: '#FF8C00' },
  { name: '使用技巧', value: 20, color: '#FFB347' },
  { name: '品牌故事', value: 10, color: '#FFD700' },
  { name: '其他', value: 5, color: '#FFE4B5' }
]

const performanceRadar = [
  { metric: '内容质量', competitor: 85, industry: 78 },
  { metric: '更新频率', competitor: 72, industry: 88 },
  { metric: '互动率', competitor: 68, industry: 65 },
  { metric: '粉丝增长', competitor: 90, industry: 75 },
  { metric: '爆款率', competitor: 65, industry: 70 },
  { metric: '种草能力', competitor: 88, industry: 82 }
]

const diffSuggestions = [
  { type: 'opportunity', icon: Sparkles, title: '内容差异化机会', desc: '竞品在"成分分析"领域布局较少，建议强化专业成分党人设，填补市场空白', priority: 'high' },
  { type: 'warning', icon: AlertTriangle, title: '发布频率预警', desc: '主要竞品周五-周日发布频率最高(均值4.7条)，建议错峰发布或加大周末投入', priority: 'medium' },
  { type: 'success', icon: CheckCircle, title: '差异化优势', desc: '您的粉丝增长率高于行业均值20%，内容种草能力强，建议保持现有风格并扩大优势', priority: 'high' },
  { type: 'info', icon: TrendingUp, title: '爆款潜力赛道', desc: '"产品测评"类型在行业中占比最高(32%)，竞争激烈但市场最大，可考虑细分切入', priority: 'low' }
]

const COLORS = ['#FF6B00', '#FF8C00', '#FFB347', '#FFD700', '#FFE4B5']

// Module Data - includes workbench as first item
const modulesData: Record<string, any> = {
  workbench: {
    title: '工作台',
    icon: BarChart3,
    color: '#667eea',
    lightColor: '#EEF2FF',
    isWorkbench: true,
    items: []
  },
  content: {
    title: '内容策划官',
    icon: TrendingUp,
    color: '#FF6B00',
    lightColor: '#FFF7ED',
    items: [
      { id: 'topics', title: '选题规划', icon: Target },
      { id: 'strategy', title: '营销策略', icon: Zap },
      { id: 'scripts', title: '脚本生成', icon: FileText },
      // { id: 'copy-library', title: '文案库', icon: Copy },
      { id: 'competitor', title: '竞品分析', icon: TrendingDown }
    ]
  },
  media: {
    title: '多媒体制作人',
    icon: Film,
    color: '#8B5CF6',
    lightColor: '#F5F3FF',
    items: [
      { id: 'materials', title: '素材管理', icon: FolderOpen },
      { id: 'smart-edit', title: '智能剪辑', icon: Scissors },
      { id: 'digital-human', title: '数字人克隆', icon: User },
      { id: 'image-gen', title: '图片生成', icon: Image },
      { id: 'sora', title: '文生视频', icon: Play },
      { id: 'ai-copywrite', title: '文案仿写', icon: Edit3 },
      // { id: 'tasks', title: '合成任务', icon: Clock3 }
    ]
  },
  promoter: {
    title: '推广专员',
    icon: Share2,
    color: '#3B82F6',
    lightColor: '#EFF6FF',
    items: [
      { id: 'account-binding', title: '账号绑定', icon: Link2 },
      { id: 'publish', title: '智能发布', icon: Upload },
      { id: 'scheduled-tasks', title: '定时任务', icon: Clock },
      { id: 'poi', title: 'POI管理', icon: MapPin },
      { id: 'analytics', title: '投放分析', icon: PieChartIcon }
    ]
  },
  business: {
    title: '市场情报官',
    icon: Users,
    color: '#10B981',
    lightColor: '#ECFDF5',
    items: [
      { id: 'social-leads', title: '公域流量获客', icon: Globe },
      { id: 'b2b-leads', title: 'B2B精准获客', icon: Building2 },
      { id: 'customer-assets', title: '客户资产中心', icon: Database },
      { id: 'batch-reach', title: '批量触达', icon: Send }
    ]
  },
  sales: {
    title: '销售中心',
    icon: MessageCircle,
    color: '#F59E0B',
    lightColor: '#FFFBEB',
    items: [
      { id: 'dm-aggregation', title: '私信聚合', icon: MessageCircle },
      { id: 'wechat-assistant', title: '微助手', icon: UserCheck },
      // { id: 'personal-wechat', title: 'AI个微', icon: User },
      // { id: 'enterprise-wechat', title: 'AI企微', icon: UserCheck },
      // { id: 'sales-scripts', title: '销售话术', icon: FileText },
      { id: 'funnel', title: '销售漏斗', icon: Layers },
      { id: 'promotion', title: '订单管理', icon: ShoppingCart },
      { id: 'ai-config', title: 'AI配置', icon: Brain }
    ]
  },
  knowledge: {
    title: '知识顾问',
    icon: BookOpen,
    color: '#06B6D4',
    lightColor: '#ECFEFF',
    items: [
      { id: 'knowledge-base', title: '知识库管理', icon: BookOpen },
      { id: 'products', title: '智能问答', icon: Cpu }
    ]
  },
// infrastructure: {
//   title: '基础设施',
//   icon: Settings,
//   color: '#6B7280',
//   lightColor: '#F9FAFB',
//   items: [
//     { id: 'workflow', title: '工作流自动化', icon: Workflow },
//     { id: 'account-assign', title: '账号分配', icon: UserCog },
//     { id: 'task-center', title: '任务中心', icon: ListTodo }
//   ]
// }
}

type ModuleId = keyof typeof modulesData

// Sample data for dashboard content
const dashboardStats = [
  { label: '曝光总量', value: '12.8M', change: '+12.5%', icon: Eye },
  { label: '获客数量', value: '3,456', change: '+8.2%', icon: UserPlus },
  { label: '内容产出', value: '892', change: '+23.1%', icon: Film },
  { label: '转化金额', value: '¥568K', change: '+15.3%', icon: CheckCircle }
]

// Hot Trends Data
const hotTrendsData = {
  stats: [
    { label: '监测热点', value: '1,286', change: '+128', icon: Flame },
    { label: '预测爆点', value: '89', change: '+23', icon: Sparkles },
    { label: '收藏灵感', value: '342', change: '+56', icon: Bookmark },
    { label: '生成报告', value: '28', change: '+5', icon: FileBarChart }
  ],
  platforms: [
    { id: 'douyin', name: '抖音', icon: Music, color: '#FE2C55' },
    { id: 'weibo', name: '微博', icon: Radio, color: '#FF6B00' },
    { id: 'xiaohongshu', name: '小红书', icon: BookOpen, color: '#FF2442' },
    { id: 'bilibili', name: 'B站', icon: PlaySquare, color: '#FB7299' }
  ],
  categories: ['全部', '娱乐', '科技', '美食', '旅游', '教育', '美妆', '健身', '数码', '汽车'],
  trends: [
    { id: 1, rank: 1, title: '2026春季限定色号大公开', platform: '抖音', heat: 9852, trend: '+15.2%', category: '美妆', isNew: true, isHot: true },
    { id: 2, rank: 2, title: 'AI人工智能取代哪些职业', platform: '微博', heat: 8745, trend: '+8.7%', category: '科技', isNew: false, isHot: true },
    { id: 3, rank: 3, title: '小学生轻松破解奥数难题', platform: '抖音', heat: 8234, trend: '+22.1%', category: '教育', isNew: true, isHot: false },
    { id: 4, rank: 4, title: '特斯拉新款Model Q曝光', platform: '微博', heat: 7891, trend: '+5.3%', category: '汽车', isNew: false, isHot: true },
    { id: 5, rank: 5, title: '淄博烧烤正确打开方式', platform: '小红书', heat: 7562, trend: '-2.1%', category: '美食', isNew: false, isHot: false },
    { id: 6, rank: 6, title: '健身30天身材变化记录', platform: 'B站', heat: 7234, trend: '+18.5%', category: '健身', isNew: true, isHot: false },
    { id: 7, rank: 7, title: '华为Mate80配置全解读', platform: '微博', heat: 6987, trend: '+11.2%', category: '数码', isNew: false, isHot: true },
    { id: 8, rank: 8, title: '日本京都赏樱超全攻略', platform: '小红书', heat: 6543, trend: '+6.8%', category: '旅游', isNew: false, isHot: false }
  ],
  trendChart: [
    { date: '03-23', douyin: 4200, weibo: 3800, xiaohongshu: 2900, bilibili: 2100 },
    { date: '03-24', douyin: 4500, weibo: 3600, xiaohongshu: 3100, bilibili: 2300 },
    { date: '03-25', douyin: 4800, weibo: 4000, xiaohongshu: 3400, bilibili: 2500 },
    { date: '03-26', douyin: 5100, weibo: 4200, xiaohongshu: 3600, bilibili: 2800 },
    { date: '03-27', douyin: 5400, weibo: 3900, xiaohongshu: 3800, bilibili: 2600 },
    { date: '03-28', douyin: 5800, weibo: 4500, xiaohongshu: 4100, bilibili: 3000 },
    { date: '03-29', douyin: 6200, weibo: 4800, xiaohongshu: 4400, bilibili: 3200 }
  ],
  predictedTrends: [
    { title: '618电商节预热选品', confidence: 92, category: '电商', daysLeft: 45 },
    { title: '毕业季旅行目的地', confidence: 87, category: '旅游', daysLeft: 90 },
    { title: '暑期档电影推荐', confidence: 85, category: '娱乐', daysLeft: 60 }
  ]
}

const scriptStyles = [
  { id: 'humor', name: '幽默风趣', icon: '😊', desc: '轻松诙谐,适合娱乐内容' },
  { id: 'professional', name: '专业正式', icon: '💼', desc: '严谨专业,适合知识科普' },
  { id: 'warm', name: '温情走心', icon: '❤️', desc: '情感真挚,适合品牌故事' },
  { id: 'energetic', name: '活力动感', icon: '⚡', desc: '节奏明快,适合种草推荐' },
  { id: 'story', name: '故事叙事', icon: '📖', desc: '情节跌宕,适合剧情内容' },
  { id: 'qa', name: '问答互动', icon: '❓', desc: '互动性强,适合答疑解惑' }
]

const scriptTemplates = [
  { id: 1, name: '种草推荐', category: '电商', usage: 456, desc: '好物推荐、产品种草脚本模板' },
  { id: 2, name: '知识科普', category: '教育', usage: 389, desc: '知识讲解、技巧分享脚本模板' },
  { id: 3, name: '剧情短片', category: '娱乐', usage: 267, desc: '短剧创作、情景演绎脚本模板' },
  { id: 4, name: '开箱测评', category: '数码', usage: 234, desc: '产品开箱、性能测评脚本模板' },
  { id: 5, name: '美食探店', category: '生活', usage: 198, desc: '餐厅探店、美食分享脚本模板' },
  { id: 6, name: '品牌故事', category: '企业', usage: 156, desc: '品牌宣传、企业介绍脚本模板' }
]

const scriptStats = [
  { label: '脚本总数', value: '1,567', change: '+89', icon: FileText },
  { label: 'AI续写', value: '892', change: '+123', icon: Sparkles },
  { label: '风格优化', value: '456', change: '+67', icon: Edit3 },
  { label: '分镜标注', value: '234', change: '+45', icon: Layers }
]

const generatedScripts = [
  { id: 1, title: '春季美妆新品种草脚本', style: '活力动感', length: '90秒', words: 180, status: '已完成', createdAt: '2026-03-30 14:30', heat: 8562 },
  { id: 2, title: 'AI工具科普视频脚本', style: '专业正式', length: '120秒', words: 240, status: '生成中', createdAt: '2026-03-30 14:15', heat: 0 },
  { id: 3, title: '周末探店vlog脚本', style: '温情走心', length: '60秒', words: 120, status: '已完成', createdAt: '2026-03-30 13:45', heat: 6234 },
  { id: 4, title: '数码产品测评脚本', style: '问答互动', length: '150秒', words: 300, status: '已完成', createdAt: '2026-03-30 12:20', heat: 7891 },
  { id: 5, title: '品牌故事宣传脚本', style: '故事叙事', length: '180秒', words: 360, status: '待优化', createdAt: '2026-03-30 11:10', heat: 0 }
]

const sampleScript = `【开场 - 5秒】
画面：清晨阳光洒进房间
文案：每天早上，你是否也困到怀疑人生？
配音：嘿，朋友们！早上好呀～

【痛点引入 - 10秒】
画面：主人公疯狂打哈欠
文案：闹钟响了三次，还是起不来...
配音：相信很多人和我一样，每天早上都在和床进行"生死搏斗"

【产品引入 - 15秒】
画面：产品展示
文案：但自从用了这款AI助手，一切都不一样了！
配音：今天给大家分享一款我最近发现的神器——数智汇客

【功能展示 - 30秒】
画面：功能演示
文案：智能叫醒、自动整理日程、还能帮你写文案！
配音：它可以自动帮我安排每天的工作，重要事项一个不落

【效果展示 - 15秒】
画面：对比效果
文案：工作效率提升300%，每天多出2小时！
配音：用了两周后，我的效率直接翻倍，终于有时间做自己喜欢的事了

【结尾引导 - 15秒】
画面：产品+二维码
文案：点击下方链接，免费体验数智汇客
配音：感兴趣的朋友赶紧试试吧，记得在评论区告诉我你的使用感受哦～`

const sampleStoryboard = [
  { scene: 1, time: '0:00-0:05', shot: '全景', content: '清晨阳光洒进温馨卧室，主人公缓缓睁开眼睛', camera: '推拉镜头', bgm: '轻柔钢琴' },
  { scene: 2, time: '0:05-0:15', shot: '特写', content: '主人公打哈欠、揉眼睛，闹钟响第三次', camera: '特写', bgm: '诙谐音效' },
  { scene: 3, time: '0:15-0:30', shot: '中景', content: '主人公拿起手机，画面展示AI助手界面', camera: '中景', bgm: '节奏感音乐' },
  { scene: 4, time: '0:30-1:00', shot: '分屏', content: '功能演示：自动日程、文档生成、数据分析', camera: '动态切换', bgm: '科技感' },
  { scene: 5, time: '1:00-1:15', shot: '对比', content: '使用前后对比：效率提升、时间充裕', camera: '缩放', bgm: '励志音乐' },
  { scene: 6, time: '1:15-1:30', shot: '特写', content: '产品+二维码，主人公微笑推荐', camera: '特写', bgm: '温暖收尾' }
]

const scriptTrendData = [
  { date: '03-24', generated: 45, optimized: 28, total: 73 },
  { date: '03-25', generated: 52, optimized: 35, total: 87 },
  { date: '03-26', generated: 38, optimized: 22, total: 60 },
  { date: '03-27', generated: 61, optimized: 42, total: 103 },
  { date: '03-28', generated: 55, optimized: 38, total: 93 },
  { date: '03-29', generated: 68, optimized: 45, total: 113 },
  { date: '03-30', generated: 72, optimized: 48, total: 120 }
]

const timeRanges = ['今日', '本周', '本月', '本季度']

// Role-specific stats for each module
const roleStats = {
  workbench: [
    { label: '曝光总量', value: '12.8M', change: '+12.5%', icon: Eye },
    { label: '获客数量', value: '3,456', change: '+8.2%', icon: UserPlus },
    { label: '内容产出', value: '892', change: '+23.1%', icon: Film },
    { label: '转化金额', value: '¥568K', change: '+15.3%', icon: CheckCircle }
  ],
  content: [
    { label: '监测热点', value: '1,286', change: '+128', icon: Flame },
    { label: '选题规划', value: '89', change: '+23', icon: Target },
    { label: '收藏灵感', value: '342', change: '+56', icon: Bookmark },
    { label: '生成报告', value: '28', change: '+5', icon: FileBarChart }
  ],
  media: [
    { label: '素材总数', value: '5,678', change: '+234', icon: FolderOpen },
    { label: '剪辑任务', value: '1,234', change: '+89', icon: Scissors },
    { label: '数字人', value: '12', change: '+3', icon: User },
    { label: '视频产出', value: '456', change: '+67', icon: Play }
  ],
  promoter: [
    { label: '绑定账号', value: '28', change: '+5', icon: Link2 },
    { label: '发布数量', value: '892', change: '+123', icon: Upload },
    { label: '定时任务', value: '156', change: '+23', icon: Clock },
    { label: 'POI挂载', value: '45', change: '+12', icon: MapPin }
  ],
  business: [
    { label: '意向客户', value: '3,456', change: '+567', icon: Users },
    { label: 'B2B线索', value: '1,234', change: '+234', icon: Building2 },
    { label: '地图商家', value: '5,678', change: '+890', icon: Map },
    { label: '触达次数', value: '12.8K', change: '+2.1K', icon: Send }
  ],
  sales: [
    { label: '待回复', value: '89', change: '+12', icon: MessageCircle },
    { label: '会话数', value: '456', change: '+67', icon: MessageSquare },
    { label: '成交单数', value: '123', change: '+23', icon: CheckCircle },
    { label: '转化率', value: '23.5%', change: '+2.1%', icon: TrendingUp }
  ],
  knowledge: [
    { label: '知识条目', value: '1,567', change: '+89', icon: BookOpen },
    { label: '产品数量', value: '234', change: '+12', icon: Cpu },
    { label: '本周查询', value: '5.6K', change: '+890', icon: Brain },
    { label: '满意度', value: '96.8%', change: '+1.2%', icon: Star }
  ],
  infrastructure: [
    { label: '运行任务', value: '89', change: '+12', icon: Workflow },
    { label: '团队成员', value: '12', change: '+2', icon: UserCog },
    { label: '待办任务', value: '45', change: '+8', icon: ListTodo },
    { label: '完成率', value: '94.5%', change: '+3.2%', icon: CheckCircle }
  ]
}

// Role overview cards for workbench
const roleOverviewCards = [
  { id: 'content', title: '内容策划官', icon: TrendingUp, color: '#FF6B00', stats: ['选题规划', '营销策略', '脚本生成', '文案库'], count: '12个任务', progress: 78 },
  { id: 'media', title: '多媒体制作人', icon: Film, color: '#8B5CF6', stats: ['素材管理', '智能剪辑', '数字人克隆', '文生视频'], count: '8个任务', progress: 65 },
  { id: 'promoter', title: '推广专员', icon: Share2, color: '#3B82F6', stats: ['账号绑定', '智能发布', '定时任务', 'POI管理'], count: '5个任务', progress: 82 },
  { id: 'business', title: '市场情报官', icon: Users, color: '#10B981', stats: ['公域流量获客', 'B2B精准获客', '客户资产中心', '批量触达'], count: '23个任务', progress: 71 },
  { id: 'sales', title: '销售中心', icon: MessageCircle, color: '#F59E0B', stats: ['私信聚合', '销售话术', '销售漏斗', '订单管理'], count: '15个任务', progress: 88 },
  { id: 'knowledge', title: '知识顾问', icon: BookOpen, color: '#06B6D4', stats: ['知识库', '智能问答', 'AI配置'], count: '3个任务', progress: 95 }
]

// Chart Components
function TopicTrendChart({ data }: { data: any[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#9ca3af' }} />
        <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} />
        <Tooltip
          contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
          itemStyle={{ fontSize: 12 }}
        />
        <Line type="monotone" dataKey="douyin" stroke="#FE2C55" strokeWidth={2} dot={{ r: 3, fill: '#FE2C55' }} />
        <Line type="monotone" dataKey="weibo" stroke="#FF6B00" strokeWidth={2} dot={{ r: 3, fill: '#FF6B00' }} />
        <Line type="monotone" dataKey="xiaohongshu" stroke="#FF2442" strokeWidth={2} dot={{ r: 3, fill: '#FF2442' }} />
      </LineChart>
    </ResponsiveContainer>
  )
}

function PerformanceChart() {
  const data = [
    { name: '周一', views: 2400, engagement: 180 },
    { name: '周二', views: 3200, engagement: 240 },
    { name: '周三', views: 2800, engagement: 210 },
    { name: '周四', views: 3600, engagement: 290 },
    { name: '周五', views: 4200, engagement: 340 },
    { name: '周六', views: 5100, engagement: 420 },
    { name: '周日', views: 4800, engagement: 390 }
  ]
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#9ca3af' }} />
        <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} />
        <Tooltip
          contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
          itemStyle={{ fontSize: 12 }}
        />
        <Bar dataKey="views" fill="#10B981" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}

function PublishCalendar() {
  // 2026年3月的日历
  // March 1, 2026 is Sunday
  const today = 30
  const daysInMonth = 31
  const firstDayOfMonth = 0 // Sunday (0 = Sunday in our array)
  const days = ['日', '一', '二', '三', '四', '五', '六']

  // Calculate the calendar grid
  // We need 6 weeks to ensure we always show the full month
  const calendarDays: { date: number | null; isCurrentMonth: boolean }[] = []

  // Add empty cells for days before the first of the month
  for (let i = 0; i < firstDayOfMonth; i++) {
    calendarDays.push({ date: null, isCurrentMonth: false })
  }

  // Add days of the month
  for (let date = 1; date <= daysInMonth; date++) {
    calendarDays.push({ date, isCurrentMonth: true })
  }

  // Fill remaining cells to complete the grid (6 weeks = 42 cells)
  while (calendarDays.length < 42) {
    calendarDays.push({ date: null, isCurrentMonth: false })
  }

  // Split into weeks
  const weeks = []
  for (let i = 0; i < calendarDays.length; i += 7) {
    weeks.push(calendarDays.slice(i, i + 7))
  }

  const hasTask = (date: number) => [26, 28, 30, 31].includes(date)

  return (
    <div className="bg-gray-50 rounded-xl p-2">
      {/* Week day headers */}
      <div className="grid grid-cols-7 gap-0.5 mb-1">
        {days.map((day) => (
          <div key={day} className="text-center text-[10px] font-medium text-gray-400">{day}</div>
        ))}
      </div>
      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-0.5">
        {weeks.flat().map((dayInfo, idx) => {
          const { date, isCurrentMonth } = dayInfo
          const isToday = date === today
          const isFuture = isCurrentMonth && date! > today

          return (
            <div
              key={idx}
              className={`aspect-square rounded flex flex-col items-center justify-center text-[11px] transition-colors ${
                isToday
                  ? 'bg-purple-500 text-white font-semibold shadow-sm'
                  : !isCurrentMonth
                  ? 'text-gray-200'
                  : isFuture
                  ? 'text-gray-300'
                  : 'text-gray-600 hover:bg-purple-100'
              }`}
            >
              {date !== null && (
                <>
                  <span>{date}</span>
                  {hasTask(date) && !isToday && (
                    <div className="w-1 h-1 rounded-full bg-orange-500 mt-0.5" />
                  )}
                </>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function DashboardContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const initialModule = searchParams.get('module')

  console.log('[DashboardContent] module param:', initialModule)
  console.log('[DashboardContent] modulesData[business]:', modulesData['business']?.items?.[0]?.id)

  const [expandedModule, setExpandedModule] = useState<ModuleId | null>((initialModule as ModuleId) || null)
  const [activeItem, setActiveItem] = useState<string>(initialModule && modulesData[initialModule as ModuleId]?.items?.[0]?.id || 'topics')
  // Business sub-items are now handled internally by BusinessModule
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  // Get current module data
  const currentModule = modulesData[expandedModule as ModuleId]
  const CurrentModuleIcon = currentModule?.icon || TrendingUp
  const currentItemData = currentModule?.items?.find((item: any) => item.id === activeItem)
  const CurrentItemIcon = currentItemData?.icon || CurrentModuleIcon

  // Module navigation handler
  const handleModuleClick = (moduleId: ModuleId) => {
    setExpandedModule(moduleId)
    const firstItem = modulesData[moduleId]?.items?.[0]?.id
    setActiveItem(firstItem || '')
  }

  // Item selection handler
  const handleItemClick = (itemId: string) => {
    setActiveItem(itemId)
  }

  // Logout handler
  const handleLogout = () => {
    router.push('/login')
  }

  return (
    <div className="min-h-[100dvh] bg-[#f5f7fa] flex">
      {/* Mobile Overlay */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setMobileSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={{ x: -280 }}
        animate={{ x: mobileSidebarOpen ? 0 : sidebarOpen ? 0 : -280 }}
        className="fixed lg:absolute inset-y-0 left-0 z-50 w-[280px] bg-white border-r border-gray-200 flex flex-col lg:translate-x-0"
      >
        {/* Logo */}
        <div className="h-16 px-6 flex items-center justify-between border-b border-gray-100">
          <div className="flex items-center gap-3">
            <img src="/hui-logo.png" alt="Logo" className="w-10 h-10 object-contain" />
            <span className="text-lg font-bold tracking-tight">汇客</span>
          </div>
          <button
            onClick={() => setMobileSidebarOpen(false)}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          {/* Module Navigation */}
          <div className="space-y-1">
            {Object.entries(modulesData).map(([moduleId, module]) => {
              const Icon = module.icon
              const isExpanded = expandedModule === moduleId
              const isWorkbench = module.isWorkbench
              const isActive = activeItem === moduleId || (!isWorkbench && module.items?.some((item: any) => item.id === activeItem))

              return (
                <div key={moduleId}>
                  <button
                    onClick={() => isWorkbench ? setActiveItem('workbench') : handleModuleClick(moduleId as ModuleId)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                      isActive ? 'text-white' : 'hover:bg-gray-50'
                    }`}
                    style={{
                      backgroundColor: isActive ? module.color : undefined
                    }}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium flex-1 text-left">{module.title}</span>
                    {!isWorkbench && (
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                      />
                    )}
                  </button>

                  {!isWorkbench && (
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="ml-4 pl-4 border-l border-gray-200 py-2 space-y-1">
                            {module.items.map((item: any) => (
                              <button
                                key={item.id}
                                onClick={() => handleItemClick(item.id)}
                                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-colors ${
                                  activeItem === item.id
                                    ? 'font-medium'
                                    : 'text-gray-600 hover:bg-gray-50'
                                }`}
                                style={{
                                  backgroundColor: activeItem === item.id ? module.lightColor : undefined,
                                  color: activeItem === item.id ? module.color : undefined
                                }}
                              >
                                <item.icon className="w-4 h-4" />
                                <span>{item.title}</span>
                              </button>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  )}
                </div>
              )
            })}
          </div>
        </nav>

        {/* Logout Button */}
        <div className="p-4 border-t border-gray-100">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-50 transition-colors text-red-600"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">退出登录</span>
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${sidebarOpen ? 'lg:ml-[280px]' : ''}`}>
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-gray-200 px-4 lg:px-6 flex items-center justify-between gap-4">
          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Sidebar Toggle */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="hidden lg:block p-2 rounded-lg hover:bg-gray-100"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Search */}
          <div className="flex-1 max-w-xl">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索功能、内容、数据..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-[#667eea] focus:ring-2 focus:ring-[#667eea]/20 outline-none transition-all"
              />
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => router.push('/')}
              className="px-4 py-2 rounded-xl hover:bg-gray-100 text-gray-700 font-medium transition-colors flex items-center gap-2"
            >
              <Home className="w-5 h-5" />
              {/* <span>首页</span> */}
            </button>
            <button className="p-2.5 rounded-xl hover:bg-gray-100 relative">
              <Bell className="w-5 h-5 text-gray-600" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
            </button>
            <button className="p-2.5 rounded-xl hover:bg-gray-100">
              <Settings className="w-5 h-5 text-gray-600" />
            </button>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#667eea] to-[#764ba2] flex items-center justify-center ml-2">
              <span className="text-white font-medium text-sm">李</span>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-auto p-4 lg:p-6">
          {/* Module Header */}
          <motion.div
            key={expandedModule}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center"
                  style={{ backgroundColor: activeItem === 'workbench' ? currentModule?.color : `${currentModule?.color}20` }}
                >
                  <CurrentItemIcon className="w-6 h-6" style={{ color: activeItem === 'workbench' ? '#ffffff' : currentModule?.color }} />
                </div>
                <div>
                  <h1 className="text-2xl font-bold">
                    {activeItem === 'workbench' ? '工作台' : currentItemData?.title || currentModule?.title}
                  </h1>
                  <p className="text-gray-500 text-sm">
                    {activeItem === 'workbench' ? '全局数据概览和角色协作' : currentItemData?.title ? `${currentModule?.title} / ${currentItemData?.title}` : currentModule?.title}
                  </p>
                </div>
              </div>

              {/* Quick Actions - Shown for all pages except workbench */}
              {/* {activeItem !== 'workbench' && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                  className="hidden lg:flex items-center gap-2"
                >
                  {[
                    { icon: Plus, label: '创建', color: '#667eea' },
                    { icon: Upload, label: '上传', color: '#8B5CF6' },
                    { icon: Send, label: '发布', color: '#3B82F6' }
                  ].map((action) => (
                    <button
                      key={action.label}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl hover:bg-gray-100 transition-colors group"
                    >
                      <action.icon className="w-4 h-4" style={{ color: action.color }} />
                      <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">
                        {action.label}
                      </span>
                    </button>
                  ))}
                </motion.div>
              )} */}
            </div>
          </motion.div>

          {/* Stats Cards - Only show on workbench */}
          {activeItem === 'workbench' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6"
            >
              {roleStats.workbench.map((stat: any, index: number) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + index * 0.05 }}
                  className="bg-white rounded-2xl p-5 border border-gray-100"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: currentModule?.lightColor }}>
                      <stat.icon className="w-5 h-5" style={{ color: currentModule?.color }} />
                    </div>
                    <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
                      {stat.change}
                    </span>
                  </div>
                  <div className="text-2xl font-bold mb-1">{stat.value}</div>
                  <div className="text-sm text-gray-500">{stat.label}</div>
                </motion.div>
              ))}
            </motion.div>
          )}


          {/* Unified Workbench - shown when activeItem is 'workbench' */}
          {activeItem === 'workbench' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-6 space-y-6"
            >
              {/* Role Overview Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {roleOverviewCards.map((role, index) => (
                  <motion.div
                    key={role.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + index * 0.1 }}
                    className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => {
                      setExpandedModule(role.id as ModuleId)
                      setActiveItem(role.id)
                    }}
                  >
                    <div className="flex items-center gap-4 mb-4">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: role.color }}
                      >
                        <role.icon className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold">{role.title}</h3>
                        <p className="text-xs text-gray-500">{role.count}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {role.stats.map((stat) => (
                        <span
                          key={stat}
                          className="px-2 py-1 rounded-lg text-xs"
                          style={{ backgroundColor: `${role.color}15`, color: role.color }}
                        >
                          {stat}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${role.progress}%`, backgroundColor: role.color }}
                        />
                      </div>
                      <span className="text-xs font-medium text-gray-500">{role.progress}%</span>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* AI员工协作状态 */}
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h3 className="font-semibold mb-4">AI员工协作状态</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {[
                    { name: '内容策划官', status: 'running', tasks: 12 },
                    { name: '多媒体制作人', status: 'running', tasks: 8 },
                    { name: '推广专员', status: 'idle', tasks: 0 },
                    { name: '市场情报官', status: 'running', tasks: 23 },
                    { name: '销售中心', status: 'running', tasks: 15 },
                    { name: '知识顾问', status: 'idle', tasks: 0 }
                  ].map((employee) => (
                    <div key={employee.name} className="text-center p-4 rounded-xl bg-gray-50">
                      <div className="relative inline-block mb-2">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          employee.status === 'running' ? 'bg-green-100' : 'bg-gray-200'
                        }`}>
                          <div className={`w-3 h-3 rounded-full ${
                            employee.status === 'running' ? 'bg-green-500 animate-pulse' : 'bg-gray-400'
                          }`} />
                        </div>
                      </div>
                      <p className="text-sm font-medium text-gray-700">{employee.name}</p>
                      <p className="text-xs text-gray-500">{employee.tasks}个任务</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* Quick Actions - Only show on workbench */}
          {activeItem === 'workbench' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mt-6 bg-white rounded-2xl border border-gray-100 p-6"
            >
              <h2 className="font-semibold mb-4">快捷操作</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
                {[
                  { icon: Plus, label: '创建任务', color: '#667eea' },
                  { icon: Upload, label: '上传素材', color: '#8B5CF6' },
                  { icon: Play, label: '开始剪辑', color: '#FF6B00' },
                  { icon: Send, label: '发布内容', color: '#3B82F6' },
                  { icon: Search, label: '热点追踪', color: '#10B981' },
                  { icon: MessageSquare, label: '私信管理', color: '#F59E0B' }
                ].map((action) => (
                  <button
                    key={action.label}
                    className="flex flex-col items-center gap-2 p-4 rounded-xl hover:bg-gray-50 transition-colors group"
                  >
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: `${action.color}15` }}
                    >
                      <action.icon className="w-6 h-6" style={{ color: action.color }} />
                    </div>
                    <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">
                      {action.label}
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Topics Planning Content */}
          {activeItem === 'topics' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-6 space-y-6"
            >
              {/* Topics Overview Stats */}
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 }}
                  className="bg-white rounded-2xl p-5 border border-gray-100"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-orange-50">
                      <Flame className="w-5 h-5 text-orange-500" />
                    </div>
                    <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">+128</span>
                  </div>
                  <div className="text-2xl font-bold mb-1">1,286</div>
                  <div className="text-sm text-gray-500">监测热点</div>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="bg-white rounded-2xl p-5 border border-gray-100"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-purple-50">
                      <Target className="w-5 h-5 text-purple-500" />
                    </div>
                    <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">+23</span>
                  </div>
                  <div className="text-2xl font-bold mb-1">89</div>
                  <div className="text-sm text-gray-500">选题库</div>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                  className="bg-white rounded-2xl p-5 border border-gray-100"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-blue-50">
                      <Play className="w-5 h-5 text-blue-500" />
                    </div>
                    <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">+45</span>
                  </div>
                  <div className="text-2xl font-bold mb-1">234</div>
                  <div className="text-sm text-gray-500">待发布</div>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="bg-white rounded-2xl p-5 border border-gray-100"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-green-50">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    </div>
                    <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">+89</span>
                  </div>
                  <div className="text-2xl font-bold mb-1">1,567</div>
                  <div className="text-sm text-gray-500">已完成</div>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 }}
                  className="bg-white rounded-2xl p-5 border border-gray-100"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-red-50">
                      <Eye className="w-5 h-5 text-red-500" />
                    </div>
                    <span className="text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded-full">+15.2%</span>
                  </div>
                  <div className="text-2xl font-bold mb-1">12.8M</div>
                  <div className="text-sm text-gray-500">总曝光</div>
                </motion.div>
              </div>

              {/* Main Content Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:min-h-[calc(100vh-20rem)]">
                {/* Left Column - Hot Trends & Topics Library */}
                <div className="lg:col-span-2 space-y-6 flex flex-col">
                  {/* Hot Trends Section */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-white rounded-2xl border border-gray-100 p-6 flex-1"
                  >
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-orange-500 to-orange-600">
                          <Flame className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold">实时热点追踪</h3>
                          <p className="text-xs text-gray-500">多平台热度实时监控</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex bg-gray-100 rounded-xl p-1">
                          {timeRanges.map((range) => (
                            <button
                              key={range}
                              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                                range === '本周' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-600 hover:text-gray-900'
                              }`}
                            >
                              {range}
                            </button>
                          ))}
                        </div>
                        <button className="p-2 rounded-xl hover:bg-gray-100">
                          <RefreshCw className="w-4 h-4 text-gray-500" />
                        </button>
                      </div>
                    </div>

                    {/* Platform Filter */}
                    <div className="flex items-center gap-2 mb-4">
                      {hotTrendsData.platforms.map((platform) => (
                        <button
                          key={platform.id}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5"
                          style={{
                            backgroundColor: platform.id === 'douyin' ? platform.color : `${platform.color}15`,
                            color: platform.id === 'douyin' ? 'white' : platform.color
                          }}
                        >
                          <platform.icon className="w-3 h-3" />
                          {platform.name}
                        </button>
                      ))}
                    </div>

                    {/* Category Pills */}
                    <div className="flex items-center gap-2 flex-wrap mb-6">
                      {hotTrendsData.categories.slice(0, 6).map((category, index) => (
                        <button
                          key={category}
                          className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                            index === 0
                              ? 'bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white'
                              : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                          }`}
                        >
                          {category}
                        </button>
                      ))}
                    </div>

                    {/* Trend Chart using Recharts */}
                    <div className="mb-6">
                      <h4 className="text-sm font-medium text-gray-700 mb-4">热度趋势</h4>
                      <div className="h-48">
                        <TopicTrendChart data={hotTrendsData.trendChart} />
                      </div>
                    </div>

                    {/* Hot Rankings */}
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-sm font-medium text-gray-700">热门榜单</h4>
                        <button className="text-xs text-[#667eea] hover:underline flex items-center gap-1">
                          查看全部 <ChevronRight className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="space-y-2">
                        {hotTrendsData.trends.slice(0, 5).map((trend) => (
                          <div
                            key={trend.id}
                            className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer group"
                          >
                            <div className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-xs ${
                              trend.rank <= 3 ? 'bg-gradient-to-br from-[#FF6B00] to-[#FF8C00] text-white' : 'bg-gray-100 text-gray-600'
                            }`}>
                              {trend.rank}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-medium truncate">{trend.title}</span>
                                {trend.isNew && (
                                  <span className="px-1.5 py-0.5 rounded text-xs bg-red-50 text-red-600">新</span>
                                )}
                                {trend.isHot && (
                                  <span className="px-1.5 py-0.5 rounded text-xs bg-orange-50 text-orange-600">热</span>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              {(() => { const p = hotTrendsData.platforms.find(p => p.name === trend.platform); return p ? <p.icon className="w-3 h-3" style={{ color: p.color }} /> : null; })()}
                              <span className={`text-xs font-medium ${trend.trend.startsWith('+') ? 'text-red-500' : 'text-green-500'}`}>
                                {trend.trend}
                              </span>
                            </div>
                            <button className="p-1.5 rounded-lg hover:bg-gray-100 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Bookmark className="w-3 h-3 text-gray-400" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>

                  {/* Topics Library */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="bg-white rounded-2xl border border-gray-100 p-6 flex-1"
                  >
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-purple-500 to-purple-600">
                          <Layers className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold">选题库</h3>
                          <p className="text-xs text-gray-500">管理所有内容选题</p>
                        </div>
                      </div>
                      <button className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white text-xs font-medium flex items-center gap-1.5 hover:shadow-lg transition-shadow">
                        <Plus className="w-4 h-4" />
                        新建选题
                      </button>
                    </div>

                    {/* Topics Filter Tabs */}
                    <div className="flex items-center gap-2 mb-4">
                      {['全部', '待审核', '已通过', '已驳回', '已发布'].map((tab, index) => (
                        <button
                          key={tab}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                            index === 0 ? 'bg-purple-100 text-purple-700' : 'text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          {tab}
                        </button>
                      ))}
                    </div>

                    {/* Topics List */}
                    <div className="space-y-3">
                      {[
                        { id: 1, title: '2026春季美妆新品发布指南', category: '美妆', status: '已通过', platform: '抖音', heat: 9562, progress: 80 },
                        { id: 2, title: 'AI助手如何提升工作效率', category: '科技', status: '待审核', platform: '微博', heat: 8234, progress: 45 },
                        { id: 3, title: '周末亲子户外活动推荐', category: '生活', status: '已通过', platform: '小红书', heat: 7562, progress: 60 },
                        { id: 4, title: '特斯拉Model Q深度解析', category: '汽车', status: '已驳回', platform: 'B站', heat: 6891, progress: 0 },
                        { id: 5, title: '618电商选品攻略', category: '电商', status: '已发布', platform: '全平台', heat: 12453, progress: 100 }
                      ].map((topic) => (
                        <div key={topic.id} className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 hover:border-purple-200 hover:bg-purple-50/30 transition-all cursor-pointer group">
                          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gray-100 group-hover:bg-purple-100 transition-colors">
                            <FileText className="w-5 h-5 text-gray-500 group-hover:text-purple-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium text-sm truncate">{topic.title}</span>
                              <span className={`px-2 py-0.5 rounded text-xs ${
                                topic.status === '已通过' ? 'bg-green-50 text-green-600' :
                                topic.status === '待审核' ? 'bg-yellow-50 text-yellow-600' :
                                topic.status === '已驳回' ? 'bg-red-50 text-red-600' :
                                'bg-blue-50 text-blue-600'
                              }`}>
                                {topic.status}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 text-xs text-gray-500">
                              <span className="px-2 py-0.5 rounded bg-gray-50">{topic.category}</span>
                              <span className="flex items-center gap-1">
                                {(() => { const p = hotTrendsData.platforms.find(p => p.name === topic.platform.split('/')[0]); return p ? <p.icon className="w-3 h-3" style={{ color: p.color }} /> : null; })()}
                                {topic.platform}
                              </span>
                              <span>热度 {topic.heat.toLocaleString()}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {topic.progress > 0 && topic.progress < 100 && (
                              <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                <div className="h-full bg-purple-500 rounded-full" style={{ width: `${topic.progress}%` }} />
                              </div>
                            )}
                            {topic.progress === 100 && (
                              <CheckCircle className="w-4 h-4 text-green-500" />
                            )}
                            <button className="p-1.5 rounded-lg hover:bg-gray-100">
                              <ChevronRight className="w-4 h-4 text-gray-400" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </div>

                {/* Right Column - Calendar & Analytics */}
                <div className="space-y-6 flex flex-col h-full">
                  {/* Publishing Calendar */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35 }}
                    className="bg-white rounded-2xl border border-gray-100 p-6 flex-1"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-blue-500 to-blue-600">
                          <Calendar className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold">发布日历</h3>
                          <p className="text-xs text-gray-500">本周待发布内容</p>
                        </div>
                      </div>
                      <button className="text-xs text-[#667eea] hover:underline">管理</button>
                    </div>

                    {/* Mini Calendar */}
                    <div className="mb-3">
                      <PublishCalendar />
                    </div>

                    {/* Upcoming Tasks */}
                    <div className="space-y-2">
                      <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wide">即将发布</h4>
                      {[
                        { time: '今天 14:00', title: '春季美妆教程', platform: '抖音', type: '视频' },
                        { time: '明天 10:00', title: '科技产品测评', platform: '微博', type: '图文' },
                        { time: '03-25 20:00', title: '汽车新车解读', platform: 'B站', type: '视频' }
                      ].map((task, i) => (
                        <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-white border border-gray-200">
                            {task.type === '视频' ? <Play className="w-4 h-4 text-blue-500" /> : <FileText className="w-4 h-4 text-green-500" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium truncate">{task.title}</div>
                            <div className="text-xs text-gray-500">{task.time} · {task.platform}</div>
                          </div>
                          <button className="p-1 rounded hover:bg-white">
                            <MoreHorizontal className="w-4 h-4 text-gray-400" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </motion.div>

                  {/* Performance Analytics */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.45 }}
                    className="bg-white rounded-2xl border border-gray-100 p-6 flex-1"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-green-500 to-green-600">
                          <BarChart3 className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold">效果追踪</h3>
                          <p className="text-xs text-gray-500">选题内容表现</p>
                        </div>
                      </div>
                    </div>

                    {/* Performance Chart */}
                    <div className="h-40 mb-4">
                      <PerformanceChart />
                    </div>

                    {/* Performance Stats */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 rounded-xl bg-gray-50">
                        <div className="text-lg font-bold text-gray-900">89.2K</div>
                        <div className="text-xs text-gray-500">总互动</div>
                      </div>
                      <div className="p-3 rounded-xl bg-gray-50">
                        <div className="text-lg font-bold text-gray-900">5.6%</div>
                        <div className="text-xs text-gray-500">平均转化</div>
                      </div>
                      <div className="p-3 rounded-xl bg-gray-50">
                        <div className="text-lg font-bold text-green-600">+23.5%</div>
                        <div className="text-xs text-gray-500">环比增长</div>
                      </div>
                      <div className="p-3 rounded-xl bg-gray-50">
                        <div className="text-lg font-bold text-orange-600">12.8M</div>
                        <div className="text-xs text-gray-500">总曝光</div>
                      </div>
                    </div>
                  </motion.div>

                  {/* Trend Prediction */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.55 }}
                    className="bg-gradient-to-br from-purple-500 to-orange-500 rounded-2xl p-6 text-white flex-1"
                  >
                    <div className="flex items-center gap-2 mb-4">
                      <Sparkles className="w-5 h-5" />
                      <h3 className="font-semibold">热点预测</h3>
                    </div>
                    <div className="space-y-3">
                      {hotTrendsData.predictedTrends.map((predict, index) => (
                        <div key={index} className="flex items-center gap-3 p-3 rounded-xl bg-white/10 backdrop-blur-sm">
                          <div className="w-10 h-10 rounded-lg bg-white/20 flex flex-col items-center justify-center">
                            <span className="text-sm font-bold">{predict.confidence}%</span>
                          </div>
                          <div className="flex-1">
                            <div className="text-sm font-medium mb-1">{predict.title}</div>
                            <div className="flex items-center gap-2 text-xs text-white/80">
                              <span className="px-2 py-0.5 rounded bg-white/20">{predict.category}</span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {predict.daysLeft}天后
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <button className="w-full mt-4 px-4 py-2.5 rounded-xl bg-white text-purple-600 text-sm font-medium hover:bg-white/90 transition-colors">
                      立即蹭热点
                    </button>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Strategy Planning Content */}
          {activeItem === 'strategy' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-6 space-y-6"
            >
              {/* Strategy Overview Stats */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 }}
                  className="bg-white rounded-2xl p-5 border border-gray-100"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-orange-50">
                      <Zap className="w-5 h-5 text-orange-500" />
                    </div>
                    <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">+12</span>
                  </div>
                  <div className="text-2xl font-bold mb-1">36</div>
                  <div className="text-sm text-gray-500">活跃策略</div>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="bg-white rounded-2xl p-5 border border-gray-100"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-blue-50">
                      <Wallet className="w-5 h-5 text-blue-500" />
                    </div>
                    <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-full">¥280K</span>
                  </div>
                  <div className="text-2xl font-bold mb-1">¥560K</div>
                  <div className="text-sm text-gray-500">投放预算</div>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                  className="bg-white rounded-2xl p-5 border border-gray-100"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-green-50">
                      <TrendingUp className="w-5 h-5 text-green-500" />
                    </div>
                    <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">+8.5%</span>
                  </div>
                  <div className="text-2xl font-bold mb-1">285%</div>
                  <div className="text-sm text-gray-500">预期ROI</div>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="bg-white rounded-2xl p-5 border border-gray-100"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-purple-50">
                      <Users className="w-5 h-5 text-purple-500" />
                    </div>
                    <span className="text-xs font-medium text-purple-600 bg-purple-50 px-2 py-1 rounded-full">+23%</span>
                  </div>
                  <div className="text-2xl font-bold mb-1">12.8M</div>
                  <div className="text-sm text-gray-500">覆盖人群</div>
                </motion.div>
              </div>

              {/* Main Content Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:min-h-[calc(100vh-20rem)]">
                {/* Left Column - Strategy Generator & Templates */}
                <div className="lg:col-span-2 space-y-6 flex flex-col">
                  {/* Strategy Generator */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-white rounded-2xl border border-gray-100 p-6 flex-1"
                  >
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-orange-500 to-orange-600">
                          <Sparkles className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold">AI策略生成</h3>
                          <p className="text-xs text-gray-500">输入目标，AI一键生成完整营销策略</p>
                        </div>
                      </div>
                      <button className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white text-xs font-medium flex items-center gap-1.5 hover:shadow-lg transition-shadow">
                        <Zap className="w-4 h-4" />
                        立即生成
                      </button>
                    </div>

                    {/* Strategy Form */}
                    <div className="space-y-4">
                      {/* Objective Selection */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">营销目标</label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {[
                            { icon: Eye, label: '品牌曝光', color: '#3B82F6' },
                            { icon: Users, label: '获客引流', color: '#10B981' },
                            { icon: ShoppingCart, label: '商品销售', color: '#F59E0B' },
                            { icon: MessageCircle, label: '私域沉淀', color: '#8B5CF6' }
                          ].map((obj) => (
                            <button
                              key={obj.label}
                              className="flex flex-col items-center gap-1.5 p-3 rounded-xl border border-gray-100 hover:border-gray-200 hover:bg-gray-50 transition-all group"
                            >
                              <obj.icon className="w-5 h-5" style={{ color: obj.color }} />
                              <span className="text-xs font-medium text-gray-600 group-hover:text-gray-900">{obj.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Target Audience */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">目标人群</label>
                        <div className="flex flex-wrap gap-2">
                          {['Z世代', '都市白领', '精致妈妈', '银发一族', '学生群体', '新中产'].map((tag) => (
                            <button
                              key={tag}
                              className="px-3 py-1.5 rounded-full text-xs font-medium bg-gray-50 text-gray-600 hover:bg-gray-100 transition-all"
                            >
                              {tag}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Budget Range */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">预算范围</label>
                        <div className="flex items-center gap-4">
                          <div className="flex-1 relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">¥</span>
                            <input
                              type="text"
                              placeholder="最低预算"
                              className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-[#667eea] focus:ring-2 focus:ring-[#667eea]/20 outline-none transition-all text-sm"
                            />
                          </div>
                          <span className="text-gray-400">至</span>
                          <div className="flex-1 relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">¥</span>
                            <input
                              type="text"
                              placeholder="最高预算"
                              className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-[#667eea] focus:ring-2 focus:ring-[#667eea]/20 outline-none transition-all text-sm"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Timeline */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">执行周期</label>
                        <div className="flex items-center gap-2">
                          {['1周', '1个月', '3个月', '6个月', '长期'].map((range, index) => (
                            <button
                              key={range}
                              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                                index === 1 ? 'bg-purple-100 text-purple-700' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                              }`}
                            >
                              {range}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Additional Notes */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">补充说明</label>
                        <textarea
                          placeholder="描述您的业务特点、竞争环境、特殊需求等..."
                          className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-[#667eea] focus:ring-2 focus:ring-[#667eea]/20 outline-none transition-all text-sm resize-none"
                          rows={3}
                        />
                      </div>
                    </div>
                  </motion.div>

                  {/* Strategy Templates */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="bg-white rounded-2xl border border-gray-100 p-6 flex-1"
                  >
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-purple-500 to-purple-600">
                          <FileText className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold">策略模板库</h3>
                          <p className="text-xs text-gray-500">预置行业最佳策略模板</p>
                        </div>
                      </div>
                      <button className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white text-xs font-medium flex items-center gap-1.5 hover:shadow-lg transition-shadow">
                        <Plus className="w-4 h-4" />
                        新建模板
                      </button>
                    </div>

                    {/* Template Tabs */}
                    <div className="flex items-center gap-2 mb-4 overflow-x-auto">
                      {['全部', '电商促销', '品牌建设', '活动引流', '新品上市'].map((tab, index) => (
                        <button
                          key={tab}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                            index === 0 ? 'bg-purple-100 text-purple-700' : 'text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          {tab}
                        </button>
                      ))}
                    </div>

                    {/* Templates List */}
                    <div className="space-y-3">
                      {[
                        { id: 1, title: '618大促全域增长策略', category: '电商促销', usage: 234, roi: '320%', color: '#FF6B00' },
                        { id: 2, title: '新品牌冷启动破圈方案', category: '品牌建设', usage: 156, roi: '280%', color: '#8B5CF6' },
                        { id: 3, title: '线下门店引流私域方案', category: '活动引流', usage: 189, roi: '245%', color: '#3B82F6' },
                        { id: 4, title: '3C数码新品上市打法', category: '新品上市', usage: 98, roi: '310%', color: '#10B981' },
                        { id: 5, title: '美妆品牌口碑裂变策略', category: '品牌建设', usage: 167, roi: '265%', color: '#F59E0B' }
                      ].map((template) => (
                        <div key={template.id} className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 hover:border-purple-200 hover:bg-purple-50/30 transition-all cursor-pointer group">
                          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${template.color}15` }}>
                            <FileText className="w-5 h-5" style={{ color: template.color }} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium text-sm truncate">{template.title}</span>
                              <span className="px-2 py-0.5 rounded text-xs" style={{ backgroundColor: `${template.color}15`, color: template.color }}>
                                {template.category}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 text-xs text-gray-500">
                              <span>使用 {template.usage} 次</span>
                              <span>平均ROI {template.roi}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button className="px-3 py-1.5 rounded-lg text-xs font-medium bg-gray-50 text-gray-600 hover:bg-gray-100 transition-all">
                              预览
                            </button>
                            <button className="px-3 py-1.5 rounded-lg text-xs font-medium bg-purple-50 text-purple-600 hover:bg-purple-100 transition-all">
                              使用
                            </button>
                            <ChevronRight className="w-4 h-4 text-gray-400" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </div>

                {/* Right Column - Budget, Estimation & Quick Actions */}
                <div className="space-y-6 flex flex-col h-full">
                  {/* Channel Budget Allocation */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35 }}
                    className="bg-white rounded-2xl border border-gray-100 p-6 flex-1"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-blue-500 to-blue-600">
                          <PieChart className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold">渠道预算分配</h3>
                          <p className="text-xs text-gray-500">智能推荐各渠道预算比例</p>
                        </div>
                      </div>
                      <button className="text-xs text-[#667eea] hover:underline">重新分配</button>
                    </div>

                    {/* Channel List with Budget */}
                    <div className="space-y-3">
                      {[
                        { name: '抖音', icon: Music, color: '#FE2C55', budget: '35%', amount: '¥196K', allocation: 35 },
                        { name: '小红书', icon: BookOpen, color: '#FF2442', budget: '25%', amount: '¥140K', allocation: 25 },
                        { name: '微博', icon: Radio, color: '#FF6B00', budget: '20%', amount: '¥112K', allocation: 20 },
                        { name: 'B站', icon: PlaySquare, color: '#FB7299', budget: '12%', amount: '¥67K', allocation: 12 },
                        { name: '视频号', icon: Play, color: '#07C160', budget: '8%', amount: '¥45K', allocation: 8 }
                      ].map((channel) => (
                        <div key={channel.name} className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <channel.icon className="w-4 h-4" style={{ color: channel.color }} />
                              <span className="text-sm font-medium text-gray-700">{channel.name}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-gray-500">{channel.amount}</span>
                              <span className="text-xs font-medium text-gray-700">{channel.budget}</span>
                            </div>
                          </div>
                          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{ width: `${channel.allocation}%`, backgroundColor: channel.color }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Total Budget */}
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">总预算</span>
                        <span className="text-lg font-bold text-gray-900">¥560,000</span>
                      </div>
                    </div>
                  </motion.div>

                  {/* Effect Estimation */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.45 }}
                    className="bg-white rounded-2xl border border-gray-100 p-6 flex-1"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-green-500 to-green-600">
                          <BarChart3 className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold">效果预估</h3>
                          <p className="text-xs text-gray-500">AI预测策略执行效果</p>
                        </div>
                      </div>
                    </div>

                    {/* Effect Metrics */}
                    <div className="space-y-3 mb-4">
                      {[
                        { label: '预计曝光', value: '12.8M', change: '+23.5%', color: '#3B82F6', icon: Eye },
                        { label: '预计点击', value: '890K', change: '+18.2%', color: '#8B5CF6', icon: MousePointerClick },
                        { label: '预计转化', value: '45.6K', change: '+15.8%', color: '#10B981', icon: CheckCircle },
                        { label: '预计GMV', value: '¥1.6M', change: '+28.5%', color: '#F59E0B', icon: ShoppingCart }
                      ].map((metric) => (
                        <div key={metric.label} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50">
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${metric.color}15` }}>
                            <metric.icon className="w-4 h-4" style={{ color: metric.color }} />
                          </div>
                          <div className="flex-1">
                            <div className="text-xs text-gray-500">{metric.label}</div>
                            <div className="text-sm font-bold text-gray-900">{metric.value}</div>
                          </div>
                          <span className="text-xs font-medium text-green-600">{metric.change}</span>
                        </div>
                      ))}
                    </div>

                    {/* Confidence Score */}
                    <div className="p-4 rounded-xl bg-gradient-to-br from-purple-500/10 to-orange-500/10 border border-purple-100">
                      <div className="flex items-center gap-3 mb-2">
                        <Sparkles className="w-5 h-5 text-purple-500" />
                        <span className="text-sm font-semibold text-gray-900">策略置信度</span>
                      </div>
                      <div className="flex items-end gap-2">
                        <span className="text-3xl font-bold text-purple-600">87%</span>
                        <span className="text-xs text-gray-500 mb-1">基于历史数据推算</span>
                      </div>
                    </div>
                  </motion.div>

                  {/* Strategy History */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.55 }}
                    className="bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl p-6 text-white flex-1"
                  >
                    <div className="flex items-center gap-2 mb-4">
                      <Clock className="w-5 h-5" />
                      <h3 className="font-semibold">生成记录</h3>
                    </div>
                    <div className="space-y-3">
                      {[
                        { title: '618大促预热方案', time: '10分钟前', status: '已完成' },
                        { title: '新品破圈策略', time: '2小时前', status: '已使用' },
                        { title: '私域引流方案', time: '昨天', status: '已使用' }
                      ].map((record, index) => (
                        <div key={index} className="flex items-center gap-3 p-3 rounded-xl bg-white/10 backdrop-blur-sm">
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium truncate">{record.title}</div>
                            <div className="text-xs text-white/70">{record.time}</div>
                          </div>
                          <span className="px-2 py-0.5 rounded text-xs bg-white/20">{record.status}</span>
                        </div>
                      ))}
                    </div>
                    <button className="w-full mt-4 px-4 py-2.5 rounded-xl bg-white text-blue-600 text-sm font-medium hover:bg-white/90 transition-colors">
                      查看全部记录
                    </button>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Scripts Generation Content */}
          {activeItem === 'scripts' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-6 space-y-6"
            >
              {/* Scripts Overview Stats */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {scriptStats.map((stat, index) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 + index * 0.05 }}
                    className="bg-white rounded-2xl p-5 border border-gray-100"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#FFF7ED' }}>
                        <stat.icon className="w-5 h-5" style={{ color: '#FF6B00' }} />
                      </div>
                      <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">{stat.change}</span>
                    </div>
                    <div className="text-2xl font-bold mb-1">{stat.value}</div>
                    <div className="text-sm text-gray-500">{stat.label}</div>
                  </motion.div>
                ))}
              </div>

              {/* Main Content Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:min-h-[calc(100vh-20rem)]">
                {/* Left Column - Script Creation */}
                <div className="lg:col-span-2 space-y-6 flex flex-col">
                  {/* Script Generator */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-white rounded-2xl border border-gray-100 p-6 flex-1"
                  >
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-orange-500 to-orange-600">
                          <Sparkles className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold">AI脚本生成</h3>
                          <p className="text-xs text-gray-500">输入关键词,AI一键生成完整视频脚本</p>
                        </div>
                      </div>
                      <button className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] text-white text-xs font-medium flex items-center gap-1.5 hover:shadow-lg transition-shadow">
                        <Sparkles className="w-4 h-4" />
                        一键生成
                      </button>
                    </div>

                    {/* Script Type Selection */}
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">脚本类型</label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {[
                          { icon: Play, label: '种草推荐' },
                          { icon: BookOpen, label: '知识科普' },
                          { icon: Film, label: '剧情短片' },
                          { icon: Package, label: '开箱测评' },
                          { icon: MapPin, label: '美食探店' },
                          { icon: Building2, label: '品牌故事' }
                        ].map((type, index) => (
                          <button
                            key={type.label}
                            className={`flex items-center gap-2 p-3 rounded-xl border transition-all ${
                              index === 0 ? 'border-orange-200 bg-orange-50' : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50'
                            }`}
                          >
                            <type.icon className="w-4 h-4" style={{ color: index === 0 ? '#FF6B00' : '#6B7280' }} />
                            <span className={`text-xs font-medium ${index === 0 ? 'text-orange-600' : 'text-gray-600'}`}>{type.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Topic Input */}
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">脚本主题</label>
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="输入脚本主题关键词，如：春季美妆新品推荐、AI工具使用技巧..."
                          className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-orange-400 focus:ring-2 focus:ring-orange-100 outline-none transition-all text-sm"
                        />
                      </div>
                    </div>

                    {/* Duration Selection */}
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">视频时长</label>
                      <div className="flex items-center gap-2">
                        {['15秒', '30秒', '60秒', '90秒', '120秒'].map((duration, index) => (
                          <button
                            key={duration}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                              index === 2 ? 'bg-orange-100 text-orange-700' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                            }`}
                          >
                            {duration}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Script Content Preview */}
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <label className="block text-sm font-medium text-gray-700">脚本预览</label>
                        <button className="text-xs text-orange-500 hover:underline flex items-center gap-1">
                          <Edit3 className="w-3 h-3" />
                          AI续写
                        </button>
                      </div>
                      <textarea
                        defaultValue={sampleScript}
                        className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-orange-400 focus:ring-2 focus:ring-orange-100 outline-none transition-all text-sm resize-none"
                        rows={8}
                      />
                    </div>

                    {/* Script Actions */}
                    <div className="flex items-center gap-2">
                      <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] text-white text-sm font-medium hover:shadow-lg transition-all">
                        <Sparkles className="w-4 h-4" />
                        生成脚本
                      </button>
                      <button className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-50 transition-all">
                        <Layers className="w-4 h-4" />
                        生成分镜
                      </button>
                      <button className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-50 transition-all">
                        <Copy className="w-4 h-4" />
                        复制
                      </button>
                    </div>
                  </motion.div>

                  {/* Style Switcher */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35 }}
                    className="bg-white rounded-2xl border border-gray-100 p-6 flex-1"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-purple-500 to-purple-600">
                          <Edit3 className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold">风格切换</h3>
                          <p className="text-xs text-gray-500">切换不同风格,AI自动优化台词</p>
                        </div>
                      </div>
                    </div>

                    {/* Style Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {scriptStyles.map((style, index) => (
                        <button
                          key={style.id}
                          className={`flex flex-col items-start gap-2 p-3 rounded-xl border transition-all ${
                            index === 3 ? 'border-purple-200 bg-purple-50' : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50'
                          }`}
                        >
                          <span className="text-base">{style.icon}</span>
                          <div className="text-left">
                            <div className={`text-sm font-medium ${index === 3 ? 'text-purple-700' : 'text-gray-700'}`}>{style.name}</div>
                            <div className="text-xs text-gray-400">{style.desc}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                </div>

                {/* Right Column - Templates & Stats */}
                <div className="space-y-6 flex flex-col h-full">
                  {/* Script Templates */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-white rounded-2xl border border-gray-100 p-6 flex-1"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-blue-500 to-blue-600">
                          <FileText className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold">脚本模板库</h3>
                          <p className="text-xs text-gray-500">快速使用预置模板</p>
                        </div>
                      </div>
                      <button className="text-xs text-[#FF6B00] hover:underline">管理</button>
                    </div>

                    {/* Template Tabs */}
                    <div className="flex items-center gap-2 mb-4 overflow-x-auto">
                      {['全部', '电商', '教育', '娱乐', '生活'].map((tab, index) => (
                        <button
                          key={tab}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                            index === 0 ? 'bg-orange-100 text-orange-700' : 'text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          {tab}
                        </button>
                      ))}
                    </div>

                    {/* Templates List */}
                    <div className="space-y-3">
                      {scriptTemplates.slice(0, 4).map((template) => (
                        <div key={template.id} className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-orange-200 hover:bg-orange-50/30 transition-all cursor-pointer group">
                          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-orange-50 group-hover:bg-orange-100 transition-colors">
                            <FileText className="w-5 h-5 text-orange-500" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium text-sm truncate">{template.name}</span>
                              <span className="px-2 py-0.5 rounded text-xs bg-orange-50 text-orange-600">{template.category}</span>
                            </div>
                            <div className="text-xs text-gray-500">使用 {template.usage} 次</div>
                          </div>
                          <button className="px-3 py-1.5 rounded-lg text-xs font-medium bg-orange-50 text-orange-600 hover:bg-orange-100 transition-all">
                            使用
                          </button>
                        </div>
                      ))}
                    </div>
                  </motion.div>

                  {/* Script Stats Chart */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="bg-white rounded-2xl border border-gray-100 p-6 flex-1"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-green-500 to-green-600">
                          <BarChart3 className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold">产出统计</h3>
                          <p className="text-xs text-gray-500">脚本生成趋势</p>
                        </div>
                      </div>
                    </div>

                    {/* Mini Chart */}
                    <div className="h-32 mb-4">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={scriptTrendData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                          <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#9ca3af' }} />
                          <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} />
                          <Tooltip
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                            itemStyle={{ fontSize: 12 }}
                          />
                          <Bar dataKey="generated" fill="#FF6B00" radius={[4, 4, 0, 0]} />
                          <Bar dataKey="optimized" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                    {/* Stats Row */}
                    <div className="flex items-center justify-between text-center">
                      <div className="flex-1">
                        <div className="text-lg font-bold text-orange-600">567</div>
                        <div className="text-xs text-gray-500">本周生成</div>
                      </div>
                      <div className="flex-1">
                        <div className="text-lg font-bold text-purple-600">318</div>
                        <div className="text-xs text-gray-500">优化次数</div>
                      </div>
                      <div className="flex-1">
                        <div className="text-lg font-bold text-green-600">92%</div>
                        <div className="text-xs text-gray-500">使用率</div>
                      </div>
                    </div>
                  </motion.div>

                  {/* Recent Scripts */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="bg-white rounded-2xl border border-gray-100 p-6 flex-1"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-orange-500 to-orange-600">
                          <Clock className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold">最近生成</h3>
                          <p className="text-xs text-gray-500">最近使用的脚本</p>
                        </div>
                      </div>
                      <button className="text-xs text-[#FF6B00] hover:underline">查看全部</button>
                    </div>

                    <div className="space-y-3">
                      {generatedScripts.slice(0, 4).map((script) => (
                        <div key={script.id} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer group">
                          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-white border border-gray-200">
                            <FileText className="w-5 h-5 text-orange-500" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium truncate">{script.title}</div>
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                              <span>{script.style}</span>
                              <span>·</span>
                              <span>{script.length}</span>
                              {script.heat > 0 && (
                                <>
                                  <span>·</span>
                                  <span className="text-orange-500">热度 {script.heat.toLocaleString()}</span>
                                </>
                              )}
                            </div>
                          </div>
                          <div className={`px-2 py-1 rounded text-xs ${
                            script.status === '已完成' ? 'bg-green-50 text-green-600' :
                            script.status === '生成中' ? 'bg-blue-50 text-blue-600' :
                            'bg-yellow-50 text-yellow-600'
                          }`}>
                            {script.status}
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </div>
              </div>

              {/* Storyboard Section */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="bg-white rounded-2xl border border-gray-100 p-6"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-purple-500 to-purple-600">
                      <Layers className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold">分镜脚本</h3>
                      <p className="text-xs text-gray-500">自动生成分镜标注和镜头建议</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 text-xs font-medium flex items-center gap-1.5 hover:bg-gray-50 transition-all">
                      <Download className="w-4 h-4" />
                      导出
                    </button>
                    <button className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] text-white text-xs font-medium flex items-center gap-1.5 hover:shadow-lg transition-all">
                      <Sparkles className="w-4 h-4" />
                      重新生成
                    </button>
                  </div>
                </div>

                {/* Storyboard Table */}
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-100">
                        <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">镜号</th>
                        <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">时间</th>
                        <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">镜头</th>
                        <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">画面内容</th>
                        <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">运镜</th>
                        <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">BGM</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sampleStoryboard.map((scene, index) => (
                        <tr key={index} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                          <td className="py-3 px-4">
                            <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center text-sm font-bold text-orange-600">{scene.scene}</div>
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-600">{scene.time}</td>
                          <td className="py-3 px-4">
                            <span className="px-2 py-1 rounded text-xs bg-purple-50 text-purple-600">{scene.shot}</span>
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-700 max-w-[300px]">{scene.content}</td>
                          <td className="py-3 px-4 text-sm text-gray-600">{scene.camera}</td>
                          <td className="py-3 px-4 text-sm text-gray-500">{scene.bgm}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Timeline Visualization */}
                <div className="mt-6 p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-center gap-2 mb-3">
                    <Clock className="w-4 h-4 text-gray-500" />
                    <span className="text-sm font-medium text-gray-700">时间轴预览</span>
                  </div>
                  <div className="flex items-center h-12 rounded-lg overflow-hidden">
                    {sampleStoryboard.map((scene, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-center text-xs font-medium text-white border-r border-white/20"
                        style={{
                          width: `${(parseInt(scene.time.split('-')[1].split(':')[1]) - parseInt(scene.time.split('-')[0].split(':')[1])) / 1.5}%`,
                          minWidth: '60px',
                          backgroundColor: index % 2 === 0 ? '#FF6B00' : '#8B5CF6'
                        }}
                      >
                        {scene.scene}
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
                    <span>0:00</span>
                    <span>1:30</span>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* Competitor Analysis Content */}
          {activeItem === 'competitor' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-6 space-y-6"
            >
              {/* Stats Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="bg-white rounded-2xl p-5 border border-gray-100">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-orange-50">
                      <Flag className="w-5 h-5 text-orange-500" />
                    </div>
                    <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">+2</span>
                  </div>
                  <div className="text-2xl font-bold mb-1">4</div>
                  <div className="text-sm text-gray-500">监控竞品数</div>
                </motion.div>
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white rounded-2xl p-5 border border-gray-100">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-purple-50">
                      <Users className="w-5 h-5 text-purple-500" />
                    </div>
                    <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">+5.2%</span>
                  </div>
                  <div className="text-2xl font-bold mb-1">620.2万</div>
                  <div className="text-sm text-gray-500">总粉丝量</div>
                </motion.div>
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="bg-white rounded-2xl p-5 border border-gray-100">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-green-50">
                      <ThumbsUp className="w-5 h-5 text-green-500" />
                    </div>
                    <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">+0.8%</span>
                  </div>
                  <div className="text-2xl font-bold mb-1">6.6%</div>
                  <div className="text-sm text-gray-500">平均互动率</div>
                </motion.div>
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white rounded-2xl p-5 border border-gray-100">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-blue-50">
                      <Share2 className="w-5 h-5 text-blue-500" />
                    </div>
                    <span className="text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded-full">-3条</span>
                  </div>
                  <div className="text-2xl font-bold mb-1">43条/周</div>
                  <div className="text-sm text-gray-500">内容更新频率</div>
                </motion.div>
              </div>

              {/* Charts Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Left Column - Charts */}
                <div className="lg:col-span-2 space-y-4">
                  {/* Content Type Distribution */}
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="bg-white rounded-2xl border border-gray-100 p-5">
                    <h3 className="text-base font-semibold mb-4">内容类型分布对比</h3>
                    <div className="h-56">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={contentTypeData} layout="vertical">
                          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                          <XAxis type="number" tick={{ fontSize: 11, fill: '#6b7280' }} />
                          <YAxis dataKey="type" type="category" tick={{ fontSize: 11, fill: '#6b7280' }} width={70} />
                          <Tooltip contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }} />
                          <Legend wrapperStyle={{ fontSize: 12 }} />
                          <Bar dataKey="competitor" name="竞品均值" fill="#FF6B00" radius={[0, 4, 4, 0]} />
                          <Bar dataKey="industry" name="行业均值" fill="#FFD700" radius={[0, 4, 4, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </motion.div>

                  {/* Engagement Trend */}
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-white rounded-2xl border border-gray-100 p-5">
                    <h3 className="text-base font-semibold mb-4">互动率趋势对比</h3>
                    <div className="h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={engagementTrend}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                          <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#6b7280' }} />
                          <YAxis tick={{ fontSize: 11, fill: '#6b7280' }} unit="%" />
                          <Tooltip contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }} formatter={(value: any) => [`${value}%`, '']} />
                          <Line type="monotone" dataKey="competitor" name="竞品均值" stroke="#FF6B00" strokeWidth={2.5} dot={{ fill: '#FF6B00', strokeWidth: 2, r: 3 }} activeDot={{ r: 5 }} />
                          <Line type="monotone" dataKey="industry" name="行业均值" stroke="#d97757" strokeWidth={2} strokeDasharray="5 5" dot={{ fill: '#d97757', strokeWidth: 2, r: 2 }} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </motion.div>

                  {/* Performance Radar */}
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="bg-white rounded-2xl border border-gray-100 p-5">
                    <h3 className="text-base font-semibold mb-4">多维度能力雷达图</h3>
                    <div className="h-56">
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart data={performanceRadar}>
                          <PolarGrid stroke="#e5e5e5" />
                          <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fill: '#6b7280' }} />
                          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9, fill: '#9ca3af' }} />
                          <Radar name="您的表现" dataKey="competitor" stroke="#FF6B00" fill="#FF6B00" fillOpacity={0.25} />
                          <Radar name="行业水平" dataKey="industry" stroke="#d97757" fill="#d97757" fillOpacity={0.1} />
                          <Legend wrapperStyle={{ fontSize: 12 }} />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>
                  </motion.div>
                </div>

                {/* Right Column */}
                <div className="space-y-4">
                  {/* Topic Distribution */}
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="bg-white rounded-2xl border border-gray-100 p-5">
                    <h3 className="text-base font-semibold mb-3">热门话题分布</h3>
                    <div className="h-44">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={topicDistribution} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={2} dataKey="value">
                            {topicDistribution.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                          </Pie>
                          <Tooltip contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }} formatter={(value: any) => [`${value}%`, '']} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 mt-2">
                      {topicDistribution.map((topic, index) => (
                        <div key={topic.name} className="flex items-center gap-1.5">
                          <div className="w-2.5 h-2.5 rounded" style={{ backgroundColor: COLORS[index] }} />
                          <span className="text-xs text-gray-600 truncate">{topic.name}</span>
                          <span className="text-xs font-medium ml-auto">{topic.value}%</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>

                  {/* Content Frequency */}
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-white rounded-2xl border border-gray-100 p-5">
                    <h3 className="text-base font-semibold mb-3">竞品发布时段</h3>
                    <div className="h-40">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={contentFrequency}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                          <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#6b7280' }} />
                          <YAxis tick={{ fontSize: 10, fill: '#6b7280' }} />
                          <Tooltip contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }} />
                          <Bar dataKey="posts" name="发布数" fill="#FF6B00" radius={[3, 3, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </motion.div>
                </div>
              </div>

              {/* Competitor List Table */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="bg-white rounded-2xl border border-gray-100 p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-semibold">竞品监控列表</h3>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                    <input type="text" placeholder="搜索竞品..." className="pl-9 pr-4 py-1.5 rounded-lg border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/20 focus:border-[#FF6B00] w-52" />
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="text-left text-xs text-gray-500 border-b border-gray-100">
                        <th className="pb-3 px-3 font-medium">竞品账号</th>
                        <th className="pb-3 px-3 font-medium">粉丝量</th>
                        <th className="pb-3 px-3 font-medium">更新频率</th>
                        <th className="pb-3 px-3 font-medium">平均播放</th>
                        <th className="pb-3 px-3 font-medium">互动率</th>
                        <th className="pb-3 px-3 font-medium">趋势</th>
                        <th className="pb-3 px-3 font-medium">更新时间</th>
                        <th className="pb-3 px-3 font-medium"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {competitorData.map((c) => (
                        <tr key={c.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                          <td className="py-3 px-3">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#FF6B00] to-[#FF8C00] flex items-center justify-center text-base">{c.avatar}</div>
                              <div>
                                <p className="font-medium text-sm">{c.name}</p>
                                <p className="text-xs text-gray-500">{c.platform}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3"><span className="text-sm">{c.followers}</span></td>
                          <td className="py-3 px-3"><span className="text-gray-600 text-sm">{c.weeklyContent}条/周</span></td>
                          <td className="py-3 px-3"><span className="text-sm">{c.avgViews}</span></td>
                          <td className="py-3 px-3"><span className="font-medium text-[#FF6B00] text-sm">{c.engagementRate}</span></td>
                          <td className="py-3 px-3">
                            <div className={`flex items-center gap-1 ${c.trend === 'up' ? 'text-green-600' : 'text-red-500'}`}>
                              {c.trend === 'up' ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                              <span className="text-xs font-medium">{c.trendValue}</span>
                            </div>
                          </td>
                          <td className="py-3 px-3"><span className="text-xs text-gray-400">{c.lastUpdate}</span></td>
                          <td className="py-3 px-3"><button className="p-1.5 hover:bg-gray-100 rounded-lg"><MoreHorizontal className="w-4 h-4 text-gray-400" /></button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>

              {/* Differentiation Suggestions */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
                <h3 className="text-base font-semibold mb-3">差异化策略建议</h3>
                <div className="grid grid-cols-2 gap-3">
                  {diffSuggestions.map((s, i) => {
                    const colors = s.priority === 'high' ? { bg: 'bg-red-50', border: 'border-red-300', text: 'text-red-600', label: '高优' } : s.priority === 'medium' ? { bg: 'bg-yellow-50', border: 'border-yellow-300', text: 'text-yellow-600', label: '中优' } : { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-600', label: '低优' }
                    return (
                      <div key={i} className={`bg-white rounded-xl p-4 border-l-4 ${colors.border}`}>
                        <div className="flex items-start gap-3">
                          <div className={`w-9 h-9 rounded-lg ${colors.bg} flex items-center justify-center flex-shrink-0`}>
                            <s.icon className={`w-4 h-4 ${colors.text}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-semibold text-sm">{s.title}</h4>
                              <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${colors.bg} ${colors.text}`}>{colors.label}</span>
                            </div>
                            <p className="text-xs text-gray-600 leading-relaxed">{s.desc}</p>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* Account Binding Content */}
          {activeItem === 'account-binding' && (
            <AccountBindingContent />
          )}

          {/* Smart Publish Content */}
          {activeItem === 'publish' && (
            <SmartPublishContent />
          )}

          {/* Scheduled Tasks Content */}
          {activeItem === 'scheduled-tasks' && (
            <ScheduledTasksContent />
          )}

          {/* POI Management Content */}
          {activeItem === 'poi' && (
            <POIContent />
          )}

          {/* Analytics Content */}
          {activeItem === 'analytics' && (
            <AnalyticsContent />
          )}

          {/* Business Module Content - 公域流量获客 */}
          {(activeItem === 'social-leads') && (
            <BusinessModule />
          )}

          {/* B2B Leads Module Content - B2B精准获客 */}
          {(activeItem === 'b2b-leads') && (
            <B2BLeads />
          )}

          {/* Customer Asset Center Module Content - 客户资产中心 */}
          {(activeItem === 'customer-assets') && (
            <CustomerAssetCenter />
          )}

          {/* Batch Reach Module Content - 批量触达 */}
          {(activeItem === 'batch-reach') && (
            <BatchReachModule />
          )}

          {/* Smart Clip Module Content - 智能剪辑 */}
          {(activeItem === 'smart-edit') && (
            <SmartClipContent />
          )}

          {/* Digital Human Clone Module Content - 数字人克隆 */}
          {(activeItem === 'digital-human') && (
            <DigitalHumanCloneContent />
          )}

          {/* Materials Management Module Content - 素材管理 */}
          {(activeItem === 'materials') && (
            <MaterialsManagement />
          )}

          {/* Image Generation Module Content - 图片生成 */}
          {(activeItem === 'image-gen') && (
            <ImageGenerationContent />
          )}

          {/* Video Generation Module Content - 文生视频 */}
          {(activeItem === 'sora') && (
            <VideoGenerationContent />
          )}

          {/* Copy Rewrite Module Content - 文案仿写 */}
          {(activeItem === 'ai-copywrite') && (
            <CopyRewriteContent />
          )}

          {/* Task Synthesis Module Content - 任务合成 */}
          {(activeItem === 'tasks') && (
            <TaskSynthesisContent />
          )}

          {/* DM Aggregation Module Content - 私信聚合 */}
          {(activeItem === 'dm-aggregation') && (
            <SalesCenterModule initialTab="dm-aggregation" />
          )}

          {/* Wechat Assistant Module Content - 微助手 */}
          {(activeItem === 'wechat-assistant') && (
            <SalesCenterModule initialTab="wechat-assistant" />
          )}

          {/* Sales Funnel Module Content - 销售漏斗 */}
          {(activeItem === 'funnel') && (
            <SalesCenterModule initialTab="funnel" />
          )}

          {/* AI Config Module Content - AI配置 */}
          {(activeItem === 'ai-config') && (
            <SalesCenterModule initialTab="ai-config" />
          )}

          {/* Order Management Module Content - 订单管理 */}
          {(activeItem === 'promotion') && (
            <OrderManagement />
          )}

          {/* Knowledge Advisor Module Content - 知识库管理 */}
          {(activeItem === 'knowledge-base') && (
            <KnowledgeBaseManagement />
          )}

          {/* Intelligent QA Module Content - 智能问答 */}
          {(activeItem === 'products') && (
            <IntelligentQA />
          )}

          {/* AI个微 Module Content */}
          {(activeItem === 'personal-wechat') && (
            <WechatAssistant wechatType="personal" />
          )}

          {/* AI企微 Module Content */}
          {(activeItem === 'enterprise-wechat') && (
            <WechatAssistant wechatType="enterprise" />
          )}

          {activeItem && activeItem !== 'topics' && activeItem !== 'strategy' && activeItem !== 'scripts' && activeItem !== 'competitor' && activeItem !== 'account-binding' && activeItem !== 'publish' && activeItem !== 'scheduled-tasks' && activeItem !== 'poi' && activeItem !== 'analytics' && activeItem !== 'social-leads' && activeItem !== 'b2b-leads' && activeItem !== 'customer-assets' && activeItem !== 'batch-reach' && activeItem !== 'dm-aggregation' && activeItem !== 'wechat-assistant' && activeItem !== 'personal-wechat' && activeItem !== 'enterprise-wechat' && activeItem !== 'funnel' && activeItem !== 'ai-config' && activeItem !== 'knowledge-base' && activeItem !== 'products' && activeItem !== 'smart-edit' && activeItem !== 'materials' && activeItem !== 'digital-human' && activeItem !== 'image-gen' && activeItem !== 'sora' && activeItem !== 'ai-copywrite' && activeItem !== 'tasks' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-6 bg-white rounded-2xl border border-gray-100 p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold">
                  {currentModule?.items?.find((item: any) => item.id === activeItem)?.title || '功能模块'}
                </h2>
                <button className="text-sm text-[#667eea] hover:underline">
                  查看详情
                </button>
              </div>
              <div className="bg-gray-50 rounded-xl p-8 text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[#667eea]/10 to-[#764ba2]/10 flex items-center justify-center">
                  <CurrentItemIcon className="w-8 h-8 text-[#667eea]" />
                </div>
                <p className="text-gray-500 mb-4">
                  这是「{currentModule?.items?.find((item: any) => item.id === activeItem)?.title}」功能模块
                </p>
                <button className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white font-medium hover:shadow-lg hover:shadow-purple-500/25 transition-all">
                  立即体验
                </button>
              </div>
            </motion.div>
          )}
        </main>

        {/* Footer */}
        <footer className="h-12 px-6 flex items-center justify-between border-t border-gray-200 bg-white">
          <span className="text-sm text-gray-500">数智汇客 v1.0</span>
          <div className="flex items-center gap-4">
            <button className="text-sm text-gray-500 hover:text-gray-700">帮助中心</button>
            <button className="text-sm text-gray-500 hover:text-gray-700">绑定教程</button>
          </div>
        </footer>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  return (
    <Suspense fallback={
      <div className="min-h-[100dvh] bg-[#f5f7fa] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-[#667eea] border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-500">加载中...</p>
        </div>
      </div>
    }>
      <DashboardContent />
    </Suspense>
  )
}
