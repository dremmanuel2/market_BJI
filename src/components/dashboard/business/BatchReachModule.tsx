'use client'

import { Suspense, useState, useEffect, useMemo } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Send, Users, MessageSquare, Clock, CheckCircle2, AlertCircle,
  Plus, Filter, Download, RefreshCw, Play, Pause,
  Settings, FileText, BarChart3, TrendingUp, Mail, Phone,
  User, UsersRound, Calendar, SendHorizontal, ChevronRight,
  Target, Eye, EyeOff, MoreHorizontal, Trash2, Edit2, Copy,
  PlayCircle, X, Check, AlertTriangle, MessageCircle, Bell, Tag, Loader2,
  Database, List, ChevronDown
} from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, LineChart, Line, FunnelChart, Funnel,
  LabelList
} from 'recharts'
import { batchReach, BatchLead, BatchMessageTemplate, BatchSendRecord, BatchSendStrategy, CustomerTag, collection, gaodeCollection, CollectionTask, GaodeCollectionTask, tokenStorage, effectTracking, EffectTrackingStats } from '@/lib/api'

// ============= Types =============

interface Customer {
  id: string
  name: string
  platform: string
  source: string
  intention: '高意向' | '中意向' | '低意向'
  tags: string[]
  time: string
  avatar: string
  phone?: string
  status: '待联系' | '已联系' | '意向客户' | '已成交'
  lastContact?: string
}

interface MessageTemplate {
  id: string
  name: string
  content: string
  usageCount: number
  effect: number
  createdAt: string
  category: string
}

interface SendRecord {
  id: string
  customerName: string
  platform: string
  templateName: string
  status: '已发送' | '送达' | '已回复' | '发送失败'
  sendTime: string
  responseTime?: string
  readStatus: boolean
}

interface SendStrategy {
  id: string
  name: string
  type: 'immediate' | 'scheduled' | 'interval'
  config: {
    startTime?: string
    endTime?: string
    interval?: number
    maxPerDay?: number
  }
  status: 'active' | 'paused'
}

// ============= Mock Data =============

const reachTrendData = [
  { date: '周一', 发送数: 245, 送达数: 232, 回复数: 48, 转化数: 12 },
  { date: '周二', 发送数: 312, 送达数: 298, 回复数: 62, 转化数: 18 },
  { date: '周三', 发送数: 278, 送达数: 265, 回复数: 55, 转化数: 15 },
  { date: '周四', 发送数: 356, 送达数: 340, 回复数: 72, 转化数: 22 },
  { date: '周五', 发送数: 398, 送达数: 382, 回复数: 85, 转化数: 28 },
  { date: '周六', 发送数: 285, 送达数: 270, 回复数: 58, 转化数: 16 },
  { date: '周日', 发送数: 245, 送达数: 235, 回复数: 45, 转化数: 11 },
]

const deliveryRateData = [
  { name: '成功送达', value: 89.2, color: '#10B981' },
  { name: '未送达', value: 7.8, color: '#F59E0B' },
  { name: '发送失败', value: 3.0, color: '#EF4444' },
]

const replyRateData = [
  { name: '已回复', value: 23.5, color: '#10B981' },
  { name: '未回复', value: 76.5, color: '#6B7280' },
]

const conversionData = [
  { name: '高意向', count: 486, color: '#10B981' },
  { name: '中意向', count: 892, color: '#3B82F6' },
  { name: '低意向', count: 478, color: '#F59E0B' },
  { name: '无意向', count: 144, color: '#6B7280' },
]

const customerListData: Customer[] = [
  { id: 1, name: '张女士', platform: '抖音', source: '短视频评论', intention: '高意向', tags: ['美妆', '护肤'], time: '2分钟前', avatar: '张', phone: '138****5678', status: '待联系' },
  { id: 2, name: '李先生', platform: '抖音', source: '直播间弹幕', intention: '中意向', tags: ['数码', '手机'], time: '5分钟前', avatar: '李', phone: '139****1234', status: '已联系', lastContact: '2026-03-30' },
  { id: 3, name: '王小姐', platform: '快手', source: '关键词搜索', intention: '高意向', tags: ['服装', '搭配'], time: '10分钟前', avatar: '王', status: '意向客户' },
  { id: 4, name: '赵先生', platform: '抖音', source: '关注同行', intention: '低意向', tags: ['家电'], time: '15分钟前', avatar: '赵', status: '已联系', lastContact: '2026-03-29' },
  { id: 5, name: '刘女士', platform: '小红书', source: '短视频评论', intention: '中意向', tags: ['母婴', '育儿'], time: '20分钟前', avatar: '刘', status: '待联系' },
  { id: 6, name: '陈先生', platform: '微博', source: '短视频评论', intention: '高意向', tags: ['旅游', '摄影'], time: '25分钟前', avatar: '陈', status: '意向客户' },
  { id: 7, name: '周女士', platform: '抖音', source: '直播间弹幕', intention: '中意向', tags: ['美食', '探店'], time: '30分钟前', avatar: '周', status: '已联系' },
  { id: 8, name: '吴小姐', platform: '小红书', source: '关键词搜索', intention: '高意向', tags: ['健身', '运动'], time: '35分钟前', avatar: '吴', status: '待联系' },
]

const messageTemplates: MessageTemplate[] = [
  { id: 1, name: '初次问候', content: '您好！我是看到您在评论中对我们的产品感兴趣，特来打扰。想了解一下您有哪些需求呢？', usageCount: 1245, effect: 28.5, createdAt: '2026-03-15', category: '开场白' },
  { id: 2, name: '产品推荐', content: '根据您的需求，我推荐您了解我们的明星产品XXX，它特别适合您这样的情况...', usageCount: 892, effect: 35.2, createdAt: '2026-03-18', category: '产品介绍' },
  { id: 3, name: '限时优惠', content: '告诉您一个好消息！现在联系我们，可以享受限时8折优惠，名额有限哦～', usageCount: 567, effect: 42.8, createdAt: '2026-03-20', category: '促单' },
  { id: 4, name: '跟进咨询', content: '您好，之前给您发的资料看了吗？有什么疑问随时问我哦～', usageCount: 423, effect: 18.3, createdAt: '2026-03-22', category: '跟进' },
]

const sendRecords: SendRecord[] = [
  { id: 1, customerName: '张女士', platform: '抖音', templateName: '初次问候', status: '已回复', sendTime: '10:32', responseTime: '15分钟后', readStatus: true },
  { id: 2, customerName: '李先生', platform: '抖音', templateName: '产品推荐', status: '已回复', sendTime: '10:28', responseTime: '2小时后', readStatus: true },
  { id: 3, customerName: '王小姐', platform: '快手', templateName: '限时优惠', status: '送达', sendTime: '10:25', readStatus: true },
  { id: 4, customerName: '赵先生', platform: '抖音', templateName: '跟进咨询', status: '发送失败', sendTime: '10:20', readStatus: false },
  { id: 5, customerName: '刘女士', platform: '小红书', templateName: '初次问候', status: '已回复', sendTime: '10:15', responseTime: '1小时后', readStatus: true },
  { id: 6, customerName: '陈先生', platform: '微博', templateName: '产品推荐', status: '送达', sendTime: '10:10', readStatus: false },
]

const sendStrategies: SendStrategy[] = [
  { id: 1, name: '工作日策略', type: 'interval', config: { startTime: '09:00', endTime: '18:00', interval: 30, maxPerDay: 100 }, status: 'active' },
  { id: 2, name: '周末策略', type: 'interval', config: { startTime: '10:00', endTime: '20:00', interval: 45, maxPerDay: 50 }, status: 'active' },
  { id: 3, name: '限时活动', type: 'scheduled', config: { startTime: '14:00', endTime: '16:00' }, status: 'paused' },
]

interface TagCategory {
  id: string
  name: string
  color: string
  tags: { id: string, name: string, color: string }[]
}

const intentionTagCategories: TagCategory[] = [
  {
    id: 'intention',
    name: '意向度',
    color: '#8B5CF6',
    tags: [
      { id: 'tag_high_intent', name: '高意向', color: '#10B981' },
      { id: 'tag_medium_intent', name: '中意向', color: '#3B82F6' },
      { id: 'tag_low_intent', name: '低意向', color: '#F59E0B' },
    ]
  },
  {
    id: 'behavior',
    name: '行为特征',
    color: '#10B981',
    tags: [
      { id: 'tag_active_user', name: '活跃用户', color: '#10B981' },
      { id: 'tag_silent_user', name: '沉默用户', color: '#6B7280' },
      { id: 'tag_high_interact', name: '高互动', color: '#3B82F6' },
    ]
  },
  {
    id: 'consumption',
    name: '消费能力',
    color: '#F59E0B',
    tags: [
      { id: 'high_consume', name: '高消费', color: '#EF4444' },
      { id: 'medium_consume', name: '中等消费', color: '#F59E0B' },
      { id: 'low_consume', name: '低消费', color: '#10B981' },
    ]
  },
]

const tagIdToName: Record<string, string> = {
  'tag_high_intent': '高意向',
  'tag_medium_intent': '中意向',
  'tag_low_intent': '低意向',
  'tag_active_user': '活跃用户',
  'tag_silent_user': '沉默用户',
  'tag_high_interact': '高互动',
}

const tagNameToId: Record<string, string> = {
  '高意向': 'tag_high_intent',
  '中意向': 'tag_medium_intent',
  '低意向': 'tag_low_intent',
  '活跃用户': 'tag_active_user',
  '沉默用户': 'tag_silent_user',
  '高互动': 'tag_high_interact',
}

// ============= Sub Components =============

function StatCard({ label, value, icon: Icon, color, trend, delay = 0 }: {
  label: string
  value: string
  icon: React.ElementType
  color: string
  trend?: string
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
        {trend && (
          <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
            {trend}
          </span>
        )}
      </div>
      <div className="text-2xl font-bold text-gray-900 mb-1">{value}</div>
      <div className="text-sm text-gray-500">{label}</div>
    </motion.div>
  )
}

function PlatformBadge({ platform }: { platform: string }) {
  const config: Record<string, { bg: string, text: string }> = {
    '抖音': { bg: 'bg-pink-100', text: 'text-pink-600' },
    '快手': { bg: 'bg-purple-100', text: 'text-purple-600' },
    '小红书': { bg: 'bg-red-100', text: 'text-red-600' },
    '微博': { bg: 'bg-orange-100', text: 'text-orange-600' },
  }
  const { bg, text } = config[platform] || { bg: 'bg-gray-100', text: 'text-gray-600' }

  return (
    <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${bg} ${text}`}>
      {platform}
    </span>
  )
}

function IntentionBadge({ intention }: { intention: Customer['intention'] }) {
  const config = {
    '高意向': { bg: 'bg-emerald-50', text: 'text-emerald-600', dot: 'bg-emerald-500' },
    '中意向': { bg: 'bg-blue-50', text: 'text-blue-600', dot: 'bg-blue-500' },
    '低意向': { bg: 'bg-amber-50', text: 'text-amber-600', dot: 'bg-amber-500' },
  }
  const { bg, text, dot } = config[intention]

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${bg} ${text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {intention}
    </span>
  )
}

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { bg: string, text: string, icon: React.ElementType }> = {
    '已发送': { bg: 'bg-blue-50', text: 'text-blue-600', icon: Send },
    '送达': { bg: 'bg-emerald-50', text: 'text-emerald-600', icon: CheckCircle2 },
    '已回复': { bg: 'bg-purple-50', text: 'text-purple-600', icon: MessageCircle },
    '发送失败': { bg: 'bg-red-50', text: 'text-red-600', icon: AlertCircle },
    'PENDING': { bg: 'bg-gray-50', text: 'text-gray-600', icon: Clock },
    'SENT': { bg: 'bg-blue-50', text: 'text-blue-600', icon: Send },
    'DELIVERED': { bg: 'bg-emerald-50', text: 'text-emerald-600', icon: CheckCircle2 },
    'REPLIED': { bg: 'bg-purple-50', text: 'text-purple-600', icon: MessageCircle },
    'FAILED': { bg: 'bg-red-50', text: 'text-red-600', icon: AlertCircle },
  }
  const { bg, text, icon: Icon } = config[status]

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${bg} ${text}`}>
      <Icon className="w-3 h-3" />
      {status}
    </span>
  )
}

// ============= Tab 1: 批量触达 =============
function BatchReach() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [selectedCustomers, setSelectedCustomers] = useState<string[]>([])
  const [showTemplateModal, setShowTemplateModal] = useState(false)
  const [showStrategyModal, setShowStrategyModal] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null)
  const [showTagModal, setShowTagModal] = useState(false)
  const [selectedCustomerForTag, setSelectedCustomerForTag] = useState<string | null>(null)
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([])
  const [showTaskSelector, setShowTaskSelector] = useState(false)
  const [taskSelectorTab, setTaskSelectorTab] = useState<'public' | 'b2b'>('public')
  const [publicTasks, setPublicTasks] = useState<CollectionTask[]>([])
  const [b2bTasks, setB2bTasks] = useState<GaodeCollectionTask[]>([])
  const [selectedPublicTask, setSelectedPublicTask] = useState<string | null>(null)
  const [selectedB2bTask, setSelectedB2bTask] = useState<string | null>(null)
  const [importing, setImporting] = useState(false)
  const [showTemplateHint, setShowTemplateHint] = useState(false)
  const [preSelectedTaskId, setPreSelectedTaskId] = useState<string | null>(null)
  const [preSelectedCustomerIds, setPreSelectedCustomerIds] = useState<string[]>([])

  // API data state
  const [leads, setLeads] = useState<BatchLead[]>([])
  const [templates, setTemplates] = useState<BatchMessageTemplate[]>([])
  const [strategies, setStrategies] = useState<BatchSendStrategy[]>([])
  const [leadTags, setLeadTags] = useState<Record<string, string[]>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const [sendResult, setSendResult] = useState<{ success: boolean; successCount?: number; failedCount?: number; message?: string } | null>(null)

  // Fetch data from APIs
  useEffect(() => {
    const fetchData = async () => {
      const token = tokenStorage.get()
      if (!token) {
        setError('No token found')
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        const [templatesData, strategiesData] = await Promise.all([
          batchReach.getMessageTemplates(token),
          batchReach.getSendStrategies(token),
        ])
        setLeads([])
        setTemplates(templatesData || [])
        setStrategies(strategiesData || [])
        setError(null)
      } catch (err) {
        console.error('Failed to fetch data:', err)
        setError('Failed to load data')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  // Handle pre-selected task and customers from URL params
  useEffect(() => {
    const taskId = searchParams.get('taskId')
    const customersParam = searchParams.get('customers')
    const shouldOpenModal = searchParams.get('modal') === '1'

    console.log('[BatchReach] useEffect - taskId:', taskId, 'customersParam:', customersParam, 'shouldOpenModal:', shouldOpenModal)

    if (taskId && customersParam && shouldOpenModal) {
      const customerIds = customersParam.split(',').filter(Boolean)
      setPreSelectedTaskId(taskId)
      setPreSelectedCustomerIds(customerIds)

      const autoImport = async () => {
        const token = tokenStorage.get()
        if (!token) {
          console.log('[BatchReach] No token available')
          return
        }

        setImporting(true)
        try {
          console.log('[BatchReach] Importing from task:', taskId)
          await batchReach.importFromTask(token, {
            task_id: taskId,
            task_type: 'collection'
          })

          console.log('[BatchReach] Fetching leads for task:', taskId)
          const leadsData = await batchReach.getLeads(token, {
            task_id: taskId,
            task_type: 'collection'
          })
          console.log('[BatchReach] leadsData:', leadsData)
          console.log('[BatchReach] customerIds to match:', customerIds)
          setLeads(leadsData || [])

          const matchedIds = (leadsData || []).filter(lead => customerIds.includes(lead.platform_uid || lead.id)).map(lead => lead.id)
          setSelectedCustomers(matchedIds)
          console.log('[BatchReach] Matched lead IDs:', matchedIds)

          console.log('[BatchReach] Setting showTemplateHint and showTemplateModal to true')
          setShowTemplateHint(true)
          setShowTemplateModal(true)
        } catch (err) {
          console.error('[BatchReach] Failed to import from task:', err)
        } finally {
          setImporting(false)
        }
      }

      autoImport()
    }
  }, [searchParams])

  // Fetch task lists for selector
  const fetchTaskLists = async () => {
    const token = tokenStorage.get()
    if (!token) return

    try {
      const [publicData, b2bData] = await Promise.all([
        collection.listTasks(token, 1, 100),
        gaodeCollection.listTasks(token, 1, 100),
      ])
      setPublicTasks(publicData.items || [])
      setB2bTasks(b2bData.items || [])
    } catch (err) {
      console.error('Failed to fetch tasks:', err)
    }
  }

  // Import leads from selected task
  const importFromTask = async () => {
    const token = tokenStorage.get()
    if (!token) return

    const taskId = taskSelectorTab === 'public' ? selectedPublicTask : selectedB2bTask
    if (!taskId) return

    setImporting(true)
    try {
      const result = await batchReach.importFromTask(token, {
        task_id: taskId,
        task_type: taskSelectorTab === 'public' ? 'collection' : 'gaode'
      })
      console.log('Import result:', result)

      const taskType = taskSelectorTab === 'public' ? 'collection' : 'gaode'
      const [leadsData] = await Promise.all([
        batchReach.getLeads(token, { task_id: taskId, task_type: taskType }),
      ])
      setLeads(leadsData || [])

      setShowTaskSelector(false)
      setSelectedPublicTask(null)
      setSelectedB2bTask(null)
    } catch (err) {
      console.error('Failed to import from task:', err)
    } finally {
      setImporting(false)
    }
  }

  // Handle batch send
  const handleBatchSend = async () => {
    const token = tokenStorage.get()
    if (!token) return

    if (selectedCustomers.length === 0 || !selectedTemplate) return

    setSending(true)
    setSendResult(null)
    try {
      const result = await batchReach.sendBatch(token, {
        lead_ids: selectedCustomers,
        message_template: selectedTemplate,
      })
      console.log('Batch send result:', result)
      setSendResult({
        success: result.success,
        successCount: result.success_count,
        failedCount: result.failed_count,
        message: result.message,
      })
      if (result.success) {
        setSelectedCustomers([])
        setSelectedTemplate(null)
      }
    } catch (err: any) {
      console.error('Failed to send batch:', err)
      setSendResult({
        success: false,
        message: err?.message || '发送失败',
      })
    } finally {
      setSending(false)
    }
  }

  // Fetch tags for a specific lead
  const fetchLeadTags = async (leadId: string) => {
    const token = tokenStorage.get()
    if (!token) return

    try {
      const tags = await batchReach.getLeadTags(token, leadId)
      setLeadTags(prev => ({ ...prev, [leadId]: tags }))
    } catch (err) {
      console.error('Failed to fetch lead tags:', err)
    }
  }

  const toggleCustomer = (id: string) => {
    setSelectedCustomers(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    )
  }

  const toggleAll = () => {
    if (selectedCustomers.length === leads.length) {
      setSelectedCustomers([])
    } else {
      setSelectedCustomers(leads.map(c => c.id))
    }
  }

  // Transform API data to component format
  const customerListData = leads.map(lead => ({
    id: lead.id,
    name: lead.name || 'Unknown',
    platform: lead.platform || 'Unknown',
    source: lead.source || 'Unknown',
    intention: '高意向' as const,
    tags: lead.tags || [],
    time: 'Unknown',
    avatar: (lead.name || 'U')[0],
    phone: lead.phone,
    status: lead.status === 'NEW' ? '待联系' :
            lead.status === 'CONTACTED' ? '已联系' :
            lead.status === 'CONVERTED' ? '意向客户' : '已流失',
  }))

  const filteredCustomers = customerListData

  return (
    <div className="space-y-6">
      {/* Task Selector & Filter Bar */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl p-5 border border-gray-100"
      >
        <div className="flex flex-col lg:flex-row gap-4">
          <button
            onClick={() => {
              fetchTaskLists()
              setShowTaskSelector(true)
            }}
            className="px-5 py-3 rounded-xl border-2 border-dashed border-gray-300 text-gray-600 font-medium hover:border-emerald-500 hover:text-emerald-600 transition-colors flex items-center gap-2"
          >
            <Database className="w-4 h-4" />
            选择采集任务导入客户
          </button>
          <div className="flex-1" />
          <div className="flex gap-3">
            <button
              onClick={() => setShowTemplateModal(true)}
              className="px-5 py-3 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition-colors flex items-center gap-2"
            >
              <FileText className="w-4 h-4" />
              选择模板
            </button>
            <button
              onClick={() => setShowStrategyModal(true)}
              className="px-5 py-3 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition-colors flex items-center gap-2"
            >
              <Settings className="w-4 h-4" />
              发送策略
            </button>
            <button
              onClick={handleBatchSend}
              disabled={sending || selectedCustomers.length === 0 || !selectedTemplate}
              className="px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-medium hover:shadow-lg hover:shadow-emerald-500/25 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none"
            >
              {sending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  发送中...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  批量发送 ({selectedCustomers.length})
                </>
              )}
            </button>
          </div>
        </div>
      </motion.div>

      {/* Send Result Feedback */}
      <AnimatePresence>
        {sendResult && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`p-4 rounded-xl border ${
              sendResult.success
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {sendResult.success ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-red-600" />
                )}
                <span className="font-medium">
                  {sendResult.success
                    ? `批量发送完成！成功: ${sendResult.successCount}，失败: ${sendResult.failedCount}`
                    : `发送失败: ${sendResult.message}`}
                </span>
              </div>
              <button
                onClick={() => setSendResult(null)}
                className="p-1 rounded hover:bg-black/5 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Task Selector Modal */}
      <AnimatePresence>
        {showTaskSelector && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowTaskSelector(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">选择采集任务</h3>
                <button
                  onClick={() => setShowTaskSelector(false)}
                  className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <div className="flex border-b border-gray-100">
                <button
                  onClick={() => setTaskSelectorTab('public')}
                  className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${
                    taskSelectorTab === 'public'
                      ? 'text-emerald-600 border-b-2 border-emerald-500'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  公域流量获客
                </button>
                <button
                  onClick={() => setTaskSelectorTab('b2b')}
                  className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${
                    taskSelectorTab === 'b2b'
                      ? 'text-emerald-600 border-b-2 border-emerald-500'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  B2B精准获客
                </button>
              </div>

              <div className="p-5 overflow-y-auto max-h-[50vh]">
                {taskSelectorTab === 'public' ? (
                  <div className="space-y-3">
                    {publicTasks.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">暂无公域流量获客任务</div>
                    ) : (
                      publicTasks.map((task) => (
                        <div
                          key={task.id}
                          onClick={() => setSelectedPublicTask(task.id)}
                          className={`p-4 rounded-xl cursor-pointer transition-all ${
                            selectedPublicTask === task.id
                              ? 'bg-emerald-50 border-2 border-emerald-200'
                              : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-gray-900">{task.keyword}</span>
                            {selectedPublicTask === task.id && (
                              <Check className="w-5 h-5 text-emerald-600" />
                            )}
                          </div>
                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            <span>平台: {task.platforms?.join(', ') || '未知'}</span>
                            <span>采集用户: {task.collected_comments}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {b2bTasks.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">暂无B2B精准获客任务</div>
                    ) : (
                      b2bTasks.map((task) => (
                        <div
                          key={task.id}
                          onClick={() => setSelectedB2bTask(task.id)}
                          className={`p-4 rounded-xl cursor-pointer transition-all ${
                            selectedB2bTask === task.id
                              ? 'bg-emerald-50 border-2 border-emerald-200'
                              : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-gray-900">{task.keywords || task.category}</span>
                            {selectedB2bTask === task.id && (
                              <Check className="w-5 h-5 text-emerald-600" />
                            )}
                          </div>
                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            <span>城市: {task.city || '全国'}</span>
                            <span>采集商家: {task.collected_merchants}/{task.total_merchants}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              <div className="p-5 border-t border-gray-100 flex justify-end gap-3">
                <button
                  onClick={() => setShowTaskSelector(false)}
                  className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={importFromTask}
                  disabled={importing || (taskSelectorTab === 'public' ? !selectedPublicTask : !selectedB2bTask)}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-medium hover:shadow-lg hover:shadow-emerald-500/25 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {importing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      导入中...
                    </>
                  ) : (
                    <>
                      <Database className="w-4 h-4" />
                      确定导入
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="待发送客户" value={customerListData.length.toString()} icon={Users} color="#10B981" delay={0} />
        <StatCard label="已选客户" value={selectedCustomers.length.toString()} icon={Target} color="#3B82F6" delay={0.1} />
        <StatCard label="今日已发送" value="1,856" icon={Send} color="#8B5CF6" trend="+128" delay={0.2} />
        <StatCard label="总触达率" value="89.2%" icon={TrendingUp} color="#F59E0B" trend="+2.3%" delay={0.3} />
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Customer List */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h3 className="font-semibold text-gray-900">客户列表</h3>
              <span className="text-sm text-gray-500">共 {filteredCustomers.length} 条</span>
            </div>
            <div className="flex gap-2">
              <button className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2">
                <Download className="w-4 h-4" />
                导出
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-5 py-3 text-left">
                    <input
                      type="checkbox"
                      checked={selectedCustomers.length === filteredCustomers.length && filteredCustomers.length > 0}
                      onChange={toggleAll}
                      className="w-4 h-4 rounded border-gray-300 text-emerald-500 focus:ring-emerald-500"
                    />
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">用户信息</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">来源</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">标签</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredCustomers.map((customer, index) => (
                  <motion.tr
                    key={customer.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-5 py-4">
                      <input
                        type="checkbox"
                        checked={selectedCustomers.includes(customer.id)}
                        onChange={() => toggleCustomer(customer.id)}
                        className="w-4 h-4 rounded border-gray-300 text-emerald-500 focus:ring-emerald-500"
                      />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-white flex items-center justify-center font-medium text-sm">
                          {customer.avatar}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{customer.name}</div>
                          <div className="text-xs text-gray-500 flex items-center gap-1">
                            <PlatformBadge platform={customer.platform} />
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                        {customer.source}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${
                        customer.status === '待联系' ? 'bg-gray-100 text-gray-600' :
                        customer.status === '已联系' ? 'bg-blue-100 text-blue-600' :
                        customer.status === '意向客户' ? 'bg-emerald-100 text-emerald-600' :
                        'bg-purple-100 text-purple-600'
                      }`}>
                        {customer.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1">
                        {customer.tags && customer.tags.length > 0 ? (
                          customer.tags.map((tag, idx) => (
                            <span
                              key={idx}
                              className="inline-flex px-2 py-0.5 rounded text-xs font-medium bg-purple-50 text-purple-600"
                            >
                              {tag}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-gray-400">暂无标签</span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <button
                        onClick={async () => {
                          setSelectedCustomerForTag(customer.id)
                          const token = tokenStorage.get()
                          if (token) {
                            try {
                              const existingTags = await batchReach.getLeadTags(token, customer.id)
                              const tagIds = existingTags.map(name => tagNameToId[name] || name).filter(Boolean)
                              setSelectedTagIds(tagIds)
                            } catch {
                              setSelectedTagIds([])
                            }
                          } else {
                            setSelectedTagIds([])
                          }
                          setShowTagModal(true)
                        }}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium bg-purple-50 text-purple-600 hover:bg-purple-100 transition-colors flex items-center gap-1"
                      >
                        <Tag className="w-3 h-3" />
                        打标签
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sidebar - Template & Strategy */}
        <div className="space-y-6">
          {/* Message Template */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-2xl border border-gray-100 p-5"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                  <FileText className="w-4 h-4 text-white" />
                </div>
                <h3 className="font-semibold text-gray-900">消息模板</h3>
              </div>
              <button
                onClick={() => setShowTemplateModal(true)}
                className="w-7 h-7 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 hover:bg-emerald-100 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
                </div>
              ) : error ? (
                <div className="text-center py-4 text-red-500 text-sm">{error}</div>
              ) : templates.length === 0 ? (
                <div className="text-center py-4 text-gray-500 text-sm">暂无模板</div>
              ) : (
                templates.slice(0, 3).map((template) => (
                  <div
                    key={template.id}
                    onClick={() => setSelectedTemplate(template.id)}
                    className={`p-3 rounded-xl cursor-pointer transition-all ${
                      selectedTemplate === template.id
                        ? 'bg-emerald-50 border-2 border-emerald-200'
                        : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-900">{template.name}</span>
                      <span className="px-2 py-0.5 rounded text-xs bg-blue-100 text-blue-600">
                        {template.category}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 line-clamp-2 mb-2">{template.content}</p>
                    <div className="flex items-center justify-between text-xs text-gray-400">
                      <span>使用 {template.usage_count} 次</span>
                      <span className="text-emerald-600">效果 {template.effect_score}%</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <button className="w-full mt-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors flex items-center justify-center gap-2">
              查看全部模板
              <ChevronRight className="w-4 h-4" />
            </button>
          </motion.div>

          {/* Send Strategy */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white rounded-2xl border border-gray-100 p-5"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center">
                  <Settings className="w-4 h-4 text-white" />
                </div>
                <h3 className="font-semibold text-gray-900">发送策略</h3>
              </div>
              <button
                onClick={() => setShowStrategyModal(true)}
                className="w-7 h-7 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 hover:bg-emerald-100 transition-colors"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              {sendStrategies.map((strategy) => (
                <div key={strategy.id} className="p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-900">{strategy.name}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs ${
                        strategy.status === 'active'
                          ? 'bg-emerald-100 text-emerald-600'
                          : 'bg-gray-200 text-gray-500'
                      }`}>
                        {strategy.status === 'active' ? '运行中' : '已暂停'}
                      </span>
                    </div>
                    <button className="p-1 rounded hover:bg-gray-200 transition-colors">
                      {strategy.status === 'active' ? (
                        <Pause className="w-4 h-4 text-gray-500" />
                      ) : (
                        <Play className="w-4 h-4 text-emerald-600" />
                      )}
                    </button>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    {strategy.type === 'interval' && (
                      <>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {strategy.config.interval}分钟/条
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          日上限{strategy.config.maxPerDay}
                        </span>
                      </>
                    )}
                    {strategy.type === 'scheduled' && (
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {strategy.config.startTime}-{strategy.config.endTime}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Template Modal */}
      <AnimatePresence>
        {showTemplateModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowTemplateModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">选择消息模板</h3>
                <button
                  onClick={() => {
                    setShowTemplateModal(false)
                    setShowTemplateHint(false)
                  }}
                  className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              {showTemplateHint && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mx-5 mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 flex items-center gap-2"
                >
                  <span className="font-bold text-red-600">*</span>
                  请先选择消息模板，再点击"批量发送"
                </motion.div>
              )}
              <div className="p-5 overflow-y-auto max-h-[60vh]">
                <div className="grid gap-4">
                  {templates.map((template) => (
                    <div
                      key={template.id}
                      onClick={() => {
                        setSelectedTemplate(template.id)
                        setShowTemplateModal(false)
                        setShowTemplateHint(false)
                      }}
                      className={`p-4 rounded-xl cursor-pointer transition-all ${
                        selectedTemplate === template.id
                          ? 'bg-emerald-50 border-2 border-emerald-200'
                          : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-gray-900">{template.name}</span>
                          <span className="px-2 py-0.5 rounded text-xs bg-blue-100 text-blue-600">
                            {template.category}
                          </span>
                        </div>
                        {selectedTemplate === template.id && (
                          <Check className="w-5 h-5 text-emerald-600" />
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mb-3">{template.content}</p>
                      <div className="flex items-center justify-between text-xs text-gray-400">
                        <span>使用 {template.usage_count} 次</span>
                        <span className="text-emerald-600">平均效果 {template.effect_score}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Strategy Modal */}
      <AnimatePresence>
        {showStrategyModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowStrategyModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl w-full max-w-lg overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">发送策略配置</h3>
                <button
                  onClick={() => setShowStrategyModal(false)}
                  className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">策略名称</label>
                  <input
                    type="text"
                    defaultValue="工作日策略"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">发送时段</label>
                  <div className="flex items-center gap-4">
                    <input
                      type="time"
                      defaultValue="09:00"
                      className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 outline-none"
                    />
                    <span className="text-gray-400">至</span>
                    <input
                      type="time"
                      defaultValue="18:00"
                      className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">发送间隔</label>
                  <div className="flex items-center gap-4">
                    <input
                      type="number"
                      defaultValue={30}
                      className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 outline-none"
                    />
                    <span className="text-gray-500">分钟/条</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">每日上限</label>
                  <input
                    type="number"
                    defaultValue={100}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 outline-none"
                  />
                </div>
              </div>
              <div className="p-5 border-t border-gray-100 flex justify-end gap-3">
                <button
                  onClick={() => setShowStrategyModal(false)}
                  className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={() => setShowStrategyModal(false)}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-medium hover:shadow-lg hover:shadow-emerald-500/25 transition-all"
                >
                  保存策略
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tag Selection Modal */}
      <AnimatePresence>
        {showTagModal && selectedCustomerForTag && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowTagModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl w-full max-w-lg max-h-[80vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">打标签</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    为 {customerListData.find(c => c.id === selectedCustomerForTag)?.name} 添加标签
                  </p>
                </div>
                <button
                  onClick={() => setShowTagModal(false)}
                  className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <div className="p-5 overflow-y-auto max-h-[60vh]">
                <div className="space-y-6">
                  {intentionTagCategories.map((category) => (
                    <div key={category.id}>
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: category.color }} />
                        <span className="text-sm font-medium text-gray-700">{category.name}</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {category.tags.map((tag) => (
                          <button
                            key={tag.id}
                            onClick={() => {
                              if (category.id === 'intention') {
                                setSelectedTagIds(prev => {
                                  if (prev.includes(tag.id)) {
                                    return prev.filter(t => t !== tag.id)
                                  }
                                  return [...prev.filter(t => {
                                    const cat = intentionTagCategories.find(c => c.id === 'intention')
                                    const tagInCat = cat?.tags.find(tt => tt.id === t)
                                    return !tagInCat
                                  }), tag.id]
                                })
                              } else {
                                setSelectedTagIds(prev =>
                                  prev.includes(tag.id)
                                    ? prev.filter(t => t !== tag.id)
                                    : [...prev, tag.id]
                                )
                              }
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all hover:scale-105 ${
                              selectedTagIds.includes(tag.id)
                                ? 'border-2'
                                : 'border'
                            }`}
                            style={{
                              borderColor: selectedTagIds.includes(tag.id) ? tag.color : '#E5E7EB',
                              color: tag.color,
                              backgroundColor: selectedTagIds.includes(tag.id) ? `${tag.color}15` : 'transparent'
                            }}
                          >
                            {tag.name}
                            {selectedTagIds.includes(tag.id) && (
                              <span className="ml-1">
                                <Check className="w-3 h-3 inline" />
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-5 border-t border-gray-100 flex gap-3">
                <button
                  onClick={() => setShowTagModal(false)}
                  className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={async () => {
                    if (!selectedCustomerForTag) return
                    const token = tokenStorage.get()
                    if (!token) return

                    try {
                      const updatedTags = await batchReach.updateLeadTags(token, selectedCustomerForTag, selectedTagIds)
                      setLeads(prev => prev.map(lead =>
                        lead.id === selectedCustomerForTag ? { ...lead, tags: updatedTags } : lead
                      ))
                    } catch (err) {
                      console.error('Failed to update tags:', err)
                    }
                    setShowTagModal(false)
                  }}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-medium hover:shadow-lg hover:shadow-emerald-500/25 transition-all"
                >
                  确认打标
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ============= Tab 2: 发送记录 =============
function SendRecords() {
  const [records, setRecords] = useState<BatchSendRecord[]>([])
  const [stats, setStats] = useState<{ total: number; sent: number; delivered: number; replied: number; failed: number } | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      const token = tokenStorage.get()
      if (!token) {
        setError('No token found')
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        const [recordsData, statsData] = await Promise.all([
          batchReach.getSendRecords(token),
          batchReach.getSendRecordsStats(token),
        ])
        setRecords(recordsData || [])
        setStats(statsData)
        setError(null)
      } catch (err) {
        console.error('Failed to fetch send records:', err)
        setError('Failed to load data')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, string> = {
      'PENDING': '待发送',
      'SENT': '已发送',
      'DELIVERED': '送达',
      'REPLIED': '已回复',
      'FAILED': '发送失败',
    }
    return statusMap[status] || status
  }

  const totalRepliedRate = stats && stats.total > 0
    ? ((stats.replied / stats.total) * 100).toFixed(1)
    : '0.0'

  const totalDeliveryRate = stats && stats.total > 0
    ? (((stats.delivered + stats.replied) / stats.total) * 100).toFixed(1)
    : '0.0'

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="今日发送"
          value={stats?.sent?.toString() || '0'}
          icon={Send}
          color="#10B981"
          trend="+128"
          delay={0}
        />
        <StatCard
          label="送达率"
          value={`${totalDeliveryRate}%`}
          icon={CheckCircle2}
          color="#3B82F6"
          trend="+1.2%"
          delay={0.1}
        />
        <StatCard
          label="回复率"
          value={`${totalRepliedRate}%`}
          icon={MessageCircle}
          color="#8B5CF6"
          trend="+3.2%"
          delay={0.2}
        />
        <StatCard
          label="转化率"
          value="8.7%"
          icon={TrendingUp}
          color="#F59E0B"
          trend="+1.5%"
          delay={0.3}
        />
      </div>

      {/* Send Records Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white rounded-2xl border border-gray-100 overflow-hidden"
      >
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h3 className="font-semibold text-gray-900">发送记录</h3>
            <span className="text-sm text-gray-500">共 {records.length} 条</span>
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2">
              <Filter className="w-4 h-4" />
              筛选
            </button>
            <button className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2">
              <Download className="w-4 h-4" />
              导出
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">客户信息</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">平台</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">使用模板</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">发送时间</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">回复情况</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-emerald-500 mx-auto" />
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-red-500">
                    {error}
                  </td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-gray-500">
                    暂无发送记录
                  </td>
                </tr>
              ) : (
              records.map((record, index) => (
                <motion.tr
                  key={record.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-white flex items-center justify-center font-medium text-xs">
                        {(record.lead_name || 'U')[0]}
                      </div>
                      <span className="font-medium text-gray-900">{record.lead_name || 'Unknown'}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <PlatformBadge platform={record.platform || 'Unknown'} />
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-sm text-gray-700">{record.template_name || 'Unknown'}</span>
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={getStatusBadge(record.status)} />
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-sm text-gray-500">{record.send_time || '-'}</span>
                  </td>
                  <td className="px-5 py-4">
                    {record.status === 'REPLIED' ? (
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-emerald-600">{record.response_time || '-'}</span>
                        {record.read_status && (
                          <Eye className="w-4 h-4 text-emerald-500" />
                        )}
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1">
                      <button className="p-2 rounded-lg hover:bg-emerald-50 transition-colors text-gray-400 hover:text-emerald-600" title="查看详情">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="p-2 rounded-lg hover:bg-emerald-50 transition-colors text-gray-400 hover:text-emerald-600" title="重新发送">
                        <RefreshCw className="w-4 h-4" />
                      </button>
                      <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-400 hover:text-gray-600" title="更多">
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              )))
            }
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  )
}

// ============= Tab 3: 效果追踪 =============
export function EffectTracking() {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('7d')
  const [stats, setStats] = useState<EffectTrackingStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const token = tokenStorage.get()
    if (!token) {
      setError('未登录')
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)
    effectTracking.getStats(token, timeRange)
      .then(data => {
        setStats(data)
        setLoading(false)
      })
      .catch(err => {
        setError(err.message || '获取数据失败')
        setLoading(false)
      })
  }, [timeRange])

  const formatNumber = (num: number) => {
    if (num >= 10000) {
      return (num / 10000).toFixed(1) + 'w'
    }
    return num.toLocaleString()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
        <span className="ml-2 text-sm text-gray-500">加载中...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-12">
        <AlertCircle className="w-6 h-6 text-red-500" />
        <span className="ml-2 text-sm text-red-500">{error}</span>
      </div>
    )
  }

  const trendsData = stats?.trends?.map(t => ({
    date: t.date.slice(5),
    发送数: t.sent,
    回复数: t.replied
  })) || []

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="本周触达" value={formatNumber(stats?.total_reach || 0)} icon={Send} color="#10B981" trend="" delay={0} />
        <StatCard label="回复率" value={`${stats?.reply_rate || 0}%`} icon={CheckCircle2} color="#3B82F6" trend="" delay={0.1} />
        <StatCard label="平均回复率" value={`${stats?.reply_rate || 0}%`} icon={MessageCircle} color="#8B5CF6" trend="" delay={0.2} />
        <StatCard label="转化客户" value={formatNumber(stats?.converted_count || 0)} icon={Users} color="#F59E0B" trend="" delay={0.3} />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trend Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl p-6 border border-gray-100"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-emerald-500 to-emerald-600">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">触达趋势</h3>
                <p className="text-xs text-gray-500">发送量与回复量变化</p>
              </div>
            </div>
            <div className="flex bg-gray-100 rounded-xl p-1">
              {['7d', '30d', '90d'].map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    timeRange === range
                      ? 'bg-white shadow-sm text-gray-900'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {range === '7d' ? '近7天' : range === '30d' ? '近30天' : '近90天'}
                </button>
              ))}
            </div>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendsData}>
                <defs>
                  <linearGradient id="color发送" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="color回复" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9CA3AF' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9CA3AF' }} />
                <Tooltip
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                />
                <Area type="monotone" dataKey="发送数" stroke="#10B981" strokeWidth={2} fill="url(#color发送)" />
                <Area type="monotone" dataKey="回复数" stroke="#8B5CF6" strokeWidth={2} fill="url(#color回复)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center justify-center gap-6 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-emerald-500" />
              <span className="text-sm text-gray-600">发送数</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-purple-500" />
              <span className="text-sm text-gray-600">回复数</span>
            </div>
          </div>
        </motion.div>

        {/* Delivery Rate */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-2xl p-6 border border-gray-100"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600">
                <BarChart3 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">发送分析</h3>
                <p className="text-xs text-gray-500">消息发送情况统计</p>
              </div>
            </div>
            <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-400 hover:text-gray-600">
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-8">
            <div className="w-40 h-40">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats?.send_distribution || []}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {(stats?.send_distribution || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.name === '发送成功' ? '#10B981' : '#EF4444'} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-3">
              {(stats?.send_distribution || []).map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.name === '发送成功' ? '#10B981' : '#EF4444' }} />
                    <span className="text-sm text-gray-600">{item.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${item.value}%`, backgroundColor: item.name === '发送成功' ? '#10B981' : '#EF4444' }}
                      />
                    </div>
                    <span className="text-sm font-medium text-gray-900 w-10 text-right">{item.value}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Reply Rate & Conversion */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Reply Rate */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white rounded-2xl p-6 border border-gray-100"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-purple-500 to-pink-500">
                <MessageCircle className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">回复分析</h3>
                <p className="text-xs text-gray-500">客户回复情况统计</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-8">
            <div className="w-40 h-40">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats?.reply_distribution || []}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {(stats?.reply_distribution || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.name === '已回复' ? '#10B981' : '#6B7280'} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-4">
              {(stats?.reply_distribution || []).map((item) => (
                <div key={item.name} className="flex items-center justify-between p-3 rounded-xl" style={{ backgroundColor: item.name === '已回复' ? '#ECFDF5' : '#F9FAFB' }}>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.name === '已回复' ? '#10B981' : '#6B7280' }} />
                    <span className="text-sm font-medium text-gray-900">{item.name}</span>
                  </div>
                  <span className="text-lg font-bold" style={{ color: item.name === '已回复' ? '#10B981' : '#6B7280' }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Conversion Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-white rounded-2xl p-6 border border-gray-100"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-amber-500 to-orange-600">
                <Target className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">转化分布</h3>
                <p className="text-xs text-gray-500">触达后客户意向转化</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {(stats?.conversion_distribution || []).map((item, index) => (
              <div key={item.name} className="flex items-center gap-4">
                <div className="w-20 text-sm text-gray-600">{item.name}</div>
                <div className="flex-1 h-6 bg-gray-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min((item.count / (stats?.converted_count || 1)) * 100, 100)}%` }}
                    transition={{ delay: 0.7 + index * 0.1, duration: 0.5 }}
                    className="h-full rounded-full flex items-center justify-end pr-2"
                    style={{ backgroundColor: item.color }}
                  >
                    <span className="text-xs font-medium text-white">{item.count}</span>
                  </motion.div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Performance Metrics */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="bg-white rounded-2xl p-6 border border-gray-100"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-cyan-500 to-blue-500">
              <Bell className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">效果指标</h3>
              <p className="text-xs text-gray-500">核心数据监控</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: '#3B82F615' }}
              >
                <MessageCircle className="w-5 h-5" style={{ color: '#3B82F6' }} />
              </div>
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1">{stats?.effect_metrics?.reply_rate || 0}%</div>
            <div className="text-sm text-gray-500">回复率</div>
          </div>
          <div className="p-4 rounded-xl border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: '#F59E0B15' }}
              >
                <CheckCircle2 className="w-5 h-5" style={{ color: '#F59E0B' }} />
              </div>
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1">{stats?.effect_metrics?.conversion_rate || 0}%</div>
            <div className="text-sm text-gray-500">最终转化率</div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

// ============= Main Component =============
type BatchReachTab = 'reach' | 'records'

const batchReachTabs = [
  { id: 'reach' as BatchReachTab, label: '批量触达', icon: Send, description: '选择客户、配置模板、批量发送消息' },
  { id: 'records' as BatchReachTab, label: '发送记录', icon: FileText, description: '查看发送历史和状态追踪' },
]

function BatchReachModuleWrapper() {
  const [activeTab, setActiveTab] = useState<BatchReachTab>('reach')

  return (
    <div className="space-y-6">

      {/* Tab Navigation */}
      <div className="bg-white rounded-2xl border border-gray-100 p-1.5 inline-flex">
        {batchReachTabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                relative flex items-center gap-3 px-6 py-3 rounded-xl font-medium text-sm transition-all duration-300
                ${isActive
                  ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-lg shadow-emerald-500/25'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }
              `}
            >
              <Icon className="w-5 h-5" />
              <span>{tab.label}</span>
              {isActive && (
                <motion.div
                  layoutId="activeBatchTab"
                  className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl -z-10"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
            </button>
          )
        })}
      </div>

      {/* Tab Description */}
      <div className="text-sm text-gray-500">
        {batchReachTabs.find(tab => tab.id === activeTab)?.description}
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'reach' && <BatchReach />}
          {activeTab === 'records' && <SendRecords />}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

export default function BatchReachModule() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
        <span className="ml-2 text-sm text-gray-500">加载中...</span>
      </div>
    }>
      <BatchReachModuleWrapper />
    </Suspense>
  )
}