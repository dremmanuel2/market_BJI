'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  MessageCircle, UserCheck, Layers, ShoppingCart, Brain,
  ChevronRight, Filter, Settings, Users,
  Send, MoreHorizontal, Phone, Mail, Clock, CheckCircle2,
  AlertCircle, TrendingUp, TrendingDown, Plus, Eye,
  MessageSquare, User, Archive, Download, RefreshCw,
  Zap, Sparkles
} from 'lucide-react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area, Legend
} from 'recharts'
import WechatAssistant from './WechatAssistant'
import SalesFunnel from './SalesFunnel'
import AIConfig from './AIConfig'

// ============= Types =============
type SalesTab = 'dm-aggregation' | 'wechat-assistant' | 'funnel' | 'promotion' | 'ai-config'

type Platform = '抖音' | '小红书' | '快手' | '视频号'

interface PlatformAccount {
  id: number
  platform: Platform
  nickname: string
  avatar: string
  online: boolean
  todayMessages: number
  unreadCount: number
}

interface DMConversation {
  id: number
  customerName: string
  customerAvatar: string
  platform: string
  lastMessage: string
  lastTime: string
  status: '待回复' | '跟进中' | '已成交' | '已流失'
  intention: '高' | '中' | '低'
  unread: number
}

interface OrderRecord {
  id: string
  customerName: string
  product: string
  amount: number
  status: '待支付' | '已支付' | '已完成' | '已退款'
  createTime: string
  platform: string
  intentSignal: string
}

interface QuickReply {
  id: number
  keyword: string
  content: string
  category: string
  usageCount: number
}

// ============= Mock Data =============
const dmStats = [
  { label: '待回复私信', value: 23, change: '+5', icon: MessageCircle, color: '#F59E0B' },
  { label: '今日新对话', value: 156, change: '+12', icon: MessageSquare, color: '#10B981' },
  { label: '本周成交', value: 89, change: '+18%', icon: CheckCircle2, color: '#3B82F6' },
  { label: '流失预警', value: 7, change: '-3', icon: AlertCircle, color: '#EF4444' },
]

const platformAccounts: PlatformAccount[] = [
  { id: 1, platform: '抖音', nickname: '美妆达人小雅', avatar: '雅', online: true, todayMessages: 89, unreadCount: 5 },
  { id: 2, platform: '抖音', nickname: '时尚潮生活', avatar: '潮', online: true, todayMessages: 56, unreadCount: 2 },
  { id: 3, platform: '小红书', nickname: '护肤笔记官方', avatar: '护', online: true, todayMessages: 34, unreadCount: 1 },
  { id: 4, platform: '快手', nickname: '数码测评君', avatar: '数', online: false, todayMessages: 23, unreadCount: 0 },
  { id: 5, platform: '视频号', nickname: '生活小妙招', avatar: '妙', online: true, todayMessages: 45, unreadCount: 3 },
]

const dmConversations: DMConversation[] = [
  { id: 1, customerName: '张女士', customerAvatar: '张', platform: '抖音', lastMessage: '请问这个产品怎么购买？', lastTime: '2分钟前', status: '待回复', intention: '高', unread: 2 },
  { id: 2, customerName: '李先生', customerAvatar: '李', platform: '快手', lastMessage: '好的，我考虑一下', lastTime: '5分钟前', status: '跟进中', intention: '中', unread: 0 },
  { id: 3, customerName: '王小姐', customerAvatar: '王', platform: '小红书', lastMessage: '已转账，请查收', lastTime: '10分钟前', status: '已成交', intention: '高', unread: 0 },
  { id: 4, customerName: '赵先生', customerAvatar: '赵', platform: '抖音', lastMessage: '价格能不能优惠点？', lastTime: '15分钟前', status: '跟进中', intention: '中', unread: 1 },
  { id: 5, customerName: '刘女士', customerAvatar: '刘', platform: '微信', lastMessage: '暂时不需要了', lastTime: '30分钟前', status: '已流失', intention: '低', unread: 0 },
]

const quickReplies: QuickReply[] = [
  { id: 1, keyword: '价格', content: '我们产品现在活动价298元，性价比很高哦~', category: '价格相关', usageCount: 156 },
  { id: 2, keyword: '优惠', content: '目前有满减活动，满500减50，可以帮你计算最优惠的方案', category: '价格相关', usageCount: 98 },
  { id: 3, keyword: '效果', content: '产品效果因人而异，大部分客户使用后反馈很不错，建议先购买体验装试试', category: '效果相关', usageCount: 134 },
  { id: 4, keyword: '发货', content: '我们48小时内发货，默认顺丰快递，大概3-5天到达', category: '物流相关', usageCount: 87 },
  { id: 5, keyword: '退货', content: '我们支持7天无理由退换货，请放心购买', category: '售后相关', usageCount: 65 },
]

const chatMessages = [
  { id: 1, type: 'customer' as const, name: '张女士', avatar: '张', message: '您好，我想咨询一下这个产品', time: '10:30' },
  { id: 2, type: 'agent' as const, name: '客服小王', avatar: '王', message: '您好！很高兴为您服务，请问有什么可以帮助您的？', time: '10:31' },
  { id: 3, type: 'customer' as const, name: '张女士', avatar: '张', message: '我想了解下价格和效果', time: '10:32' },
  { id: 4, type: 'agent' as const, name: '客服小王', avatar: '王', message: '我们产品现在活动价298元，性价比很高。很多客户反馈效果不错哦~', time: '10:33' },
  { id: 5, type: 'customer' as const, name: '张女士', avatar: '张', message: '可以优惠吗？', time: '10:34' },
]


const orderRecords: OrderRecord[] = [
  { id: 'ORD2026033001', customerName: '张女士', product: 'AI智能营销套餐', amount: 2980, status: '已支付', createTime: '2026-03-30 10:30', platform: '抖音', intentSignal: '高意向信号' },
  { id: 'ORD2026033002', customerName: '李先生', product: '基础版服务', amount: 980, status: '待支付', createTime: '2026-03-30 09:15', platform: '快手', intentSignal: '价格咨询' },
  { id: 'ORD2026033003', customerName: '王小姐', product: '高级版套餐', amount: 5980, status: '已完成', createTime: '2026-03-29 16:45', platform: '小红书', intentSignal: '已砍价' },
  { id: 'ORD2026033004', customerName: '赵先生', product: 'AI智能营销套餐', amount: 2980, status: '已退款', createTime: '2026-03-29 14:20', platform: '抖音', intentSignal: '犹豫期' },
  { id: 'ORD2026033005', customerName: '刘女士', product: '企业定制版', amount: 15800, status: '已支付', createTime: '2026-03-29 11:00', platform: '微信', intentSignal: '高意向信号' },
]

const orderTrendData = [
  { date: '周一', 订单数: 12, 金额: 35800, 转化率: 8.5 },
  { date: '周二', 订单数: 18, 金额: 52600, 转化率: 9.2 },
  { date: '周三', 订单数: 15, 金额: 44200, 转化率: 8.8 },
  { date: '周四', 订单数: 22, 金额: 65800, 转化率: 10.1 },
  { date: '周五', 订单数: 28, 金额: 82400, 转化率: 11.5 },
  { date: '周六', 订单数: 25, 金额: 73800, 转化率: 10.8 },
  { date: '周日', 订单数: 20, 金额: 59200, 转化率: 9.6 },
]

// ============= Sub Components =============

function StatCard({ label, value, change, icon: Icon, color, delay = 0 }: {
  label: string
  value: string | number
  change?: string
  icon: React.ElementType
  color: string
  delay?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.3 }}
      className="bg-white rounded-2xl p-5 border border-gray-100 hover:shadow-md transition-shadow"
    >
      <div className="flex items-center justify-between mb-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: `${color}15` }}
        >
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
        {change && (
          <span className={`text-xs font-medium px-2 py-1 rounded-full ${
            change.startsWith('+') ? 'text-green-600 bg-green-50' : 'text-red-500 bg-red-50'
          }`}>
            {change}
          </span>
        )}
      </div>
      <div className="text-2xl font-bold text-gray-900 mb-1">{value}</div>
      <div className="text-sm text-gray-500">{label}</div>
    </motion.div>
  )
}

function CustomerIntentBadge({ intention }: { intention: '高' | '中' | '低' }) {
  const colors = {
    高: 'bg-green-100 text-green-700',
    中: 'bg-yellow-100 text-yellow-700',
    低: 'bg-gray-100 text-gray-600'
  }
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium ${colors[intention]}`}>
      {intention}意向
    </span>
  )
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    '待回复': 'bg-orange-100 text-orange-700',
    '跟进中': 'bg-blue-100 text-blue-700',
    '已成交': 'bg-green-100 text-green-700',
    '已流失': 'bg-gray-100 text-gray-600',
    '待支付': 'bg-yellow-100 text-yellow-700',
    '已支付': 'bg-green-100 text-green-700',
    '已完成': 'bg-green-100 text-green-700',
    '已退款': 'bg-red-100 text-red-700',
  }
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium ${styles[status] || 'bg-gray-100 text-gray-600'}`}>
      {status}
    </span>
  )
}

// ============= Main Component =============

interface SalesCenterModuleProps {
  initialTab?: SalesTab
}

export default function SalesCenterModule({ initialTab = 'dm-aggregation' }: SalesCenterModuleProps) {
  const [activeTab] = useState<SalesTab>(initialTab)
  const [selectedConversation, setSelectedConversation] = useState<number | null>(1)
  const [selectedAccount, setSelectedAccount] = useState<number>(1)
  const [autoChatEnabled, setAutoChatEnabled] = useState(false)
  const [aiAssistEnabled, setAiAssistEnabled] = useState(true)

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        <AnimatePresence mode="wait">
          {activeTab === 'dm-aggregation' && (
            <motion.div
              key="dm-aggregation"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col flex-1"
            >
              {/* Stats */}
              <div className="grid grid-cols-4 gap-4 mb-6">
                {dmStats.map((stat, index) => (
                  <StatCard key={stat.label} {...stat} delay={index * 0.1} />
                ))}
              </div>

              {/* Main Content */}
              <div className="flex-1 bg-white rounded-2xl border border-gray-100 overflow-hidden flex">
                {/* Account List Sidebar */}
                <div className="w-64 border-r border-gray-100 flex flex-col">
                  <div className="p-4 border-b border-gray-100">
                    <h3 className="font-semibold text-gray-900 mb-3">账号列表</h3>
                    <div className="space-y-2">
                      {platformAccounts.map((account) => (
                        <div
                          key={account.id}
                          onClick={() => setSelectedAccount(account.id)}
                          className={`p-3 rounded-xl cursor-pointer transition-all ${
                            selectedAccount === account.id
                              ? 'bg-amber-50 border border-amber-200'
                              : 'hover:bg-gray-50'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-medium ${
                              account.platform === '抖音' ? 'bg-gradient-to-br from-rose-500 to-pink-500' :
                              account.platform === '小红书' ? 'bg-gradient-to-br from-red-500 to-rose-500' :
                              account.platform === '快手' ? 'bg-gradient-to-br from-purple-500 to-indigo-500' :
                              'bg-gradient-to-br from-blue-500 to-cyan-500'
                            }`}>
                              {account.avatar}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-gray-900 text-sm truncate">{account.nickname}</span>
                                <span className={`w-2 h-2 rounded-full ${account.online ? 'bg-green-500' : 'bg-gray-300'}`} />
                              </div>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-xs text-gray-500">{account.platform}</span>
                                {account.unreadCount > 0 && (
                                  <span className="px-1.5 py-0.5 bg-amber-500 text-white text-xs rounded-full">
                                    {account.unreadCount}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
                            <span>今日消息 {account.todayMessages}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Conversation List */}
                <div className="w-72 border-r border-gray-100 flex flex-col">
                  <div className="p-4 border-b border-gray-100">
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-medium text-gray-900">会话列表</span>
                      <span className="text-xs text-gray-500">共 {dmConversations.length} 个</span>
                    </div>
                    <div className="flex gap-2">
                      <button className="flex-1 py-1.5 bg-amber-50 text-amber-700 rounded-lg text-xs font-medium">全部</button>
                      <button className="flex-1 py-1.5 bg-gray-50 text-gray-600 rounded-lg text-xs font-medium">待回复</button>
                      <button className="flex-1 py-1.5 bg-gray-50 text-gray-600 rounded-lg text-xs font-medium">跟进中</button>
                    </div>
                  </div>
                  <div className="flex-1 overflow-auto">
                    {dmConversations.map((conv) => (
                      <div
                        key={conv.id}
                        onClick={() => setSelectedConversation(conv.id)}
                        className={`p-4 border-b border-gray-50 cursor-pointer hover:bg-gray-50 transition-colors ${
                          selectedConversation === conv.id ? 'bg-amber-50/50' : ''
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-medium">
                            {conv.customerAvatar}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-medium text-gray-900">{conv.customerName}</span>
                              <span className="text-xs text-gray-400">{conv.lastTime}</span>
                            </div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xs text-gray-500">{conv.platform}</span>
                              <CustomerIntentBadge intention={conv.intention} />
                            </div>
                            <p className="text-sm text-gray-600 truncate">{conv.lastMessage}</p>
                          </div>
                          {conv.unread > 0 && (
                            <span className="w-5 h-5 bg-amber-500 text-white text-xs rounded-full flex items-center justify-center">
                              {conv.unread}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Chat Area */}
                <div className="flex-1 flex flex-col">
                  <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-medium">
                        {dmConversations.find(c => c.id === selectedConversation)?.customerAvatar}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">
                          {dmConversations.find(c => c.id === selectedConversation)?.customerName}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500">
                            {dmConversations.find(c => c.id === selectedConversation)?.platform}
                          </span>
                          <CustomerIntentBadge intention={dmConversations.find(c => c.id === selectedConversation)?.intention || '中'} />
                          <StatusBadge status={dmConversations.find(c => c.id === selectedConversation)?.status || '跟进中'} />
                        </div>
                      </div>
                    </div>

                    {/* AI Controls */}
                    <div className="flex items-center gap-3">
                      {/* Auto Chat Toggle */}
                      <div className="flex items-center gap-2 bg-gray-100 px-3 py-1.5 rounded-lg">
                        <Zap className={`w-4 h-4 ${autoChatEnabled ? 'text-green-500' : 'text-gray-400'}`} />
                        <span className="text-xs font-medium text-gray-600">自动聊天</span>
                        <button
                          onClick={() => setAutoChatEnabled(!autoChatEnabled)}
                          className={`w-9 h-5 rounded-full transition-colors relative ${
                            autoChatEnabled ? 'bg-green-500' : 'bg-gray-300'
                          }`}
                        >
                          <div className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-transform ${
                            autoChatEnabled ? 'translate-x-4.5' : 'translate-x-0.5'
                          }`} />
                        </button>
                      </div>

                      {/* AI Assist Toggle */}
                      <div className="flex items-center gap-2 bg-purple-50 px-3 py-1.5 rounded-lg">
                        <Brain className={`w-4 h-4 ${aiAssistEnabled ? 'text-purple-500' : 'text-gray-400'}`} />
                        <span className="text-xs font-medium text-purple-600">AI辅助</span>
                        <button
                          onClick={() => setAiAssistEnabled(!aiAssistEnabled)}
                          className={`w-9 h-5 rounded-full transition-colors relative ${
                            aiAssistEnabled ? 'bg-purple-500' : 'bg-gray-300'
                          }`}
                        >
                          <div className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-transform ${
                            aiAssistEnabled ? 'translate-x-4.5' : 'translate-x-0.5'
                          }`} />
                        </button>
                      </div>

                      <div className="flex items-center gap-1">
                        <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                          <Phone className="w-4 h-4 text-gray-600" />
                        </button>
                        <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                          <Mail className="w-4 h-4 text-gray-600" />
                        </button>
                        <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                          <User className="w-4 h-4 text-gray-600" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* AI Suggestions Panel */}
                  {aiAssistEnabled && (
                    <div className="mx-4 mt-4 p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-100">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-purple-600" />
                          <span className="text-xs font-medium text-purple-700">AI销售助手</span>
                        </div>
                        <span className="text-xs text-gray-500">根据客户画像智能推荐</span>
                      </div>
                      <div className="flex gap-2">
                        <button className="flex-1 p-2.5 bg-white hover:bg-gray-50 rounded-xl text-left transition-colors shadow-sm">
                          <div className="text-xs text-gray-500 mb-1">推荐回复</div>
                          <div className="text-sm text-gray-800">好的，我这边帮您查一下库存情况</div>
                        </button>
                        <button className="flex-1 p-2.5 bg-white hover:bg-gray-50 rounded-xl text-left transition-colors shadow-sm">
                          <div className="text-xs text-gray-500 mb-1">促单话术</div>
                          <div className="text-sm text-gray-800">目前活动价298元，错过可惜哦~</div>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Platform Rule Notice */}
                  <div className="mx-4 mt-4 p-3 bg-amber-50 rounded-xl flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-amber-800">
                      <strong>平台规则提示：</strong>消息2小时不回复即不可回复，请及时处理客户咨询
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-auto p-4 space-y-4">
                    {chatMessages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex gap-3 ${msg.type === 'agent' ? 'flex-row-reverse' : ''}`}
                      >
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium ${
                          msg.type === 'agent' ? 'bg-gradient-to-br from-amber-400 to-orange-500' : 'bg-gradient-to-br from-gray-400 to-gray-500'
                        }`}>
                          {msg.avatar}
                        </div>
                        <div className={`max-w-[70%] ${msg.type === 'agent' ? 'text-right' : ''}`}>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs text-gray-500">{msg.name}</span>
                            <span className="text-xs text-gray-400">{msg.time}</span>
                          </div>
                          <div className={`inline-block p-3 rounded-2xl text-sm ${
                            msg.type === 'agent'
                              ? 'bg-amber-500 text-white rounded-tr-sm'
                              : 'bg-gray-100 text-gray-800 rounded-tl-sm'
                          }`}>
                            {msg.message}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Quick Replies */}
                  <div className="p-4 border-t border-gray-100">
                    <div className="mb-3">
                      <span className="text-xs text-gray-500 mb-2 block">快捷回复</span>
                      <div className="flex gap-2 overflow-x-auto pb-2">
                        {quickReplies.slice(0, 4).map((reply) => (
                          <button
                            key={reply.id}
                            className="flex-shrink-0 px-3 py-1.5 bg-gray-50 hover:bg-gray-100 rounded-lg text-xs text-gray-700 transition-colors"
                          >
                            {reply.keyword}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="输入回复内容..."
                        className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                      />
                      <button className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-sm font-medium flex items-center gap-2 transition-colors">
                        <Send className="w-4 h-4" />
                        发送
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'wechat-assistant' && (
            <motion.div
              key="wechat-assistant"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col flex-1"
            >
              <WechatAssistant />
            </motion.div>
          )}

          {activeTab === 'funnel' && (
            <motion.div
              key="funnel"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col flex-1"
            >
              <SalesFunnel />
            </motion.div>
          )}

          {activeTab === 'promotion' && (
            <motion.div
              key="promotion"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col flex-1"
            >
              {/* Stats */}
              <div className="grid grid-cols-4 gap-4 mb-6">
                <StatCard label="今日订单" value="28" change="+15" icon={ShoppingCart} color="#F59E0B" delay={0} />
                <StatCard label="今日销售额" value="¥82,400" change="+23.5%" icon={TrendingUp} color="#10B981" delay={0.1} />
                <StatCard label="待支付" value="5" change="-2" icon={Clock} color="#EF4444" delay={0.2} />
                <StatCard label="转化率" value="11.5%" change="+1.2%" icon={TrendingUp} color="#3B82F6" delay={0.3} />
              </div>

              <div className="grid grid-cols-3 gap-6">
                {/* Order Trend */}
                <div className="col-span-2 bg-white rounded-2xl border border-gray-100 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-semibold text-gray-900">订单趋势</h3>
                    <div className="flex gap-2">
                      <button className="px-3 py-1.5 bg-amber-50 text-amber-700 rounded-lg text-xs font-medium">近7天</button>
                      <button className="px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg text-xs font-medium">近30天</button>
                    </div>
                  </div>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={orderTrendData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                        <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#9ca3af" />
                        <YAxis tick={{ fontSize: 12 }} stroke="#9ca3af" />
                        <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }} />
                        <Legend />
                        <Line type="monotone" dataKey="订单数" stroke="#F59E0B" strokeWidth={2} dot={{ fill: '#F59E0B', strokeWidth: 2 }} />
                        <Line type="monotone" dataKey="转化率" stroke="#10B981" strokeWidth={2} dot={{ fill: '#10B981', strokeWidth: 2 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Order Status Distribution */}
                <div className="bg-white rounded-2xl border border-gray-100 p-6">
                  <h3 className="font-semibold text-gray-900 mb-6">订单状态分布</h3>
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={[
                            { name: '已完成', value: 65, color: '#10B981' },
                            { name: '已支付', value: 20, color: '#3B82F6' },
                            { name: '待支付', value: 10, color: '#F59E0B' },
                            { name: '已退款', value: 5, color: '#EF4444' },
                          ]}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={70}
                          dataKey="value"
                          nameKey="name"
                        >
                          {[
                            { name: '已完成', value: 65, color: '#10B981' },
                            { name: '已支付', value: 20, color: '#3B82F6' },
                            { name: '待支付', value: 10, color: '#F59E0B' },
                            { name: '已退款', value: 5, color: '#EF4444' },
                          ].map((entry, index) => (
                            <Cell key={index} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-2 gap-3 mt-4">
                    {[
                      { name: '已完成', color: '#10B981' },
                      { name: '已支付', color: '#3B82F6' },
                      { name: '待支付', color: '#F59E0B' },
                      { name: '已退款', color: '#EF4444' },
                    ].map((item) => (
                      <div key={item.name} className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                        <span className="text-xs text-gray-600">{item.name}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Order List */}
                <div className="col-span-3 bg-white rounded-2xl border border-gray-100 overflow-hidden">
                  <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                    <h3 className="font-semibold text-gray-900">订单列表</h3>
                    <div className="flex gap-2">
                      <button className="px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg text-xs font-medium flex items-center gap-1">
                        <Download className="w-3 h-3" />
                        导出
                      </button>
                      <button className="px-3 py-1.5 bg-amber-50 text-amber-700 rounded-lg text-xs font-medium flex items-center gap-1">
                        <RefreshCw className="w-3 h-3" />
                        刷新
                      </button>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">订单号</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">客户</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">产品</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">金额</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">意向信号</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">时间</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {orderRecords.map((order) => (
                          <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-600">{order.id}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{order.customerName}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{order.product}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">¥{order.amount.toLocaleString()}</td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <StatusBadge status={order.status} />
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className="px-2 py-1 bg-green-50 text-green-700 text-xs rounded-lg">{order.intentSignal}</span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{order.createTime}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'ai-config' && (
            <motion.div
              key="ai-config"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col flex-1"
            >
              <AIConfig />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
