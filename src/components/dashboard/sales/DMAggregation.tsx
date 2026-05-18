'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import {
  MessageCircle, Search, Bell, RefreshCw,
  Send, Phone, Mail, User, Clock, AlertCircle,
  CheckCircle2, MessageSquare,
  MoreHorizontal, Eye,
  CheckSquare, Square, Settings,
  Inbox, Users, Check, Bot
} from 'lucide-react'

import { tokenStorage, dyChat, dyChat as api, DYConversation, DYMessage, DYStats, bot, BotStatus } from '@/lib/api'

// ============= Types (保持原有结构，与API类型对应) =============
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
  contact_id: string
  customerName: string
  customerAvatar: string
  platform: string
  lastMessage: string
  lastTime: string
  status: '待回复' | '已回复' | '已流失'
  intention: '高' | '中' | '低'
  unread: number
  tags: string[]
  expireRemind: boolean
  dy_open_id: string
}

interface ChatMessage {
  id: number
  type: 'customer' | 'agent' | 'bot'
  name: string
  avatar: string
  message: string
  time: string
  isBot?: boolean
}

interface QuickReply {
  id: number
  keyword: string
  content: string
  category: string
  usageCount: number
}

// ============= Mock Data (保留快捷回复和账号列表) =============
const dmAccounts: DMAccount[] = [
  { id: 1, name: '官方抖音号', platform: '抖音', avatar: '抖', online: true, totalConversations: 156, unreadCount: 12 },
  { id: 2, name: '官方快手号', platform: '快手', avatar: '快', online: true, totalConversations: 89, unreadCount: 5 },
  { id: 3, name: '小红书账号', platform: '小红书', avatar: '红', online: true, totalConversations: 67, unreadCount: 3 },
  { id: 4, name: '微信客服号', platform: '微信', avatar: '微', online: false, totalConversations: 234, unreadCount: 0 },
]

const quickReplies: QuickReply[] = [
  { id: 1, keyword: '价格', content: '我们产品现在活动价298元，性价比很高哦~', category: '价格相关', usageCount: 156 },
  { id: 2, keyword: '优惠', content: '目前有满减活动，满500减50，可以帮你计算最优惠的方案', category: '价格相关', usageCount: 98 },
  { id: 3, keyword: '效果', content: '产品效果因人而异，大部分客户使用后反馈很不错，建议先购买体验装试试', category: '效果相关', usageCount: 134 },
  { id: 4, keyword: '发货', content: '我们48小时内发货，默认顺丰快递，大概3-5天到达', category: '物流相关', usageCount: 87 },
  { id: 5, keyword: '退货', content: '我们支持7天无理由退换货，请放心购买', category: '售后相关', usageCount: 65 },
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
    '已回复': 'bg-green-100 text-green-700',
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
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null)
  const [filterStatus, setFilterStatus] = useState<string>('全部')
  const [selectMode, setSelectMode] = useState(false)
  const [selectedConversations, setSelectedConversations] = useState<string[]>([])
  const [searchKeyword, setSearchKeyword] = useState('')
  const [inputMessage, setInputMessage] = useState('')
  const [aiEnabled, setAiEnabled] = useState(false)

  // API 数据状态
  const [conversations, setConversations] = useState<DMConversation[]>([])
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [stats, setStats] = useState<DYStats | null>(null)
  const [loading, setLoading] = useState(false)
  const [messagesLoading, setMessagesLoading] = useState(false)
  const [sendingMessage, setSendingMessage] = useState(false)
  const [sendError, setSendError] = useState<string | null>(null)

  // 当前选中的会话
  const currentAccount = dmAccounts.find(a => a.id === selectedAccount) || dmAccounts[0]
  const currentConversation = conversations.find(c => c.contact_id === selectedConversationId)

  // 转换 API 会话数据为组件所需格式
  const convertConversation = (apiConv: DYConversation): DMConversation => {
    const getIntention = (): '高' | '中' | '低' => {
      if (apiConv.intent_level === '高') return '高'
      if (apiConv.intent_level === '中') return '中'
      if (apiConv.intent_level === '低') return '低'
      if (apiConv.unread_count > 2) return '高'
      if (apiConv.unread_count > 0) return '中'
      return '低'
    }

    const getStatus = (): '待回复' | '已回复' | '已流失' => {
      if (apiConv.unread_count > 0) return '待回复'
      return '已回复'
    }

    const formatTime = (dateStr?: string): string => {
      if (!dateStr) return ''
      const date = new Date(dateStr)
      const now = new Date()
      const diffMs = now.getTime() - date.getTime()
      const diffMins = Math.floor(diffMs / 60000)
      if (diffMins < 1) return '刚刚'
      if (diffMins < 60) return `${diffMins}分钟前`
      const diffHours = Math.floor(diffMins / 60)
      if (diffHours < 24) return `${diffHours}小时前`
      const diffDays = Math.floor(diffHours / 24)
      return `${diffDays}天前`
    }

    const nickname = apiConv.dy_nickname || '未知用户'
    return {
      id: parseInt(apiConv.id.replace(/\D/g, '')) || apiConv.id.charCodeAt(0),
      contact_id: apiConv.contact_id,
      customerName: nickname,
      customerAvatar: nickname.charAt(0),
      platform: '抖音',
      lastMessage: apiConv.last_message_content || '',
      lastTime: formatTime(apiConv.last_message_at),
      status: getStatus(),
      intention: getIntention(),
      unread: apiConv.unread_count,
      tags: [],
      expireRemind: false,
      dy_open_id: apiConv.dy_open_id,
    }
  }

  // 转换 API 消息数据
  const convertMessage = (apiMsg: any): ChatMessage => {
    const isBot = apiMsg.is_bot === true || apiMsg.isBot === true
    const nickname = isBot ? 'AI助手' : (apiMsg.direction === 'SEND' ? '我' : '客服')
    const avatar = isBot ? 'AI' : (apiMsg.direction === 'SEND' ? '我' : '客')
    return {
      id: parseInt(apiMsg.id.replace(/\D/g, '')) || apiMsg.id.charCodeAt(0),
      type: isBot ? 'bot' : (apiMsg.direction === 'SEND' ? 'agent' : 'customer'),
      name: nickname,
      avatar: avatar,
      message: apiMsg.content,
      time: new Date(apiMsg.created_at).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      isBot: isBot,
    }
  }

  // 加载会话列表
  const loadConversations = useCallback(async () => {
    const token = tokenStorage.get()
    if (!token) return

    setLoading(true)
    try {
      const apiConvs = await dyChat.getConversations(token, { platform: 'DOUYIN' })
      const converted = apiConvs.map(convertConversation)
      setConversations(converted)
    } catch (error) {
      console.error('加载会话列表失败:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  // 加载消息历史
  const loadMessages = useCallback(async (contactId: string) => {
    const token = tokenStorage.get()
    if (!token) return

    setMessagesLoading(true)
    try {
      const apiMsgs = await dyChat.getMessages(token, contactId, 100)
      const converted = apiMsgs.map(convertMessage)
      setMessages(converted)

      // 标记已读
      await dyChat.markRead(token, contactId)
    } catch (error) {
      console.error('加载消息历史失败:', error)
    } finally {
      setMessagesLoading(false)
    }
  }, [])

  // 加载统计数据
  const loadStats = useCallback(async () => {
    const token = tokenStorage.get()
    if (!token) return

    try {
      const apiStats = await dyChat.getStats(token, 'DOUYIN')
      setStats(apiStats)
    } catch (error) {
      console.error('加载统计数据失败:', error)
    }
  }, [])

  const [lastPollTime, setLastPollTime] = useState<number>(Date.now() / 1000)

  // 轮询检查更新（懒刷新）
  const pollUpdates = useCallback(async () => {
    const token = tokenStorage.get()
    if (!token) return

    const now = Date.now() / 1000
    try {
      const response = await dyChat.poll(token, lastPollTime, selectedConversationId || undefined)
      
      if (response.has_changes) {
        if (response.conversations && response.conversations.length > 0) {
          const converted = response.conversations.map(convertConversation)
          setConversations(prev => {
            const newMap = new Map(converted.map(c => [c.contact_id, c]))
            return prev.map(c => newMap.has(c.contact_id) ? newMap.get(c.contact_id)! : c)
          })
        }
        
        if (response.message_count && response.message_count > 0 && selectedConversationId) {
          loadMessages(selectedConversationId)
        }
        
        if (response.stats) {
          setStats(response.stats)
        }
      }
      
      setLastPollTime(now)
    } catch (error) {
      console.error('轮询失败:', error)
    }
  }, [lastPollTime, selectedConversationId, loadMessages])

  // 初始加载
  useEffect(() => {
    loadConversations()
    loadStats()
    loadBotStatus()
  }, [loadConversations, loadStats])

  // 加载 Bot 状态
  const loadBotStatus = useCallback(async () => {
    const token = tokenStorage.get()
    if (!token) return
    try {
      const status = await bot.getStatus(token)
      setAiEnabled(status.enabled)
    } catch (error) {
      console.error('加载 Bot 状态失败:', error)
    }
  }, [])

  // 轮询更新（每10秒）
  useEffect(() => {
    const interval = setInterval(() => {
      pollUpdates()
    }, 10000)
    return () => clearInterval(interval)
  }, [pollUpdates])

  // 选中会话时加载消息
  useEffect(() => {
    if (selectedConversationId) {
      loadMessages(selectedConversationId)
    } else {
      setMessages([])
    }
  }, [selectedConversationId, loadMessages])

  // 发送消息
  const handleSendMessage = async () => {
    console.log('handleSendMessage called', { inputMessage, currentConversation, selectedConversationId })
    setSendError(null)

    if (!inputMessage.trim()) {
      console.log('Empty message, return')
      return
    }
    if (!currentConversation) {
      console.log('No currentConversation, return')
      setSendError('请先选择一个会话')
      return
    }
    if (!selectedConversationId) {
      console.log('No selectedConversationId, return')
      setSendError('会话ID不存在')
      return
    }

    const token = tokenStorage.get()
    if (!token) {
      console.log('No token, return')
      setSendError('未登录或登录已过期')
      return
    }

    setSendingMessage(true)
    try {
      console.log('Sending message to API:', {
        contact_id: selectedConversationId,
        dy_open_id: currentConversation.dy_open_id,
        content: inputMessage.trim(),
      })

      const result = await dyChat.sendMessage(token, {
        contact_id: selectedConversationId,
        dy_open_id: currentConversation.dy_open_id,
        content: inputMessage.trim(),
      })

      console.log('Message sent successfully:', result)

      // 添加消息到列表
      const newMsg: ChatMessage = {
        id: Date.now(),
        type: 'agent',
        name: '我',
        avatar: '我',
        message: inputMessage.trim(),
        time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      }
      setMessages(prev => [...prev, newMsg])
      setInputMessage('')

      // 刷新会话列表
      loadConversations()
    } catch (error) {
      console.error('发送消息失败:', error)
      const errorMessage = error instanceof Error ? error.message : '未知错误'
      setSendError('发送失败: ' + errorMessage)
    } finally {
      setSendingMessage(false)
    }
  }

  // 搜索联系人
  const handleSearch = async () => {
    if (!searchKeyword.trim()) {
      loadConversations()
      return
    }

    const token = tokenStorage.get()
    if (!token) return

    try {
      const contacts = await dyChat.searchContacts(token, searchKeyword)
      // 将联系人转换为会话格式显示
      const converted: DMConversation[] = contacts.map((c, idx) => ({
        id: idx + 1,
        contact_id: c.id,
        customerName: c.dy_nickname || c.dy_open_id,
        customerAvatar: (c.dy_nickname || '?').charAt(0),
        platform: '抖音',
        lastMessage: '',
        lastTime: '',
        status: '已回复' as const,
        intention: '中' as const,
        unread: 0,
        tags: [],
        expireRemind: false,
        dy_open_id: c.dy_open_id,
      }))
      setConversations(converted)
    } catch (error) {
      console.error('搜索失败:', error)
    }
  }

  // 刷新列表
  const handleRefresh = () => {
    loadConversations()
    loadStats()
    if (selectedConversationId) {
      loadMessages(selectedConversationId)
    }
  }

  // 筛选会话
  const filteredConversations = conversations.filter(conv => {
    if (filterStatus !== '全部') {
      if (filterStatus === '待回复' && conv.status !== '待回复') return false
      if (filterStatus === '已回复' && conv.status !== '已回复') return false
    }
    if (searchKeyword && !conv.customerName.includes(searchKeyword)) return false
    return true
  })

  // 处理选择会话
  const handleSelectConversation = (id: number) => {
    const conv = conversations.find(c => c.id === id)
    if (conv) {
      setSelectedConversationId(conv.contact_id)
    }
  }

  // 处理多选
  const handleMultiSelect = (id: number) => {
    setSelectedConversations(prev =>
      prev.includes(String(id)) ? prev.filter(i => i !== String(id)) : [...prev, String(id)]
    )
  }

  // 格式化统计数据
  const pendingCount = stats?.pending_count ?? 0
  const todayNewCount = stats?.today_new_count ?? 0
  const repliedCount = stats?.replied_count ?? 0
  const lostWarningCount = stats?.lost_warning_count ?? 0

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Top Stats Cards */}
      <div className="px-6 py-4">
        <div className="grid grid-cols-4 gap-4">
          <StatCard label="待回复私信" value={pendingCount} change="+5" icon={MessageCircle} color="#F59E0B" delay={0} />
          <StatCard label="今日新对话" value={todayNewCount} change="+12" icon={Inbox} color="#3B82F6" delay={0.1} />
          <StatCard label="已回复" value={repliedCount} change="+18%" icon={CheckCircle2} color="#10B981" delay={0.2} />
          <StatCard label="流失预警" value={lostWarningCount} change="-3" icon={AlertCircle} color="#EF4444" delay={0.3} />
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
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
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
                <button
                  onClick={handleRefresh}
                  className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors text-gray-500"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
              {['全部', '待回复', '已回复'].map((status) => (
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
            {loading ? (
              <div className="flex items-center justify-center h-32 text-gray-400 text-sm">
                加载中...
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="flex items-center justify-center h-32 text-gray-400 text-sm">
                暂无会话
              </div>
            ) : (
              filteredConversations.map((conv) => (
                <div
                  key={conv.id}
                  onClick={() => !selectMode && handleSelectConversation(conv.id)}
                  className={`p-3 border-b border-gray-50 cursor-pointer hover:bg-gray-50 transition-colors ${
                    String(selectedConversationId) === String(conv.id) && !selectMode ? 'bg-amber-50/50' : ''
                  } ${selectMode ? 'cursor-default' : ''}`}
                >
                  <div className="flex items-start gap-2.5">
                    {selectMode && (
                      <button
                        onClick={(e) => { e.stopPropagation(); handleMultiSelect(conv.id); }}
                        className="mt-0.5"
                      >
                        {selectedConversations.includes(String(conv.id)) ? (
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
              ))
            )}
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
                {currentConversation?.customerAvatar || '?'}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-900">{currentConversation?.customerName || '选择会话'}</span>
                  {currentConversation && <StatusBadge status={currentConversation.status} />}
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs text-gray-500">{currentConversation?.platform || '抖音'}</span>
                  {currentConversation && <CustomerIntentBadge intention={currentConversation.intention} />}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={async () => {
                  const token = tokenStorage.get()
                  if (!token) return
                  try {
                    const result = await bot.toggle(token, !aiEnabled)
                    setAiEnabled(result.enabled)
                  } catch (error) {
                    console.error('切换 Bot 状态失败:', error)
                  }
                }}
                className={`flex flex-col items-center gap-0.5 p-2 rounded-lg transition-colors ${aiEnabled ? 'bg-green-100' : 'bg-gray-100 hover:bg-gray-200'}`}
                title="AI托管"
              >
                <Bot className={`w-5 h-5 ${aiEnabled ? 'text-green-600' : 'text-gray-600'}`} />
                <span className={`text-xs font-medium ${aiEnabled ? 'text-green-600' : 'text-gray-400'}`}>
                  {aiEnabled ? 'ON' : 'OFF'}
                </span>
              </button>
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
            {messagesLoading ? (
              <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                加载消息中...
              </div>
            ) : messages.length === 0 ? (
              <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                {selectedConversationId ? '暂无消息' : '请选择会话'}
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${msg.type === 'agent' ? 'flex-row-reverse' : ''}`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium ${
                    msg.type === 'agent' ? 'bg-gradient-to-br from-amber-400 to-orange-500' : 'bg-gradient-to-br from-gray-400 to-gray-500'
                  }`}>
                    {msg.type === 'agent' ? msg.avatar : (currentConversation?.customerAvatar || '?')}
                  </div>
                  <div className={`max-w-[70%] ${msg.type === 'agent' ? 'text-right' : ''}`}>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs text-gray-500">{msg.type === 'agent' ? msg.name : (currentConversation?.customerName || '未知用户')}</span>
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
              ))
            )}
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
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
                className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
              />
              <button
                onClick={handleSendMessage}
                disabled={!selectedConversationId || !inputMessage.trim() || sendingMessage}
                className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-xl text-sm font-medium flex items-center gap-2 transition-colors"
              >
                <Send className="w-4 h-4" />
                {sendingMessage ? '发送中...' : '发送'}
              </button>
            </div>
            {sendError && (
              <div className="mt-2 text-xs text-red-500">{sendError}</div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Status Bar */}
      <div className="bg-white border-t border-gray-100 px-6 py-2.5">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5">
              <MessageCircle className="w-3.5 h-3.5" />
              今日新对话 <span className="font-medium text-gray-900">{todayNewCount}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5" />
              已回复 <span className="font-medium text-gray-900">{repliedCount}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />
              待回复 <span className="font-medium text-gray-900">{pendingCount}</span>
            </span>
            <span className="flex items-center gap-1.5 text-orange-500">
              <AlertCircle className="w-3.5 h-3.5" />
              <span className="font-medium">{lostWarningCount}</span> 条即将过期
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span>最后更新: 刚刚</span>
            <button onClick={handleRefresh} className="p-1 hover:bg-gray-100 rounded transition-colors">
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}