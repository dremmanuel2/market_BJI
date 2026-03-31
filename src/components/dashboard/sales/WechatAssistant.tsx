'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  MessageSquare, Search, Bell, Settings, Send, Phone, Mail,
  Clock, AlertCircle, CheckCircle2, MoreHorizontal, Eye,
  User, RefreshCw, Zap, Brain, Sparkles, Package, ChevronRight,
  MessageCircle, Users, Check, Plus, Filter, Archive, Star,
  ChevronDown, Info, BookOpen, BarChart3, Workflow, X,
  Copy, ThumbsUp, Handshake, TrendingUp, UserCircle, Building2
} from 'lucide-react'

// ============= Types =============
type WechatType = 'personal' | 'enterprise'
type WechatTab = 'personal' | 'enterprise'

interface WechatAccount {
  id: number
  name: string
  type: WechatType
  avatar: string
  online: boolean
  totalConversations: number
  unreadCount: number
  todayConversations: number
  responseRate: number
}

interface Conversation {
  id: number
  accountId: number
  customerName: string
  customerAvatar: string
  customerPhone?: string
  customerWechat?: string
  lastMessage: string
  lastTime: string
  status: '待回复' | '跟进中' | '已成交' | '已流失'
  intention: '高' | '中' | '低'
  unread: number
  tags: string[]
  source: string
  products?: string[]
  interactionCount: number
  lastInteraction?: string
}

interface ChatMessage {
  id: number
  type: 'customer' | 'agent' | 'ai'
  name: string
  avatar: string
  message: string
  time: string
  isAI?: boolean
}

interface QuickReply {
  id: number
  keyword: string
  content: string
  category: string
  usageCount: number
  effectScore: number
}

interface ProductRecommendation {
  id: number
  name: string
  price: number
  reason: string
  matchScore: number
}

interface CustomerProfile {
  name: string
  avatar: string
  phone: string
  wechat: string
  source: string
  tags: string[]
  intention: '高' | '中' | '低'
  followUpCount: number
  totalSpent: number
  lastContact: string
  interests: string[]
  purchaseHistory: { product: string; date: string; amount: number }[]
}

// ============= Mock Data =============
const wechatAccounts: WechatAccount[] = [
  { id: 1, name: '官方客服01', type: 'enterprise', avatar: '企', online: true, totalConversations: 156, unreadCount: 5, todayConversations: 23, responseRate: 98.5 },
  { id: 2, name: '官方客服02', type: 'enterprise', avatar: '企', online: true, totalConversations: 89, unreadCount: 2, todayConversations: 15, responseRate: 97.2 },
  { id: 3, name: '销售小王', type: 'personal', avatar: '王', online: true, totalConversations: 234, unreadCount: 8, todayConversations: 31, responseRate: 95.8 },
  { id: 4, name: '销售小李', type: 'personal', avatar: '李', online: false, totalConversations: 178, unreadCount: 0, todayConversations: 12, responseRate: 96.5 },
]

const conversations: Conversation[] = [
  { id: 1, accountId: 1, customerName: '张女士', customerAvatar: '张', customerPhone: '138****5678', lastMessage: '产品效果怎么样？', lastTime: '刚刚', status: '待回复', intention: '高', unread: 2, tags: ['高意向', '价格敏感'], source: '抖音', products: ['AI智能营销套餐', '基础版服务'], interactionCount: 5, lastInteraction: '2026-03-31' },
  { id: 2, accountId: 1, customerName: '李先生', customerAvatar: '李', lastMessage: '好的，明天见', lastTime: '10分钟前', status: '跟进中', intention: '中', unread: 0, tags: ['潜在客户'], source: '快手', interactionCount: 3 },
  { id: 3, accountId: 1, customerName: '王小姐', customerAvatar: '王', lastMessage: '请问有优惠吗？', lastTime: '30分钟前', status: '跟进中', intention: '高', unread: 1, tags: ['价格咨询', '高意向'], source: '小红书', products: ['高级版套餐'], interactionCount: 8 },
  { id: 4, accountId: 1, customerName: '赵先生', customerAvatar: '赵', lastMessage: '已购买，期待收到', lastTime: '1小时前', status: '已成交', intention: '高', unread: 0, tags: ['已成交'], source: '抖音', products: ['AI智能营销套餐'], interactionCount: 12, lastInteraction: '2026-03-30' },
  { id: 5, accountId: 2, customerName: '刘女士', customerAvatar: '刘', lastMessage: '暂时不需要了', lastTime: '2小时前', status: '已流失', intention: '低', unread: 0, tags: ['已流失'], source: '微信', interactionCount: 2 },
  { id: 6, accountId: 2, customerName: '陈先生', customerAvatar: '陈', lastMessage: '效果真的好吗？', lastTime: '3小时前', status: '待回复', intention: '高', unread: 3, tags: ['效果咨询', '高意向'], source: '抖音', interactionCount: 4 },
  { id: 7, accountId: 3, customerName: '周女士', customerAvatar: '周', lastMessage: '发货要多久？', lastTime: '1天前', status: '跟进中', intention: '中', unread: 0, tags: ['物流咨询'], source: '快手', interactionCount: 6 },
  { id: 8, accountId: 3, customerName: '吴小姐', customerAvatar: '吴', lastMessage: '好的，明天见', lastTime: '1天前', status: '跟进中', intention: '中', unread: 0, tags: ['潜在客户'], source: '小红书', interactionCount: 3 },
]

const chatMessages: ChatMessage[] = [
  { id: 1, type: 'customer', name: '张女士', avatar: '张', message: '您好，我想咨询一下这个产品', time: '10:30' },
  { id: 2, type: 'agent', name: '客服小王', avatar: '王', message: '您好！很高兴为您服务，请问有什么可以帮助您的？', time: '10:31' },
  { id: 3, type: 'customer', name: '张女士', avatar: '张', message: '我想了解下价格和效果', time: '10:32' },
  { id: 4, type: 'ai', name: 'AI助手', avatar: '智', message: '根据客户画像，推荐回复：产品效果很好，很多客户反馈不错~', time: '10:32', isAI: true },
  { id: 5, type: 'agent', name: '客服小王', avatar: '王', message: '我们产品现在活动价298元，性价比很高。很多客户反馈效果不错哦~', time: '10:33' },
  { id: 6, type: 'customer', name: '张女士', avatar: '张', message: '可以优惠吗？', time: '10:34' },
]

const quickReplies: QuickReply[] = [
  { id: 1, keyword: '价格', content: '我们产品现在活动价298元，性价比很高哦~', category: '价格相关', usageCount: 156, effectScore: 4.8 },
  { id: 2, keyword: '优惠', content: '目前有满减活动，满500减50，可以帮你计算最优惠的方案', category: '价格相关', usageCount: 98, effectScore: 4.6 },
  { id: 3, keyword: '效果', content: '产品效果因人而异，大部分客户使用后反馈很不错，建议先购买体验装试试', category: '效果相关', usageCount: 134, effectScore: 4.7 },
  { id: 4, keyword: '发货', content: '我们48小时内发货，默认顺丰快递，大概3-5天到达', category: '物流相关', usageCount: 87, effectScore: 4.5 },
  { id: 5, keyword: '退货', content: '我们支持7天无理由退换货，请放心购买', category: '售后相关', usageCount: 65, effectScore: 4.9 },
  { id: 6, keyword: '催单', content: '您好，考虑得怎么样了？目前库存紧张，喜欢的话可以尽快下单哦~', category: '催单话术', usageCount: 45, effectScore: 4.3 },
]

const productRecommendations: ProductRecommendation[] = [
  { id: 1, name: 'AI智能营销套餐', price: 2980, reason: '客户多次询问效果，高意向，推荐高客单价产品', matchScore: 95 },
  { id: 2, name: '基础版服务', price: 980, reason: '适合初次接触，可作为入门产品', matchScore: 75 },
]

const customerProfile: CustomerProfile = {
  name: '张女士',
  avatar: '张',
  phone: '138****5678',
  wechat: 'zhang***',
  source: '抖音',
  tags: ['高意向', '价格敏感', '二次咨询'],
  intention: '高',
  followUpCount: 5,
  totalSpent: 0,
  lastContact: '2026-03-31 10:34',
  interests: ['AI营销', '自动化工具', '私域运营'],
  purchaseHistory: [],
}

// ============= Sub Components =============

function CustomerIntentBadge({ intention }: { intention: '高' | '中' | '低' }) {
  const colors = { 高: 'bg-green-100 text-green-700', 中: 'bg-yellow-100 text-yellow-700', 低: 'bg-gray-100 text-gray-600' }
  return <span className={`px-2 py-0.5 rounded text-xs font-medium ${colors[intention]}`}>{intention}意向</span>
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    '待回复': 'bg-orange-100 text-orange-700',
    '跟进中': 'bg-blue-100 text-blue-700',
    '已成交': 'bg-green-100 text-green-700',
    '已流失': 'bg-gray-100 text-gray-600',
  }
  return <span className={`px-2 py-0.5 rounded text-xs font-medium ${styles[status] || 'bg-gray-100 text-gray-600'}`}>{status}</span>
}

function AISuggestionBadge() {
  return (
    <span className="px-2 py-0.5 bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 rounded text-xs font-medium flex items-center gap-1">
      <Sparkles className="w-3 h-3" />
      AI推荐
    </span>
  )
}

// ============= Main Component =============

export default function WechatAssistant({ wechatType = 'personal' }: { wechatType?: WechatType }) {
  const [activeTab, setActiveTab] = useState<WechatTab>(wechatType)
  const [selectedAccount, setSelectedAccount] = useState<number | null>(null)
  const [selectedConversation, setSelectedConversation] = useState<number | null>(1)
  const [autoChatEnabled, setAutoChatEnabled] = useState(false)
  const [aiAssistEnabled, setAiAssistEnabled] = useState(true)
  const [inputMessage, setInputMessage] = useState('')
  const [searchKeyword, setSearchKeyword] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('全部')
  const [showCustomerProfile, setShowCustomerProfile] = useState(true)
  const [inputText, setInputText] = useState('')

  const filteredAccounts = wechatAccounts.filter(a => a.type === activeTab)
  const currentAccount = wechatAccounts.find(a => a.id === selectedAccount) || filteredAccounts[0]
  const currentConversation = conversations.find(c => c.id === selectedConversation)

  const filteredConversations = conversations.filter(conv => {
    if (selectedAccount && conv.accountId !== selectedAccount) return false
    if (filterStatus !== '全部' && conv.status !== filterStatus) return false
    if (searchKeyword && !conv.customerName.includes(searchKeyword)) return false
    return true
  })

  const handleSendMessage = () => {
    if (!inputText.trim()) return
    setInputText('')
  }

  const title = activeTab === 'personal' ? 'AI个微' : 'AI企微'

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Top Header */}
      <div className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="flex items-center justify-between">
          {/* AI个微/AI企微 Tab Switcher */}
          <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('personal')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'personal'
                  ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <UserCircle className="w-4 h-4" />
              AI个微
            </button>
            <button
              onClick={() => setActiveTab('enterprise')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'enterprise'
                  ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Building2 className="w-4 h-4" />
              AI企微
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="搜索客户..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                className="pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 w-56"
              />
            </div>
            <button className="p-2 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors">
              <Bell className="w-5 h-5 text-gray-600" />
            </button>
            <button className="p-2 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors">
              <Settings className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Account List */}
        <div className="w-64 bg-white border-r border-gray-100 flex flex-col">
          <div className="p-3 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-gray-500">账号列表</span>
              <button className="p-1 hover:bg-gray-100 rounded transition-colors">
                <Plus className="w-4 h-4 text-gray-400" />
              </button>
            </div>
          </div>

          {/* Account List */}
          <div className="flex-1 overflow-auto py-2">
            {filteredAccounts.map((account) => (
              <button
                key={account.id}
                onClick={() => setSelectedAccount(account.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 transition-colors ${
                  selectedAccount === account.id
                    ? activeTab === 'personal'
                      ? 'bg-green-50 border-r-2 border-green-500'
                      : 'bg-blue-50 border-r-2 border-blue-500'
                    : 'hover:bg-gray-50'
                }`}
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white text-sm font-medium ${
                  account.type === 'enterprise'
                    ? 'bg-gradient-to-br from-blue-500 to-indigo-500'
                    : 'bg-gradient-to-br from-green-500 to-emerald-500'
                }`}>
                  {account.avatar}
                </div>
                <div className="flex-1 text-left min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-medium text-gray-900 truncate">{account.name}</span>
                    <span className={`w-1.5 h-1.5 rounded-full ${account.online ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                  </div>
                  <div className="text-xs text-gray-500">{account.unreadCount}未读</div>
                </div>
              </button>
            ))}
          </div>

          {/* Current Account Summary */}
          {currentAccount && (
            <div className="p-3 border-t border-gray-100 bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-medium ${
                    currentAccount.type === 'enterprise'
                      ? 'bg-gradient-to-br from-blue-500 to-indigo-500'
                      : 'bg-gradient-to-br from-green-500 to-emerald-500'
                  }`}>
                    {currentAccount.avatar}
                  </div>
                  <span className="text-sm font-medium text-gray-900">{currentAccount.name}</span>
                </div>
                <span className="text-xs text-gray-400">{currentAccount.totalConversations}会话</span>
              </div>
            </div>
          )}
        </div>

        {/* Middle Panel - Conversation List & Chat */}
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
                  <CustomerIntentBadge intention={currentConversation?.intention || '中'} />
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs text-gray-500">{currentConversation?.source}</span>
                  <span className="text-xs text-gray-400">·</span>
                  <span className="text-xs text-gray-500">{currentConversation?.lastTime}</span>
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
                  }`}></div>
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
                  }`}></div>
                </button>
              </div>

              <div className="flex items-center gap-1">
                <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors" title="拨打电话">
                  <Phone className="w-4 h-4 text-gray-600" />
                </button>
                <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors" title="发送邮件">
                  <Mail className="w-4 h-4 text-gray-600" />
                </button>
                <button
                  onClick={() => setShowCustomerProfile(!showCustomerProfile)}
                  className={`p-2 rounded-lg transition-colors ${showCustomerProfile ? 'bg-purple-50' : 'hover:bg-gray-100'}`}
                  title="客户画像"
                >
                  <User className={`w-4 h-4 ${showCustomerProfile ? 'text-purple-600' : 'text-gray-600'}`} />
                </button>
                <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <MoreHorizontal className="w-4 h-4 text-gray-600" />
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
                <div className="flex items-center gap-1">
                  {currentConversation?.tags.slice(0, 2).map((tag, i) => (
                    <span key={i} className="px-2 py-0.5 bg-white/80 text-purple-600 text-xs rounded-full">{tag}</span>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <button className="flex-1 p-2.5 bg-white hover:bg-gray-50 rounded-xl text-left transition-colors shadow-sm">
                  <div className="text-xs text-gray-500 mb-1">推荐回复</div>
                  <div className="text-sm text-gray-800">好的，我这边帮您查一下库存情况</div>
                </button>
                <button className="flex-1 p-2.5 bg-white hover:bg-gray-50 rounded-xl text-left transition-colors shadow-sm">
                  <div className="text-xs text-gray-500 mb-1">效果咨询</div>
                  <div className="text-sm text-gray-800">产品效果很好，很多客户反馈不错</div>
                </button>
              </div>
            </div>
          )}

          {/* Product Recommendations */}
          <div className="mx-4 mt-3 p-3 bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl border border-amber-100">
            <div className="flex items-center gap-2 mb-2">
              <Package className="w-4 h-4 text-amber-600" />
              <span className="text-xs font-medium text-amber-700">产品推荐</span>
              <span className="text-xs text-amber-600">基于客户需求智能匹配</span>
            </div>
            <div className="flex gap-2">
              {productRecommendations.map((product) => (
                <button
                  key={product.id}
                  className="flex-1 p-2.5 bg-white hover:bg-gray-50 rounded-xl text-left transition-colors shadow-sm"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-900">{product.name}</span>
                    <span className="text-xs px-1.5 py-0.5 bg-green-100 text-green-700 rounded">{product.matchScore}%匹配</span>
                  </div>
                  <div className="text-xs text-gray-500 mb-1">{product.reason}</div>
                  <div className="text-sm font-bold text-amber-600">¥{product.price.toLocaleString()}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Quick Access Buttons */}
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
            <button className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 hover:bg-gray-100 rounded-lg text-xs text-gray-700 transition-colors">
              <BarChart3 className="w-3.5 h-3.5" />
              行为分析
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-auto p-4 space-y-4">
            {chatMessages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${msg.type === 'agent' ? 'flex-row-reverse' : ''}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium ${
                  msg.type === 'ai' ? 'bg-gradient-to-br from-purple-500 to-pink-500' :
                  msg.type === 'agent' ? 'bg-gradient-to-br from-green-500 to-emerald-500' :
                  'bg-gradient-to-br from-gray-400 to-gray-500'
                }`}>
                  {msg.avatar}
                </div>
                <div className={`max-w-[70%] ${msg.type === 'agent' ? 'text-right' : ''}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs text-gray-500">{msg.name}</span>
                    {msg.isAI && <AISuggestionBadge />}
                    <span className="text-xs text-gray-400">{msg.time}</span>
                  </div>
                  <div className={`inline-block p-3 rounded-2xl text-sm ${
                    msg.type === 'ai' ? 'bg-gradient-to-r from-purple-100 to-pink-100 text-purple-800' :
                    msg.type === 'agent' ? 'bg-green-500 text-white rounded-tr-sm' :
                    'bg-gray-100 text-gray-800 rounded-tl-sm'
                  }`}>
                    {msg.message}
                  </div>
                  {msg.type === 'ai' && !autoChatEnabled && (
                    <div className="flex items-center gap-2 mt-2 justify-end">
                      <button className="flex items-center gap-1 px-2 py-1 bg-white hover:bg-gray-50 rounded-lg text-xs text-gray-600 transition-colors shadow-sm">
                        <Copy className="w-3 h-3" />
                        复制
                      </button>
                      <button className="flex items-center gap-1 px-2 py-1 bg-green-500 hover:bg-green-600 text-white rounded-lg text-xs transition-colors shadow-sm">
                        <ThumbsUp className="w-3 h-3" />
                        使用
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Quick Replies */}
          <div className="p-4 border-t border-gray-100">
            <div className="mb-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-gray-500">快捷回复</span>
                <button className="text-xs text-green-600 hover:text-green-700 flex items-center gap-1">
                  <Plus className="w-3 h-3" />
                  管理
                </button>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {quickReplies.map((reply) => (
                  <button
                    key={reply.id}
                    onClick={() => setInputText(reply.content)}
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
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500"
              />
              <button className="px-5 py-2.5 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white rounded-xl text-sm font-medium flex items-center gap-2 transition-all shadow-sm">
                <Send className="w-4 h-4" />
                发送
              </button>
            </div>
          </div>
        </div>

        {/* Right Panel - Customer Profile & Quick Replies */}
        {showCustomerProfile && (
          <div className="w-80 bg-white border-l border-gray-100 flex flex-col overflow-hidden">
            {/* Customer Profile Header */}
            <div className="p-4 border-b border-gray-100">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-gray-900">客户画像</span>
                <button
                  onClick={() => setShowCustomerProfile(false)}
                  className="p-1 hover:bg-gray-100 rounded transition-colors"
                >
                  <X className="w-4 h-4 text-gray-400" />
                </button>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-medium">
                  {customerProfile.avatar}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900">{customerProfile.name}</span>
                    <CustomerIntentBadge intention={customerProfile.intention} />
                  </div>
                  <div className="text-xs text-gray-500 mt-0.5">{customerProfile.wechat}</div>
                </div>
              </div>
            </div>

            {/* Customer Details */}
            <div className="flex-1 overflow-auto p-4 space-y-4">
              {/* Basic Info */}
              <div className="p-3 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-2 mb-3">
                  <Info className="w-4 h-4 text-gray-400" />
                  <span className="text-xs font-medium text-gray-500">基本信息</span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">手机</span>
                    <span className="text-gray-900">{customerProfile.phone}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">来源</span>
                    <span className="text-gray-900">{customerProfile.source}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">跟进次数</span>
                    <span className="text-gray-900">{customerProfile.followUpCount}次</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">最后联系</span>
                    <span className="text-gray-900">{customerProfile.lastContact}</span>
                  </div>
                </div>
              </div>

              {/* Tags */}
              <div className="p-3 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-2 mb-3">
                  <Tag className="w-4 h-4 text-gray-400" />
                  <span className="text-xs font-medium text-gray-500">标签</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {customerProfile.tags.map((tag, i) => (
                    <span key={i} className="px-2 py-1 bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 text-xs rounded-lg">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Interests */}
              <div className="p-3 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-2 mb-3">
                  <Star className="w-4 h-4 text-gray-400" />
                  <span className="text-xs font-medium text-gray-500">兴趣偏好</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {customerProfile.interests.map((interest, i) => (
                    <span key={i} className="px-2 py-1 bg-amber-50 text-amber-700 text-xs rounded-lg">
                      {interest}
                    </span>
                  ))}
                </div>
              </div>

              {/* Interaction Stats */}
              <div className="p-3 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-2 mb-3">
                  <TrendingUp className="w-4 h-4 text-gray-400" />
                  <span className="text-xs font-medium text-gray-500">互动统计</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="text-center p-2 bg-white rounded-lg">
                    <div className="text-lg font-bold text-gray-900">{currentConversation?.interactionCount || 0}</div>
                    <div className="text-xs text-gray-500">互动次数</div>
                  </div>
                  <div className="text-center p-2 bg-white rounded-lg">
                    <div className="text-lg font-bold text-gray-900">{currentConversation?.products?.length || 0}</div>
                    <div className="text-xs text-gray-500">咨询产品</div>
                  </div>
                </div>
              </div>

              {/* Purchase History */}
              {customerProfile.purchaseHistory.length > 0 ? (
                <div className="p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center gap-2 mb-3">
                    <ShoppingBag className="w-4 h-4 text-gray-400" />
                    <span className="text-xs font-medium text-gray-500">购买历史</span>
                  </div>
                  {customerProfile.purchaseHistory.map((purchase, i) => (
                    <div key={i} className="p-2 bg-white rounded-lg mb-2 last:mb-0">
                      <div className="text-sm font-medium text-gray-900">{purchase.product}</div>
                      <div className="flex justify-between text-xs text-gray-500 mt-1">
                        <span>{purchase.date}</span>
                        <span className="font-medium text-amber-600">¥{purchase.amount}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center gap-2 mb-3">
                    <ShoppingBag className="w-4 h-4 text-gray-400" />
                    <span className="text-xs font-medium text-gray-500">购买历史</span>
                  </div>
                  <div className="text-center py-4">
                    <ShoppingBag className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                    <p className="text-xs text-gray-400">暂无购买记录</p>
                    <p className="text-xs text-gray-400 mt-1">积极跟进促成首单</p>
                  </div>
                </div>
              )}

              {/* Quick Actions */}
              <div className="space-y-2">
                <button className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white rounded-xl text-sm font-medium transition-all shadow-sm">
                  <Handshake className="w-4 h-4" />
                  立即跟进
                </button>
                <button className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-sm font-medium transition-colors">
                  <BookOpen className="w-4 h-4" />
                  查看知识库
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Status Bar */}
      <div className="bg-white border-t border-gray-100 px-6 py-2.5">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5">
              <MessageCircle className="w-3.5 h-3.5" />
              今日新对话 <span className="font-medium text-gray-900">{currentAccount?.todayConversations || 0}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5" />
              已回复 <span className="font-medium text-gray-900">{Math.round((currentAccount?.todayConversations || 0) * (currentAccount?.responseRate || 0) / 100)}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />
              跟进中 <span className="font-medium text-gray-900">{conversations.filter(c => c.status === '跟进中').length}</span>
            </span>
            {autoChatEnabled && (
              <span className="flex items-center gap-1.5 text-green-500">
                <Zap className="w-3.5 h-3.5" />
                <span className="font-medium">自动聊天已开启</span>
              </span>
            )}
            {aiAssistEnabled && (
              <span className="flex items-center gap-1.5 text-purple-500">
                <Brain className="w-3.5 h-3.5" />
                <span className="font-medium">AI辅助已开启</span>
              </span>
            )}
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

function Tag({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path>
      <line x1="7" y1="7" x2="7.01" y2="7"></line>
    </svg>
  )
}

function ShoppingBag({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
      <line x1="3" y1="6" x2="21" y2="6"></line>
      <path d="M16 10a4 4 0 0 1-8 0"></path>
    </svg>
  )
}
