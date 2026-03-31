'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  MessageCircle, Search, Bell, RefreshCw,
  Send, Phone, Mail, User, Clock, AlertCircle,
  CheckCircle2, MessageSquare,
  MoreHorizontal, Eye,
  CheckSquare, Square, Settings,
  Inbox, Users, Check
} from 'lucide-react'

// ============= Types =============
interface DMAccount {
  id: number
  name: string
  platform: string
  avatar: string
  online: boolean
  totalConversations: number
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
  tags: string[]
  expireRemind: boolean
}

interface ChatMessage {
  id: number
  type: 'customer' | 'agent'
  name: string
  avatar: string
  message: string
  time: string
}

interface QuickReply {
  id: number
  keyword: string
  content: string
  category: string
  usageCount: number
}

// ============= Mock Data =============
const dmAccounts: DMAccount[] = [
  { id: 1, name: '官方抖音号', platform: '抖音', avatar: '抖', online: true, totalConversations: 156, unreadCount: 12 },
  { id: 2, name: '官方快手号', platform: '快手', avatar: '快', online: true, totalConversations: 89, unreadCount: 5 },
  { id: 3, name: '小红书账号', platform: '小红书', avatar: '红', online: true, totalConversations: 67, unreadCount: 3 },
  { id: 4, name: '微信客服号', platform: '微信', avatar: '微', online: false, totalConversations: 234, unreadCount: 0 },
]

const dmConversations: DMConversation[] = [
  { id: 1, customerName: '张女士', customerAvatar: '张', platform: '抖音', lastMessage: '请问这个产品怎么购买？', lastTime: '2分钟前', status: '待回复', intention: '高', unread: 2, tags: ['高意向', '价格敏感'], expireRemind: true },
  { id: 2, customerName: '李先生', customerAvatar: '李', platform: '快手', lastMessage: '好的，我考虑一下', lastTime: '5分钟前', status: '跟进中', intention: '中', unread: 0, tags: ['潜在客户'], expireRemind: false },
  { id: 3, customerName: '王小姐', customerAvatar: '王', platform: '小红书', lastMessage: '已转账，请查收', lastTime: '10分钟前', status: '已成交', intention: '高', unread: 0, tags: ['已成交'], expireRemind: false },
  { id: 4, customerName: '赵先生', customerAvatar: '赵', platform: '抖音', lastMessage: '价格能不能优惠点？', lastTime: '15分钟前', status: '跟进中', intention: '中', unread: 1, tags: ['价格咨询'], expireRemind: true },
  { id: 5, customerName: '刘女士', customerAvatar: '刘', platform: '微信', lastMessage: '暂时不需要了', lastTime: '30分钟前', status: '已流失', intention: '低', unread: 0, tags: ['已流失'], expireRemind: false },
  { id: 6, customerName: '陈先生', customerAvatar: '陈', platform: '抖音', lastMessage: '效果真的好吗？', lastTime: '45分钟前', status: '待回复', intention: '高', unread: 3, tags: ['高意向', '效果咨询'], expireRemind: true },
  { id: 7, customerName: '周女士', customerAvatar: '周', platform: '快手', lastMessage: '发货要多久？', lastTime: '1小时前', status: '跟进中', intention: '中', unread: 0, tags: ['物流咨询'], expireRemind: false },
  { id: 8, customerName: '吴小姐', customerAvatar: '吴', platform: '小红书', lastMessage: '好的，明天见', lastTime: '2小时前', status: '跟进中', intention: '中', unread: 0, tags: ['潜在客户'], expireRemind: false },
]

const chatMessages: ChatMessage[] = [
  { id: 1, type: 'customer', name: '张女士', avatar: '张', message: '您好，我想咨询一下这个产品', time: '10:30' },
  { id: 2, type: 'agent', name: '客服小王', avatar: '王', message: '您好！很高兴为您服务，请问有什么可以帮助您的？', time: '10:31' },
  { id: 3, type: 'customer', name: '张女士', avatar: '张', message: '我想了解下价格和效果', time: '10:32' },
  { id: 4, type: 'agent', name: '客服小王', avatar: '王', message: '我们产品现在活动价298元，性价比很高。很多客户反馈效果不错哦~', time: '10:33' },
  { id: 5, type: 'customer', name: '张女士', avatar: '张', message: '可以优惠吗？', time: '10:34' },
]

const quickReplies: QuickReply[] = [
  { id: 1, keyword: '价格', content: '我们产品现在活动价298元，性价比很高哦~', category: '价格相关', usageCount: 156 },
  { id: 2, keyword: '优惠', content: '目前有满减活动，满500减50，可以帮你计算最优惠的方案', category: '价格相关', usageCount: 98 },
  { id: 3, keyword: '效果', content: '产品效果因人而异，大部分客户使用后反馈很不错，建议先购买体验装试试', category: '效果相关', usageCount: 134 },
  { id: 4, keyword: '发货', content: '我们48小时内发货，默认顺丰快递，大概3-5天到达', category: '物流相关', usageCount: 87 },
  { id: 5, keyword: '退货', content: '我们支持7天无理由退换货，请放心购买', category: '售后相关', usageCount: 65 },
]

const topStats = [
  { label: '待回复私信', value: 23, change: '+5', icon: MessageCircle, color: '#F59E0B' },
  { label: '今日新对话', value: 156, change: '+12', icon: Inbox, color: '#3B82F6' },
  { label: '本周成交', value: 89, change: '+18%', icon: CheckCircle2, color: '#10B981' },
  { label: '流失预警', value: 7, change: '-3', icon: AlertCircle, color: '#EF4444' },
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
      className="rounded-2xl p-4 border border-gray-200 hover:shadow-md transition-shadow flex items-center gap-4"
    >
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: `${color}15` }}
      >
        <Icon className="w-6 h-6" style={{ color }} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-gray-900">{value}</span>
          {change && (
            <span className={`text-xs font-medium px-1.5 py-0.5 rounded-full ${
              change.startsWith('+') ? 'text-green-600 bg-green-50' : 'text-red-500 bg-red-50'
            }`}>
              {change}
            </span>
          )}
        </div>
        <span className="text-sm text-gray-500">{label}</span>
      </div>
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
  }
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium ${styles[status] || 'bg-gray-100 text-gray-600'}`}>
      {status}
    </span>
  )
}

// ============= Main Component =============

export default function DMAggregation() {
  const [selectedAccount, setSelectedAccount] = useState<number>(1)
  const [selectedConversation, setSelectedConversation] = useState<number>(1)
  const [filterStatus, setFilterStatus] = useState<string>('全部')
  const [selectMode, setSelectMode] = useState(false)
  const [selectedConversations, setSelectedConversations] = useState<number[]>([])
  const [searchKeyword, setSearchKeyword] = useState('')
  const [inputMessage, setInputMessage] = useState('')

  const currentAccount = dmAccounts.find(a => a.id === selectedAccount) || dmAccounts[0]
  const currentConversation = dmConversations.find(c => c.id === selectedConversation) || dmConversations[0]

  const filteredConversations = dmConversations.filter(conv => {
    if (filterStatus !== '全部' && conv.status !== filterStatus) return false
    if (searchKeyword && !conv.customerName.includes(searchKeyword)) return false
    return true
  })

  const handleSelectConversation = (id: number) => {
    setSelectedConversations(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    )
  }

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Top Stats Cards */}
      <div className="px-6 py-4">
        <div className="grid grid-cols-4 gap-4">
          {topStats.map((stat, index) => (
            <StatCard key={stat.label} {...stat} delay={index * 0.1} />
          ))}
        </div>
      </div>

      {/* Header Search */}
      <div className="bg-white border-b border-gray-100 px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="搜索客户..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                className="pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 w-56"
              />
            </div>
            <div className="flex items-center gap-1 text-sm text-gray-500">
              <Clock className="w-4 h-4" />
              <span>平均响应 5分钟</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors">
              <Bell className="w-5 h-5 text-gray-600" />
            </button>
            <button className="p-2 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors">
              <Settings className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Account List */}
        <div className="w-56 bg-white border-r border-gray-100 flex flex-col">
          {/* Account Tabs */}
          <div className="p-3 border-b border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-gray-500">账号列表</span>
              <span className="text-xs text-green-500 flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                {dmAccounts.filter(a => a.online).length}在线
              </span>
            </div>
          </div>

          {/* Account List */}
          <div className="flex-1 overflow-auto py-2">
            {dmAccounts.map((account) => (
              <button
                key={account.id}
                onClick={() => setSelectedAccount(account.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 transition-colors ${
                  selectedAccount === account.id
                    ? 'bg-amber-50 border-r-2 border-amber-500'
                    : 'hover:bg-gray-50'
                }`}
              >
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-white text-sm font-medium ${
                  account.platform === '抖音' ? 'bg-gradient-to-br from-pink-500 to-rose-500' :
                  account.platform === '快手' ? 'bg-gradient-to-br from-purple-500 to-indigo-500' :
                  account.platform === '小红书' ? 'bg-gradient-to-br from-red-500 to-pink-500' :
                  'bg-gradient-to-br from-green-500 to-emerald-500'
                }`}>
                  {account.avatar}
                </div>
                <div className="flex-1 text-left min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-medium text-gray-900 truncate">{account.platform}</span>
                    <span className={`w-1.5 h-1.5 rounded-full ${account.online ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                  </div>
                  <div className="text-xs text-gray-500">{account.unreadCount}未读</div>
                </div>
              </button>
            ))}
          </div>

          {/* Current Account Summary */}
          <div className="p-3 border-t border-gray-100 bg-gray-50">
            <div className="text-xs text-gray-500 mb-1.5">当前账号</div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white text-xs font-medium">
                  {currentAccount.avatar}
                </div>
                <span className="text-sm font-medium text-gray-900">{currentAccount.name}</span>
              </div>
              <span className="text-xs text-gray-400">{currentAccount.totalConversations}会话</span>
            </div>
          </div>
        </div>

        {/* Middle Panel - Conversation List */}
        <div className="w-80 bg-white border-r border-gray-100 flex flex-col">
          {/* Filter Tabs */}
          <div className="p-3 border-b border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-900">会话列表</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setSelectMode(!selectMode)}
                  className={`p-1.5 rounded-lg transition-colors ${selectMode ? 'bg-amber-100 text-amber-600' : 'hover:bg-gray-100 text-gray-500'}`}
                >
                  <CheckSquare className="w-4 h-4" />
                </button>
                <button className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors text-gray-500">
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
              {['全部', '待回复', '跟进中', '已成交'].map((status) => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(status)}
                  className={`flex-1 py-1.5 rounded-md text-xs font-medium transition-all ${
                    filterStatus === status
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {/* Select Mode Actions */}
          {selectMode && selectedConversations.length > 0 && (
            <div className="px-3 py-2 bg-amber-50 border-b border-amber-100 flex items-center justify-between">
              <span className="text-xs text-amber-700">已选择 {selectedConversations.length} 项</span>
              <div className="flex gap-2">
                <button className="text-xs text-amber-600 hover:text-amber-700 font-medium">批量回复</button>
                <button className="text-xs text-amber-600 hover:text-amber-700 font-medium">归档</button>
              </div>
            </div>
          )}

          {/* Conversation List */}
          <div className="flex-1 overflow-auto">
            {filteredConversations.map((conv) => (
              <div
                key={conv.id}
                onClick={() => !selectMode && setSelectedConversation(conv.id)}
                className={`p-3 border-b border-gray-50 cursor-pointer hover:bg-gray-50 transition-colors ${
                  selectedConversation === conv.id && !selectMode ? 'bg-amber-50/50' : ''
                } ${selectMode ? 'cursor-default' : ''}`}
              >
                <div className="flex items-start gap-2.5">
                  {selectMode && (
                    <button
                      onClick={(e) => { e.stopPropagation(); handleSelectConversation(conv.id); }}
                      className="mt-0.5"
                    >
                      {selectedConversations.includes(conv.id) ? (
                        <CheckSquare className="w-4 h-4 text-amber-500" />
                      ) : (
                        <Square className="w-4 h-4 text-gray-300" />
                      )}
                    </button>
                  )}
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-medium flex-shrink-0 ${
                    conv.intention === '高' ? 'bg-gradient-to-br from-green-400 to-emerald-500' :
                    conv.intention === '中' ? 'bg-gradient-to-br from-amber-400 to-orange-500' :
                    'bg-gradient-to-br from-gray-400 to-gray-500'
                  }`}>
                    {conv.customerAvatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-sm font-medium text-gray-900">{conv.customerName}</span>
                      <div className="flex items-center gap-1.5">
                        {conv.expireRemind && (
                          <span className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-pulse" title="即将过期" />
                        )}
                        <span className="text-xs text-gray-400">{conv.lastTime}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="text-xs px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded">{conv.platform}</span>
                      <CustomerIntentBadge intention={conv.intention} />
                    </div>
                    <p className="text-xs text-gray-600 truncate">{conv.lastMessage}</p>
                  </div>
                  {conv.unread > 0 && (
                    <span className="w-4 h-4 bg-amber-500 text-white text-xs rounded-full flex items-center justify-center flex-shrink-0">
                      {conv.unread}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Panel - Chat Area */}
        <div className="flex-1 flex flex-col bg-white">
          {/* Chat Header */}
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-medium ${
                currentConversation?.intention === '高' ? 'bg-gradient-to-br from-green-400 to-emerald-500' :
                currentConversation?.intention === '中' ? 'bg-gradient-to-br from-amber-400 to-orange-500' :
                'bg-gradient-to-br from-gray-400 to-gray-500'
              }`}>
                {currentConversation?.customerAvatar}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-900">{currentConversation?.customerName}</span>
                  <StatusBadge status={currentConversation?.status || '跟进中'} />
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs text-gray-500">{currentConversation?.platform}</span>
                  <CustomerIntentBadge intention={currentConversation?.intention || '中'} />
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors" title="拨打电话">
                <Phone className="w-4 h-4 text-gray-600" />
              </button>
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors" title="发送邮件">
                <Mail className="w-4 h-4 text-gray-600" />
              </button>
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors" title="查看详情">
                <User className="w-4 h-4 text-gray-600" />
              </button>
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <MoreHorizontal className="w-4 h-4 text-gray-600" />
              </button>
            </div>
          </div>

          {/* Platform Rule Notice */}
          <div className="mx-4 mt-4 p-3 bg-amber-50 rounded-xl flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-amber-800">
              <strong>平台规则：</strong>消息{currentConversation?.platform === '抖音' ? '2小时' : '24小时'}不回复即不可回复，请及时处理
            </div>
          </div>

          {/* Customer Info Quick Access */}
          <div className="mx-4 mt-3 flex gap-2">
            <button className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 rounded-lg text-xs text-blue-700 transition-colors">
              <Eye className="w-3.5 h-3.5" />
              用户画像
            </button>
            <button className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 hover:bg-gray-100 rounded-lg text-xs text-gray-700 transition-colors">
              <Clock className="w-3.5 h-3.5" />
              历史记录
            </button>
            <button className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 hover:bg-gray-100 rounded-lg text-xs text-gray-700 transition-colors">
              <MessageSquare className="w-3.5 h-3.5" />
              沟通记录
            </button>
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

          {/* Quick Replies & Input */}
          <div className="p-4 border-t border-gray-100">
            {/* Quick Replies */}
            <div className="mb-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-gray-500">快捷回复</span>
                <button className="text-xs text-amber-600 hover:text-amber-700">管理</button>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {quickReplies.map((reply) => (
                  <button
                    key={reply.id}
                    onClick={() => setInputMessage(reply.content)}
                    className="flex-shrink-0 px-3 py-1.5 bg-gray-50 hover:bg-gray-100 rounded-lg text-xs text-gray-700 transition-colors"
                  >
                    {reply.keyword}
                  </button>
                ))}
              </div>
            </div>

            {/* Input */}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="输入回复内容..."
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
              />
              <button className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-sm font-medium flex items-center gap-2 transition-colors">
                <Send className="w-4 h-4" />
                发送
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Status Bar */}
      <div className="bg-white border-t border-gray-100 px-6 py-2.5">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5">
              <MessageCircle className="w-3.5 h-3.5" />
              今日新对话 <span className="font-medium text-gray-900">156</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5" />
              已回复 <span className="font-medium text-gray-900">133</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />
              跟进中 <span className="font-medium text-gray-900">45</span>
            </span>
            <span className="flex items-center gap-1.5 text-orange-500">
              <AlertCircle className="w-3.5 h-3.5" />
              <span className="font-medium">7</span> 条即将过期
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span>最后更新: 刚刚</span>
            <button className="p-1 hover:bg-gray-100 rounded transition-colors">
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
