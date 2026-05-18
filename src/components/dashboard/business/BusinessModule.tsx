'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Video, Radio, BarChart3, Users, Target, MessageSquare,
  Search, Filter, Download, RefreshCw, Send, Eye, ThumbsUp,
  MessageCircle, UserPlus, MoreHorizontal, Pause,
  CheckCircle2, Clock, AlertCircle, TrendingUp, Plus,
  ChevronRight, User, UsersRound, Globe, Building2, Database,
  Tag, SendHorizontal, FileText, MapPin, Phone, Mail,
  Copy, EyeOff, PlayCircle, ExternalLink, Clock3, X,
  ChevronDown, Check, Loader2, Trash2, Calendar
} from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, LineChart, Line, FunnelChart, Funnel,
  LabelList
} from 'recharts'
import { xhsCollection, collectionResults, collection, tokenStorage, CollectionTask, XHSCollectedUser, CollectionResultItem, acquisitionOverview, AcquisitionTrendItem, AcquisitionSourceItem, AcquisitionFunnelItem, IntentionLevelItem } from '@/lib/api'

// ============= Types =============
type AcquisitionTab = 'short-video' | 'live' | 'overview'

interface LiveRoom {
  id: number
  streamer: string
  platform: string
  audience: number
  comments: number
  intentionUsers: number
  status: '进行中' | '已结束'
  coverUrl?: string
  description?: string
}



// ============= Sub Components =============

// Stat Card Component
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

// Platform Badge Component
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

// Status Badge Component - per platform
function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { bg: string, text: string, label: string }> = {
    'RUNNING': { bg: 'bg-blue-100', text: 'text-blue-600', label: '采集中' },
    'PENDING': { bg: 'bg-yellow-100', text: 'text-yellow-600', label: '等待中' },
    'COMPLETED': { bg: 'bg-emerald-100', text: 'text-emerald-600', label: '已完成' },
    'FAILED': { bg: 'bg-red-100', text: 'text-red-600', label: '失败' },
    'STOPPED': { bg: 'bg-orange-100', text: 'text-orange-600', label: '已暂停' },
  }
  const { bg, text, label } = config[status] || { bg: 'bg-gray-100', text: 'text-gray-600', label: status }
  return (
    <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${bg} ${text}`}>
      {label}
    </span>
  )
}

// Detail item for detail modal
function DetailItem({ label, value, isLink }: { label: string; value?: string | number | null; isLink?: boolean }) {
  if (value === null || value === undefined || value === '') {
    return (
      <div className="text-sm">
        <span className="text-gray-500">{label}: </span>
        <span className="text-gray-400">-</span>
      </div>
    )
  }
  return (
    <div className="text-sm">
      <span className="text-gray-500">{label}: </span>
      {isLink ? (
        <a href={value as string} target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:underline break-all">
          {value}
        </a>
      ) : (
        <span className="text-gray-900 break-all">{value}</span>
      )}
    </div>
  )
}

// Platform multi-select dropdown
function PlatformMultiSelect({ selected, onChange }: { selected: string[], onChange: (v: string[]) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  const platforms = ['抖音', '快手', '小红书', '视频号']

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const toggle = (p: string) => {
    if (selected.includes(p)) {
      onChange(selected.filter(s => s !== p))
    } else {
      onChange([...selected, p])
    }
  }

  const allSelected = selected.length === platforms.length
  const label = allSelected ? '全部平台' : selected.length === 0 ? '选择平台' : selected.join('、')

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="h-[46px] px-4 rounded-xl border border-gray-200 bg-white text-gray-700 font-medium hover:bg-gray-50 transition-colors flex items-center gap-2 min-w-[140px]"
      >
        <span>{label}</span>
        <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="absolute top-full left-0 mt-2 w-48 bg-white rounded-xl border border-gray-100 shadow-lg z-50 overflow-hidden"
          >
            {platforms.map((p) => (
              <button
                key={p}
                onClick={() => toggle(p)}
                className="w-full px-4 py-2.5 text-left text-sm hover:bg-gray-50 flex items-center justify-between transition-colors"
              >
                <span>{p}</span>
                <div className={`w-4 h-4 rounded border flex items-center justify-center ${selected.includes(p) ? 'bg-emerald-500 border-emerald-500' : 'border-gray-300'}`}>
                  {selected.includes(p) && <Check className="w-3 h-3 text-white" />}
                </div>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ============= Tab 1: 短视频获客 =============
function ShortVideoAcquisition() {
  const router = useRouter()
  const [keyword, setKeyword] = useState('')
  const [selectedCustomers, setSelectedCustomers] = useState<number[]>([])
  const [searchFocused, setSearchFocused] = useState(false)
  const [showContactPopup, setShowContactPopup] = useState<number | null>(null)
  const [showDetailModal, setShowDetailModal] = useState<XHSCollectedUser | null>(null)
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(['抖音', '快手', '小红书', '视频号'])
  const [collecting, setCollecting] = useState(false)
  const [collectError, setCollectError] = useState<string | null>(null)
  const [collectionTasks, setCollectionTasks] = useState<CollectionTask[]>([])
  const [taskPage, setTaskPage] = useState(1)
  const [taskTotalPages, setTaskTotalPages] = useState(1)
  const [taskTotal, setTaskTotal] = useState(0)
  const [loadingTasks, setLoadingTasks] = useState(false)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [highlightTaskCard, setHighlightTaskCard] = useState(false)
  const [showNewTaskHint, setShowNewTaskHint] = useState(false)

  // 当前选中的任务ID
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null)
  // 选中任务的采集结果用户列表
  const [collectedUsers, setCollectedUsers] = useState<XHSCollectedUser[]>([])
  const [usersTotal, setUsersTotal] = useState(0)
  const [usersPage, setUsersPage] = useState(1)
  const [usersTotalPages, setUsersTotalPages] = useState(1)
  const [loadingUsers, setLoadingUsers] = useState(false)

  // Hover tooltip for note content
  const [hoveredNote, setHoveredNote] = useState<{title: string, content: string} | null>(null)
  const [hoverPosition, setHoverPosition] = useState({ x: 0, y: 0 })

  // 筛选状态
  const [showFilterModal, setShowFilterModal] = useState(false)
  const [filterKeyword, setFilterKeyword] = useState('')
  const [filterType, setFilterType] = useState<'all' | 'notes' | 'comments'>('all')
  const [filterStartDate, setFilterStartDate] = useState('')
  const [filterEndDate, setFilterEndDate] = useState('')
  const [filterResults, setFilterResults] = useState<CollectionResultItem[]>([])
  const [filterTotal, setFilterTotal] = useState(0)
  const [filterPage, setFilterPage] = useState(1)
  const [filterTotalPages, setFilterTotalPages] = useState(1)
  const [loadingFilter, setLoadingFilter] = useState(false)
  const [isFiltered, setIsFiltered] = useState(false)

  // 加载任务列表
  const loadTasks = useCallback(async (page: number = 1) => {
    const token = tokenStorage.get()
    console.log('[loadTasks] Called with page:', page, 'token:', token ? 'exists' : 'null')
    if (!token) {
      console.log('[loadTasks] No token, skipping API call')
      return
    }
    setLoadingTasks(true)
    try {
      console.log('[loadTasks] Calling API...')
      // 一次性加载所有任务（实时统计各平台笔记数和评论数）
      const data = await collection.listTasks(token, page, 8)

      const allTasks = (data.items as CollectionTask[]).sort(
        (a: CollectionTask, b: CollectionTask) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )

      console.log('[loadTasks] API returned:', allTasks.length, 'items')
      setCollectionTasks(allTasks)
      setTaskPage(page)
      setTaskTotalPages(data.total_pages)
      setTaskTotal(data.total)

      // 如果当前没有选中任务且有任务数据，选中第一个任务
      if (!selectedTaskId && allTasks.length > 0) {
        setSelectedTaskId(allTasks[0].id)
      }
    } catch (error) {
      console.error('[loadTasks] API Error:', error)
    } finally {
      setLoadingTasks(false)
    }
  }, [selectedTaskId])

  // 加载指定任务的采集结果用户列表
  const loadUsersForTask = useCallback(async (taskId: string, page: number = 1) => {
    const token = tokenStorage.get()
    if (!token) return
    const task = collectionTasks.find(t => t.id === taskId)
    if (!task) return
    setLoadingUsers(true)
    try {
      // 多平台任务不传platform参数，查询所有平台结果
      const platform = task.platforms.length === 1 ? task.platforms[0] as 'xhs' | 'ks' | 'dy' : undefined
      const data = await collection.getUsers(token, taskId, platform, page, 10)
      setCollectedUsers(data.items)
      setUsersTotal(data.total)
      setUsersPage(data.page)
      setUsersTotalPages(data.total_pages)
    } catch (error) {
      console.error('[loadUsersForTask] API Error:', error)
    } finally {
      setLoadingUsers(false)
    }
  }, [collectionTasks])

  // 初始化加载任务列表
  useEffect(() => {
    console.log('[ShortVideoAcquisition] Component mounted, loading tasks...')
    const token = tokenStorage.get()
    console.log('[ShortVideoAcquisition] Token:', token ? 'exists' : 'null')
    loadTasks(1)
  }, [loadTasks])

  // 当选中任务变化时，加载该任务的采集结果
  useEffect(() => {
    if (selectedTaskId) {
      loadUsersForTask(selectedTaskId, 1)
    }
  }, [selectedTaskId, loadUsersForTask])

  // 30秒轮询任务详情（刷新评论数和笔记数）
  useEffect(() => {
    const pollingTasks = collectionTasks.filter(
      t => t.status === 'RUNNING' || t.status === 'PENDING'
    )
    if (pollingTasks.length === 0) return

    const token = tokenStorage.get()
    if (!token) return

    const interval = setInterval(async () => {
      // 并发调用所有任务详情接口
      await Promise.all(
        pollingTasks.map(async (task) => {
          try {
            const detail = await collection.getTask(token, task.id, task.platforms[0] as 'xhs' | 'ks' | 'dy')
            setCollectionTasks(prev =>
              prev.map(t => t.id === task.id ? detail : t)
            )
          } catch (err) {
            console.error(`[pollTask] Error for task ${task.id}:`, err)
          }
        })
      )
    }, 30000)

    return () => clearInterval(interval)
  }, [collectionTasks])

  // 3秒轮询选中任务的采集结果（如果任一平台状态为采集中或等待中）
  useEffect(() => {
    if (!selectedTaskId) return
    const selectedTask = collectionTasks.find(t => t.id === selectedTaskId)
    if (!selectedTask) return
    // 检查是否有任何平台在运行中
    const isAnyRunning = selectedTask.platforms.some(p =>
      (p === 'xhs' && (selectedTask.xhs_status === 'RUNNING' || selectedTask.xhs_status === 'PENDING')) ||
      (p === 'ks' && (selectedTask.ks_status === 'RUNNING' || selectedTask.ks_status === 'PENDING')) ||
      (p === 'dy' && (selectedTask.dy_status === 'RUNNING' || selectedTask.dy_status === 'PENDING'))
    )
    if (!isAnyRunning) {
      return
    }

    const token = tokenStorage.get()
    if (!token) return

    const interval = setInterval(async () => {
      console.log('[pollUsers] Refreshing users for task:', selectedTaskId)
      try {
        // 多平台任务不传platform参数，查询所有平台结果
        const platform = selectedTask.platforms.length === 1 ? selectedTask.platforms[0] as 'xhs' | 'ks' : undefined
        const data = await collection.getUsers(token, selectedTaskId, platform, 1, 10)
        setCollectedUsers(data.items)
        setUsersTotal(data.total)
        setUsersPage(data.page)
        setUsersTotalPages(data.total_pages)
      } catch (err) {
        console.error('[pollUsers] Error:', err)
      }
    }, 3000)

    return () => clearInterval(interval)
  }, [selectedTaskId, collectionTasks])

  // 停止任务
  const handleStopTask = async (taskId: string) => {
    const token = tokenStorage.get()
    if (!token) return
    const task = collectionTasks.find(t => t.id === taskId)
    if (!task) return
    setActionLoading(taskId)
    try {
      await collection.stopTask(token, taskId, task.platforms[0] as 'xhs' | 'ks' | 'dy')
      setCollectionTasks(prev =>
        prev.map(t => t.id === taskId ? { ...t, status: 'STOPPED' } : t)
      )
    } catch (err: any) {
      console.error('[stopTask] Error:', err)
      // 如果任务已结束，同步更新 UI 状态
      if (err?.status === 400) {
        // 重新查询最新状态
        try {
          const latest = await collection.getTask(token, taskId, task.platforms[0] as 'xhs' | 'ks' | 'dy')
          setCollectionTasks(prev =>
            prev.map(t => t.id === taskId ? latest : t)
          )
        } catch {}
      }
    } finally {
      setActionLoading(null)
    }
  }

  // 删除任务
  const handleDeleteTask = async (taskId: string) => {
    const token = tokenStorage.get()
    if (!token) return
    const task = collectionTasks.find(t => t.id === taskId)
    if (!task) return
    setActionLoading(taskId)
    try {
      await collection.deleteTask(token, taskId, task.platforms[0] as 'xhs' | 'ks' | 'dy')
      setCollectionTasks(prev => prev.filter(t => t.id !== taskId))
      // 如果删除的是当前选中的任务，选中第一个任务
      if (selectedTaskId === taskId) {
        const remainingTasks = collectionTasks.filter(t => t.id !== taskId)
        setSelectedTaskId(remainingTasks.length > 0 ? remainingTasks[0].id : null)
      }
    } catch (err) {
      console.error('[deleteTask] Error:', err)
    } finally {
      setActionLoading(null)
    }
  }

  // 点击任务卡片
  const handleTaskClick = (taskId: string) => {
    setSelectedTaskId(taskId)
  }

  // 高亮任务卡片并显示新建提示
  const handleNewTaskClick = () => {
    setHighlightTaskCard(true)
    setShowNewTaskHint(true)
    // 3秒后自动关闭高亮
    setTimeout(() => {
      setHighlightTaskCard(false)
    }, 3000)
  }

  // 停止所有采集中的人物
  const handleStopAllTasks = async () => {
    const token = tokenStorage.get()
    if (!token) return
    const runningTasks = collectionTasks.filter(
      t => t.status === 'RUNNING' || t.status === 'PENDING'
    )
    // 并行停止所有任务
    await Promise.all(
      runningTasks.map(task => handleStopTask(task.id))
    )
  }

  const toggleCustomer = (index: number) => {
    setSelectedCustomers(prev =>
      prev.includes(index) ? prev.filter(c => c !== index) : [...prev, index]
    )
  }

  const toggleAll = () => {
    if (selectedCustomers.length === collectedUsers.length) {
      setSelectedCustomers([])
    } else {
      setSelectedCustomers(collectedUsers.map((_, i) => i))
    }
  }

  const handleStartCollection = async () => {
    if (!keyword.trim()) return

    const token = tokenStorage.get()
    if (!token) {
      setCollectError('请先登录')
      return
    }

    // 获取选中的采集平台（小红书、快手或抖音）
    const platforms = selectedPlatforms.filter(p => p === '小红书' || p === '快手' || p === '抖音')
    if (platforms.length === 0) {
      setCollectError('请选择小红书、快手或抖音平台')
      return
    }

    setCollecting(true)
    setCollectError(null)
    setShowNewTaskHint(false)
    setHighlightTaskCard(false)
    try {
      // 将平台名称转换为代码
      const platformCodes = platforms.map(p => p === '快手' ? 'ks' : p === '抖音' ? 'dy' : 'xhs')
      // 创建单一任务，支持多平台
      const newTask = await collection.createTask(token, {
        keyword: keyword.trim(),
        sort: 'general',
        note_type: '_0',
        platforms: platformCodes,
      })
      // 添加新任务到任务列表顶部
      setCollectionTasks(prev => [newTask, ...prev])
      // 选中新创建的任务
      setSelectedTaskId(newTask.id)
      setKeyword('')
    } catch (err: any) {
      console.error('创建采集任务失败:', err)
      setCollectError(err?.message || '创建采集任务失败')
    } finally {
      setCollecting(false)
    }
  }

  // 应用筛选
  const handleApplyFilter = async () => {
    if (!selectedTaskId) return

    const token = tokenStorage.get()
    if (!token) return

    const selectedTask = collectionTasks.find(t => t.id === selectedTaskId)
    if (!selectedTask) return

    setLoadingFilter(true)
    setIsFiltered(true)
    try {
      const data = await collectionResults.filter(token, selectedTaskId, selectedTask.platforms[0] as 'xhs' | 'ks', {
        keyword: filterKeyword || undefined,
        filterType: filterType,
        startDate: filterStartDate || undefined,
        endDate: filterEndDate || undefined,
        page: 1,
        pageSize: 10,
      })
      setFilterResults(data.items)
      setFilterTotal(data.total)
      setFilterPage(data.page)
      setFilterTotalPages(data.total_pages)
      setShowFilterModal(false)
    } catch (err) {
      console.error('[handleApplyFilter] Error:', err)
    } finally {
      setLoadingFilter(false)
    }
  }

  // 清除筛选
  const handleClearFilter = () => {
    setFilterKeyword('')
    setFilterType('all')
    setFilterStartDate('')
    setFilterEndDate('')
    setFilterResults([])
    setFilterTotal(0)
    setFilterPage(1)
    setFilterTotalPages(1)
    setIsFiltered(false)
  }

  // 加载筛选结果分页
  const loadFilterPage = async (page: number) => {
    if (!selectedTaskId) return

    const token = tokenStorage.get()
    if (!token) return

    const selectedTask = collectionTasks.find(t => t.id === selectedTaskId)
    if (!selectedTask) return

    setLoadingFilter(true)
    try {
      const data = await collectionResults.filter(token, selectedTaskId, selectedTask.platforms[0] as 'xhs' | 'ks', {
        keyword: filterKeyword || undefined,
        filterType: filterType,
        startDate: filterStartDate || undefined,
        endDate: filterEndDate || undefined,
        page,
        pageSize: 10,
      })
      setFilterResults(data.items)
      setFilterPage(data.page)
      setFilterTotalPages(data.total_pages)
    } catch (err) {
      console.error('[loadFilterPage] Error:', err)
    } finally {
      setLoadingFilter(false)
    }
  }

  // 导出
  const handleExport = async () => {
    if (!selectedTaskId) return

    const token = tokenStorage.get()
    if (!token) return

    const selectedTask = collectionTasks.find(t => t.id === selectedTaskId)
    if (!selectedTask) return

    try {
      await collectionResults.export(token, selectedTaskId, selectedTask.platforms[0] as 'xhs' | 'ks', {
        keyword: filterKeyword || undefined,
        filterType: filterType,
        startDate: filterStartDate || undefined,
        endDate: filterEndDate || undefined,
      })
    } catch (err) {
      console.error('[handleExport] Error:', err)
    }
  }

  // 格式化时间戳为 Y/M/D H:M:S 格式（东八区）
  const formatDateTime = (timestamp: number | string | Date | undefined | null): string => {
    if (!timestamp) return '-'
    const date = new Date(timestamp)
    // Add 8 hours to convert UTC to UTC+8 (China timezone)
    const chinaTime = new Date(date.getTime() + 8 * 60 * 60 * 1000)
    const y = chinaTime.getUTCFullYear()
    const m = String(chinaTime.getUTCMonth() + 1).padStart(2, '0')
    const d = String(chinaTime.getUTCDate()).padStart(2, '0')
    const h = String(chinaTime.getUTCHours()).padStart(2, '0')
    const min = String(chinaTime.getUTCMinutes()).padStart(2, '0')
    const s = String(chinaTime.getUTCSeconds()).padStart(2, '0')
    return `${y}/${m}/${d} ${h}:${min}:${s}`
  }

  // 格式化相对时间
  const formatTime = (timestamp: number | undefined | null): string => {
    if (!timestamp) return '-'
    const date = new Date(timestamp * 1000)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const minutes = Math.floor(diff / 60000)
    if (minutes < 1) return '刚刚'
    if (minutes < 60) return `${minutes}分钟前`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours}小时前`
    const days = Math.floor(hours / 24)
    return `${days}天前`
  }

  // 获取用户显示名称
  const getDisplayName = (user: XHSCollectedUser): string => {
    return user.nickname || user.red_id || user.userid || '未知用户'
  }

  // 获取用户头像字符
  const getAvatarChar = (user: XHSCollectedUser): string => {
    const name = getDisplayName(user)
    return name.charAt(0).toUpperCase()
  }

  // 从 CollectionResultItem 获取头像URL
  const getFilteredAvatar = (item: CollectionResultItem): string | undefined => {
    if (item.type === 'comment') {
      return item.comment_user_avatar
    }
    return item.note_user_avatar
  }

  // 从 CollectionResultItem 获取显示名称
  const getFilteredDisplayName = (item: CollectionResultItem): string => {
    if (item.type === 'comment') {
      return item.comment_user_nickname || item.comment_user_red_id || '未知用户'
    }
    return item.note_user_nickname || item.note_user_red_id || '未知用户'
  }

  // 从 CollectionResultItem 获取显示头像字符
  const getFilteredAvatarChar = (item: CollectionResultItem): string => {
    const name = getFilteredDisplayName(item)
    return name.charAt(0).toUpperCase()
  }

  // 从 CollectionResultItem 获取内容
  const getFilteredNoteContent = (item: CollectionResultItem): string => {
    if (item.type === 'note') {
      if (item.platform === 'ks') {
        // 快手平台显示 title + description
        const title = item.note_title || ''
        const desc = item.note_content || ''
        return title && desc ? `${title}\n${desc}` : title || desc || '-'
      }
      return item.note_content || '-'
    }
    return item.note_title || '-'
  }

  // 从 CollectionResultItem 获取评论内容
  const getFilteredCommentContent = (item: CollectionResultItem): string => {
    if (item.type === 'note') {
      return '-'
    }
    return item.comment_content || '-'
  }

  // 从 CollectionResultItem 获取父评论
  const getFilteredParentComment = (item: CollectionResultItem): string => {
    if (item.type === 'note') {
      return ''
    }
    return item.parent_comment_content || ''
  }

  // 从 CollectionResultItem 获取时间（统一显示评论时间）
  const getFilteredTime = (item: CollectionResultItem): string => {
    // 笔记类型没有评论时间，显示-
    if (item.type === 'note') {
      return '-'
    }
    // 评论显示评论时间（后端已转换为 Y/M/D H:M:S 格式的字符串）
    return item.comment_time || '-'
  }

  // 从 CollectionResultItem 获取链接
  const getFilteredNoteLink = (item: CollectionResultItem): string => {
    return item.note_link || '#'
  }

  // 获取截断的标题（前10个字）
  const getTruncatedTitle = (title: string | null | undefined): string => {
    if (!title) return ''
    return title.length > 10 ? title.substring(0, 10) + '...' : title
  }

  // 获取完整的标题和内容用于tooltip
  const getFullNoteInfo = (item: CollectionResultItem): { title: string, content: string } => {
    if (item.type === 'note') {
      if (item.platform === 'ks') {
        return {
          title: item.note_title || '',
          content: item.note_content || ''
        }
      }
      return {
        title: item.note_title || '',
        content: item.note_content || ''
      }
    }
    return {
      title: item.note_title || '-',
      content: item.note_content || '-'
    }
  }

  // 处理鼠标进入显示tooltip
  const handleNoteMouseEnter = (e: React.MouseEvent, title: string, content: string) => {
    setHoveredNote({ title, content })
    setHoverPosition({ x: e.clientX, y: e.clientY })
  }

  const handleNoteMouseLeave = () => {
    setHoveredNote(null)
  }

  const handleNoteMouseMove = (e: React.MouseEvent) => {
    setHoverPosition({ x: e.clientX, y: e.clientY })
  }

  return (
    <div className="space-y-4">
      {/* Collection Configuration Card - Top Full Width */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4">
        <div className="flex items-center gap-4 flex-wrap">
          {showNewTaskHint && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="w-full mb-2 p-2 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-700"
            >
              通过"输入关键词 → 选择平台 → 开始采集"来新建任务
            </motion.div>
          )}
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${searchFocused ? 'text-emerald-500' : 'text-gray-400'}`} />
              <input
                type="text"
                placeholder="输入关键词..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                onKeyDown={(e) => e.key === 'Enter' && handleStartCollection()}
                className={`w-full pl-9 pr-3 py-3 rounded-xl border transition-all outline-none text-sm ${
                  searchFocused
                    ? 'border-emerald-500 ring-2 ring-emerald-500/10'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              />
            </div>
          </div>
          <PlatformMultiSelect selected={selectedPlatforms} onChange={setSelectedPlatforms} />
          <button
            onClick={handleStartCollection}
            disabled={!keyword.trim() || collecting}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-medium hover:shadow-lg hover:shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {collecting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                采集中...
              </>
            ) : (
              <>
                <Search className="w-4 h-4" />
                开始采集
              </>
            )}
          </button>
          {collectError && (
            <p className="w-full text-xs text-red-500 mt-1">{collectError}</p>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Task List - Left Side */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">采集任务</h3>
                  <p className="text-xs text-gray-500">多平台采集任务实时监控</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleNewTaskClick}
                  className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-600 text-xs font-medium hover:bg-emerald-100 transition-colors flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  新建
                </button>
                <button
                  onClick={handleStopAllTasks}
                  className="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-medium hover:bg-red-100 transition-colors flex items-center gap-1"
                >
                  <Pause className="w-3 h-3" />
                  停止
                </button>
              </div>
            </div>
          </div>

          {/* Task Items */}
          <div className="p-4 space-y-3">
            {collectionTasks.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">暂无采集任务</p>
            ) : (
              collectionTasks.map((task) => (
                <div
                  key={task.id}
                  onClick={() => handleTaskClick(task.id)}
                  className={`p-3 rounded-xl border cursor-pointer transition-all ${
                    selectedTaskId === task.id
                      ? 'border-emerald-400 bg-emerald-50/50 shadow-sm'
                      : 'border-gray-100 hover:border-emerald-200 hover:shadow-sm'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        {task.platforms.map(p => (
                          <div key={p} className="flex items-center gap-1">
                            <PlatformBadge platform={p === 'ks' ? '快手' : p === 'dy' ? '抖音' : p === 'xhs' ? '小红书' : p} />
                            <StatusBadge status={p === 'xhs' ? (task.xhs_status || 'PENDING') : p === 'ks' ? (task.ks_status || 'PENDING') : (task.dy_status || 'PENDING')} />
                          </div>
                        ))}
                      </div>
                      <span className="text-sm font-medium text-gray-900">{task.keyword}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        title="停止"
                        disabled={actionLoading === task.id || (task.platforms.every(p =>
                          (p === 'xhs' ? task.xhs_status : p === 'ks' ? task.ks_status : task.dy_status) === 'STOPPED' ||
                          (p === 'xhs' ? task.xhs_status : p === 'ks' ? task.ks_status : task.dy_status) === 'COMPLETED' ||
                          (p === 'xhs' ? task.xhs_status : p === 'ks' ? task.ks_status : task.dy_status) === 'FAILED'
                        ))}
                        onClick={(e) => {
                          e.stopPropagation()
                          handleStopTask(task.id)
                        }}
                      >
                        <Pause className="w-3.5 h-3.5" />
                      </button>
                      <button
                        className="p-1.5 rounded-lg bg-gray-50 text-gray-500 hover:bg-red-100 hover:text-red-600 transition-colors disabled:opacity-50"
                        title="删除"
                        disabled={actionLoading === task.id}
                        onClick={(e) => {
                          e.stopPropagation()
                          handleDeleteTask(task.id)
                        }}
                      >
                        {actionLoading === task.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 mt-2 text-xs text-gray-500 whitespace-nowrap">
                    <span><span className="text-gray-700 font-medium">{task.collected_comments}</span> 评论</span>
                    <span><span className="text-emerald-600 font-medium">{task.collected_notes}</span> 笔记</span>
                    <span>{formatDateTime(task.created_at)}</span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Task List Pagination */}
          {taskTotalPages > 1 && (
            <div className="flex items-center justify-center gap-2 py-4 border-t border-gray-100">
              <button
                onClick={() => loadTasks(taskPage - 1)}
                disabled={taskPage <= 1}
                className="w-8 h-8 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center"
              >
                <ChevronRight className="w-4 h-4 rotate-180" />
              </button>
              <div className="flex items-center gap-1">
                {Array.from({ length: taskTotalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    onClick={() => loadTasks(page)}
                    className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                      taskPage === page
                        ? 'bg-emerald-500 text-white'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {page}
                  </button>
                ))}
              </div>
              <button
                onClick={() => loadTasks(taskPage + 1)}
                disabled={taskPage >= taskTotalPages}
                className="w-8 h-8 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Customer List - Right Side */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <h3 className="font-semibold text-gray-900">采集结果列表</h3>
              <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-600">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                实时推送
              </span>
              <span className="text-sm text-gray-500">共 {isFiltered ? filterTotal : usersTotal} 条</span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowFilterModal(true)}
                className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors flex items-center gap-2 ${
                  isFiltered
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                    : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Filter className="w-4 h-4" />
                筛选
                {isFiltered && (
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                )}
              </button>
              <button
                onClick={handleExport}
                disabled={!selectedTaskId}
                className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download className="w-4 h-4" />
                导出
              </button>
              <button
                onClick={() => {
                  if (selectedCustomers.length > 0 && selectedTaskId) {
                    const selectedUserIds = selectedCustomers.map(idx => collectedUsers[idx]?.userid || idx.toString()).join(',')
                    router.push(`/dashboard?module=batch_reach&taskId=${selectedTaskId}&customers=${selectedUserIds}&source=public_leads&modal=1`)
                  }
                }}
                disabled={selectedCustomers.length === 0}
                className="px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-sm font-medium hover:shadow-lg hover:shadow-emerald-500/25 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none"
              >
                <Send className="w-4 h-4" />
                批量触达 ({selectedCustomers.length})
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            {loadingUsers ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
                <span className="ml-2 text-sm text-gray-500">加载中...</span>
              </div>
            ) : collectedUsers.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                <Users className="w-12 h-12 mb-2" />
                <p>暂无采集结果</p>
              </div>
            ) : (
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left">
                      <input
                        type="checkbox"
                        checked={selectedCustomers.length === collectedUsers.length}
                        onChange={toggleAll}
                        className="w-4 h-4 rounded border-gray-300 text-emerald-500 focus:ring-emerald-500"
                      />
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">用户信息</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">帖子信息</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">评论内容</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">采集时间</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {isFiltered ? (
                    // 筛选结果视图
                    loadingFilter ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-12 text-center">
                          <Loader2 className="w-6 h-6 animate-spin text-emerald-500 mx-auto" />
                          <span className="ml-2 text-sm text-gray-500">筛选中...</span>
                        </td>
                      </tr>
                    ) : filterResults.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-12 text-center text-gray-400">
                          <Users className="w-12 h-12 mx-auto mb-2" />
                          <p>暂无筛选结果</p>
                        </td>
                      </tr>
                    ) : (
                      filterResults.map((item, index) => (
                        <motion.tr
                          key={item.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="hover:bg-gray-50 transition-colors"
                        >
                          <td className="px-4 py-3">
                            <input
                              type="checkbox"
                              disabled
                              className="w-4 h-4 rounded border-gray-300 text-emerald-500 focus:ring-emerald-500 opacity-50 cursor-not-allowed"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              {getFilteredAvatar(item) ? (
                                <img
                                  src={getFilteredAvatar(item)}
                                  alt=""
                                  className="w-8 h-8 rounded-full object-cover"
                                />
                              ) : (
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 text-white flex items-center justify-center font-medium text-xs">
                                  {getFilteredAvatarChar(item)}
                                </div>
                              )}
                              <div className="min-w-0">
                                <div className="font-medium text-gray-900 text-sm truncate max-w-[100px]" title={getFilteredDisplayName(item)}>
                                  {getFilteredDisplayName(item)}
                                </div>
                                <PlatformBadge platform={item.type === 'note' ? '帖子' : '评论'} />
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div
                              className="text-sm text-gray-900 max-w-[200px] cursor-help"
                              onMouseEnter={(e) => {
                                const info = getFullNoteInfo(item)
                                handleNoteMouseEnter(e, info.title, info.content)
                              }}
                              onMouseLeave={handleNoteMouseLeave}
                              onMouseMove={handleNoteMouseMove}
                            >
                              <div className="font-medium">{getTruncatedTitle(item.note_title)}</div>
                              <div className="text-gray-500 truncate">{item.note_content || '-'}</div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="text-sm text-gray-600 max-w-[240px] truncate" title={getFilteredCommentContent(item)}>
                              {getFilteredCommentContent(item)}
                            </div>
                            {getFilteredParentComment(item) && (
                              <div className="text-xs text-gray-400 max-w-[240px] truncate mt-0.5" title={`回复: ${getFilteredParentComment(item)}`}>
                                回复: {getFilteredParentComment(item)}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span className="text-sm text-gray-500">
                              {getFilteredTime(item)}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1">
                              <a
                                href={getFilteredNoteLink(item)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1.5 rounded-lg hover:bg-emerald-50 transition-colors text-gray-400 hover:text-emerald-600"
                                title="查看原文"
                              >
                                <ExternalLink className="w-4 h-4" />
                              </a>
                            </div>
                          </td>
                        </motion.tr>
                      ))
                    )
                  ) : (
                    // 默认视图 - collectedUsers
                    collectedUsers.map((user, index) => (
                      <motion.tr
                        key={user.comment_id || `${user.userid}-${index}`}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={selectedCustomers.includes(index)}
                            onChange={() => toggleCustomer(index)}
                            className="w-4 h-4 rounded border-gray-300 text-emerald-500 focus:ring-emerald-500"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            {user.avatar ? (
                              <img
                                src={user.avatar}
                                alt=""
                                className="w-8 h-8 rounded-full object-cover"
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-white flex items-center justify-center font-medium text-xs">
                                {getAvatarChar(user)}
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="font-medium text-gray-900 text-sm truncate max-w-[100px]" title={getDisplayName(user)}>
                                {getDisplayName(user)}
                              </div>
                              <PlatformBadge platform={user.platform || '小红书'} />
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div
                            className="text-sm text-gray-900 max-w-[200px] cursor-help"
                            onMouseEnter={(e) => {
                              handleNoteMouseEnter(e, user.note_title || '', user.note_content_full || user.note_content || '')
                            }}
                            onMouseLeave={handleNoteMouseLeave}
                            onMouseMove={handleNoteMouseMove}
                          >
                            <div className="font-medium">{getTruncatedTitle(user.note_title)}</div>
                            <div className="text-gray-500 truncate">{user.note_content || '-'}</div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-sm text-gray-600 max-w-[240px] truncate" title={user.comment_content || ''}>
                            {user.comment_content || '-'}
                          </div>
                          {user.parent_comment_content && user.parent_comment_content !== '' && (
                            <div className="text-xs text-gray-400 max-w-[240px] truncate mt-0.5" title={`回复: ${user.parent_comment_content}`}>
                              回复: {user.parent_comment_content}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className="text-sm text-gray-500">
                            {user.collected_at ? formatDateTime(user.collected_at) : '-'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            <a
                              href={user.note_link || '#'}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded-lg hover:bg-emerald-50 transition-colors text-gray-400 hover:text-emerald-600"
                              title="查看原文"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>
                            <button className="p-1.5 rounded-lg hover:bg-emerald-50 transition-colors text-gray-400 hover:text-emerald-600" title="发私信">
                              <MessageSquare className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setShowDetailModal(user)}
                              className="p-1.5 rounded-lg hover:bg-emerald-50 transition-colors text-gray-400 hover:text-emerald-600"
                              title="查看详情"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>

          {/* Pagination */}
          {isFiltered ? (
            filterTotalPages > 1 && (
              <div className="flex items-center justify-center gap-2 py-4 border-t border-gray-100">
                <button
                  onClick={() => loadFilterPage(filterPage - 1)}
                  disabled={filterPage <= 1}
                  className="w-8 h-8 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  <ChevronRight className="w-4 h-4 rotate-180" />
                </button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: filterTotalPages }, (_, i) => i + 1).map(page => (
                    <button
                      key={page}
                      onClick={() => loadFilterPage(page)}
                      className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                        filterPage === page
                          ? 'bg-emerald-500 text-white'
                          : 'text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => loadFilterPage(filterPage + 1)}
                  disabled={filterPage >= filterTotalPages}
                  className="w-8 h-8 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )
          ) : (
            usersTotalPages > 1 && (
              <div className="flex items-center justify-center gap-2 py-4 border-t border-gray-100">
                <button
                  onClick={() => loadUsersForTask(selectedTaskId!, usersPage - 1)}
                  disabled={usersPage <= 1}
                  className="w-8 h-8 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  <ChevronRight className="w-4 h-4 rotate-180" />
                </button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: usersTotalPages }, (_, i) => i + 1).map(page => (
                    <button
                      key={page}
                      onClick={() => loadUsersForTask(selectedTaskId!, page)}
                      className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                        usersPage === page
                          ? 'bg-emerald-500 text-white'
                          : 'text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => loadUsersForTask(selectedTaskId!, usersPage + 1)}
                  disabled={usersPage >= usersTotalPages}
                  className="w-8 h-8 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )
          )}

          {/* Contact Popup */}
          <AnimatePresence>
            {showContactPopup !== null && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
                onClick={() => setShowContactPopup(null)}
              >
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  onClick={(e) => e.stopPropagation()}
                  className="bg-white rounded-2xl p-6 w-full max-w-sm mx-4"
                >
                  {(() => {
                    const user = collectedUsers[showContactPopup]
                    if (!user) return null
                    return (
                      <>
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-white flex items-center justify-center font-medium">
                              {getAvatarChar(user)}
                            </div>
                            <div>
                              <div className="font-medium text-gray-900">{getDisplayName(user)}</div>
                              <div className="text-xs text-gray-500">{user.platform || '小红书'}</div>
                            </div>
                          </div>
                          <button
                            onClick={() => setShowContactPopup(null)}
                            className="p-2 rounded-lg hover:bg-gray-100 text-gray-400"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                        <div className="space-y-3">
                          {user.phone && (
                            <div className="p-3 bg-gray-50 rounded-xl">
                              <div className="text-xs text-gray-500 mb-1">手机号码</div>
                              <div className="flex items-center justify-between">
                                <span className="font-medium text-gray-900">{user.phone}</span>
                                <button className="p-1.5 rounded-lg hover:bg-gray-200 text-gray-500">
                                  <Copy className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          )}
                          {user.wechat && (
                            <div className="p-3 bg-gray-50 rounded-xl">
                              <div className="text-xs text-gray-500 mb-1">微信号</div>
                              <div className="flex items-center justify-between">
                                <span className="font-medium text-gray-900">{user.wechat}</span>
                                <button className="p-1.5 rounded-lg hover:bg-gray-200 text-gray-500">
                                  <Copy className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          )}
                          {user.email && (
                            <div className="p-3 bg-gray-50 rounded-xl">
                              <div className="text-xs text-gray-500 mb-1">邮箱</div>
                              <div className="flex items-center justify-between">
                                <span className="font-medium text-gray-900">{user.email}</span>
                                <button className="p-1.5 rounded-lg hover:bg-gray-200 text-gray-500">
                                  <Copy className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          )}
                          {!user.phone && !user.wechat && !user.email && (
                            <div className="p-3 bg-gray-50 rounded-xl text-center text-gray-500 text-sm">
                              暂无联系方式
                            </div>
                          )}
                          <div className="flex gap-2">
                            <button className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-sm font-medium flex items-center justify-center gap-2">
                              <MessageSquare className="w-4 h-4" />
                              发私信
                            </button>
                            <button className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-700 text-sm font-medium flex items-center justify-center gap-2">
                              <UserPlus className="w-4 h-4" />
                              加微信
                            </button>
                          </div>
                        </div>
                      </>
                    )
                  })()}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 详情弹窗 */}
          <AnimatePresence>
            {showDetailModal && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
                onClick={() => setShowDetailModal(null)}
              >
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  onClick={(e) => e.stopPropagation()}
                  className="bg-white rounded-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col"
                >
                  <div className="flex items-center justify-between p-4 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-white flex items-center justify-center font-medium">
                        {getAvatarChar(showDetailModal)}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{getDisplayName(showDetailModal)}</div>
                        <div className="text-xs text-gray-500">{showDetailModal.platform || '小红书'}</div>
                      </div>
                    </div>
                    <button
                      onClick={() => setShowDetailModal(null)}
                      className="p-2 rounded-lg hover:bg-gray-100 text-gray-400"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="p-4 overflow-y-auto flex-1">
                    <div className="space-y-4">
                      {/* 用户信息 */}
                      <div>
                        <h3 className="text-sm font-medium text-gray-500 mb-2">用户信息</h3>
                        <div className="grid grid-cols-2 gap-3">
                          <DetailItem label="用户ID" value={showDetailModal.userid} />
                          <DetailItem label="昵称" value={showDetailModal.nickname} />
                          <DetailItem label="小红书ID" value={showDetailModal.red_id} />
                          <DetailItem label="性别" value={showDetailModal.gender === 1 ? '男' : showDetailModal.gender === 2 ? '女' : '未知'} />
                          <DetailItem label="地区" value={showDetailModal.location} />
                          <DetailItem label="IP属地" value={showDetailModal.ip_location} />
                          <DetailItem label="关注数" value={showDetailModal.follows} />
                          <DetailItem label="粉丝数" value={showDetailModal.fans} />
                          <DetailItem label="获赞数" value={showDetailModal.liked} />
                          <DetailItem label="收藏数" value={showDetailModal.collected} />
                          <DetailItem label="发现页数" value={showDetailModal.ndiscovery} />
                          <DetailItem label="官方认证" value={showDetailModal.red_official_verified ? '是' : '否'} />
                          <DetailItem label="个人简介" value={showDetailModal.desc} />
                        </div>
                      </div>

                      {/* 帖子信息 */}
                      <div>
                        <h3 className="text-sm font-medium text-gray-500 mb-2">帖子信息</h3>
                        <div className="grid grid-cols-2 gap-3">
                          <DetailItem label="帖子ID" value={showDetailModal.note_id} />
                          <DetailItem label="帖子标题" value={showDetailModal.note_title} />
                        </div>
                        <div className="mt-2">
                          <DetailItem label="帖子内容" value={showDetailModal.note_content_full || showDetailModal.note_content} />
                        </div>
                        <div className="mt-2">
                          <DetailItem label="帖子链接" value={showDetailModal.note_link} isLink />
                        </div>
                      </div>

                      {/* 评论信息 */}
                      <div>
                        <h3 className="text-sm font-medium text-gray-500 mb-2">评论信息</h3>
                        <div className="grid grid-cols-2 gap-3">
                          <DetailItem label="评论ID" value={showDetailModal.comment_id} />
                          <DetailItem label="评论内容" value={showDetailModal.comment_content} />
                          <DetailItem label="评论点赞数" value={showDetailModal.comment_like_count} />
                          <DetailItem label="评论时间" value={showDetailModal.comment_time || '-'} />
                          <DetailItem label="父级评论ID" value={showDetailModal.parent_comment_id} />
                          <DetailItem label="父级评论内容" value={showDetailModal.parent_comment_content} />
                        </div>
                      </div>

                      {/* 联系方式 */}
                      <div>
                        <h3 className="text-sm font-medium text-gray-500 mb-2">联系方式</h3>
                        <div className="grid grid-cols-2 gap-3">
                          <DetailItem label="手机号" value={showDetailModal.phone} />
                          <DetailItem label="微信号" value={showDetailModal.wechat} />
                          <DetailItem label="邮箱" value={showDetailModal.email} />
                        </div>
                      </div>

                      {/* 采集信息 */}
                      <div>
                        <h3 className="text-sm font-medium text-gray-500 mb-2">采集信息</h3>
                        <div className="grid grid-cols-2 gap-3">
                          <DetailItem label="采集时间" value={formatDateTime(showDetailModal.collected_at)} />
                          <DetailItem label="用户采集时间" value={formatDateTime(showDetailModal.user_collected_at)} />
                          <DetailItem label="来源平台" value={showDetailModal.platform} />
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 筛选弹窗 */}
          <AnimatePresence>
            {showFilterModal && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
                onClick={() => setShowFilterModal(false)}
              >
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  onClick={(e) => e.stopPropagation()}
                  className="bg-white rounded-2xl w-full max-w-md overflow-hidden"
                >
                  <div className="flex items-center justify-between p-4 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
                        <Filter className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">筛选采集结果</h3>
                        <p className="text-xs text-gray-500">按关键词和时间范围筛选</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setShowFilterModal(false)}
                      className="p-2 rounded-lg hover:bg-gray-100 text-gray-400"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="p-4 space-y-4">
                    {/* 关键词 */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">关键词</label>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="text"
                          placeholder="搜索帖子标题、内容或评论..."
                          value={filterKeyword}
                          onChange={(e) => setFilterKeyword(e.target.value)}
                          className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-200 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
                        />
                      </div>
                    </div>

                    {/* 筛选类型 */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">数据类型</label>
                      <div className="flex gap-2">
                        {[
                          { value: 'all', label: '全部' },
                          { value: 'notes', label: '仅帖子' },
                          { value: 'comments', label: '仅评论' },
                        ].map((opt) => (
                          <button
                            key={opt.value}
                            onClick={() => setFilterType(opt.value as 'all' | 'notes' | 'comments')}
                            className={`flex-1 px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
                              filterType === opt.value
                                ? 'border-emerald-500 bg-emerald-50 text-emerald-600'
                                : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* 时间范围 */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">时间范围</label>
                      <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <input
                            type="date"
                            value={filterStartDate}
                            onChange={(e) => setFilterStartDate(e.target.value)}
                            className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-200 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
                            placeholder="开始日期"
                          />
                        </div>
                        <span className="text-gray-400">-</span>
                        <div className="relative flex-1">
                          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <input
                            type="date"
                            value={filterEndDate}
                            onChange={(e) => setFilterEndDate(e.target.value)}
                            className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-200 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
                            placeholder="结束日期"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 p-4 border-t border-gray-100 bg-gray-50">
                    <button
                      onClick={handleClearFilter}
                      className="flex-1 px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
                    >
                      清除筛选
                    </button>
                    <button
                      onClick={handleApplyFilter}
                      disabled={loadingFilter}
                      className="flex-1 px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-sm font-medium hover:shadow-lg hover:shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {loadingFilter ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          筛选中...
                        </>
                      ) : (
                        <>
                          <Filter className="w-4 h-4" />
                          应用筛选
                        </>
                      )}
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Hover Tooltip for Note Content */}
      <AnimatePresence>
        {hoveredNote && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed z-[9999] pointer-events-none"
            style={{
              left: typeof window !== 'undefined' ? Math.min(hoverPosition.x + 10, window.innerWidth - 320) : hoverPosition.x + 10,
              top: hoverPosition.y + 10,
              maxWidth: '300px'
            }}
          >
            <div className="bg-gray-900 text-white rounded-lg shadow-xl p-3 text-sm">
              <div className="font-medium mb-1">{hoveredNote.title || '(无标题)'}</div>
              <div className="text-gray-300 whitespace-pre-wrap break-words">{hoveredNote.content || '(无内容)'}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ============= Tab 2: 直播获客 =============
function LiveAcquisition() {
  const [selectedAudience, setSelectedAudience] = useState<number[]>([])

  const toggleAudience = (idx: number) => {
    setSelectedAudience(prev =>
      prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx]
    )
  }

  const toggleAllAudience = () => {
    if (selectedAudience.length === liveAudienceData.length) {
      setSelectedAudience([])
    } else {
      setSelectedAudience(liveAudienceData.map((_, i) => i))
    }
  }

  const liveAudienceData = [
    { name: '静静', platform: '小红书', source: '美妆达人小雅直播间', title: '这款精华液真的好用', comment: '求购买链接', time: '3分钟前', link: 'https://xiaohongshu.com/live/1', phone: '138****0011' },
    { name: '数码控', platform: '抖音', source: '数码测评狮直播间', title: '这款手机性价比真高', comment: '多少钱买的？', time: '5分钟前', link: 'https://douyin.com/live/2', phone: '139****0022' },
    { name: '时尚姐', platform: '快手', source: '时尚搭配师直播间', title: '这套搭配太好看了', comment: '在哪买的呀', time: '8分钟前', link: 'https://kuaishou.com/live/3', phone: '' },
    { name: '美食家', platform: '小红书', source: '美食探店王直播间', title: '这家餐厅必须打卡', comment: '人均多少？', time: '12分钟前', link: 'https://xiaohongshu.com/live/4', phone: '137****0033' },
    { name: '科技迷', platform: '抖音', source: '数码测评狮直播间', title: '电脑配置够用了', comment: '售后怎么样', time: '15分钟前', link: 'https://douyin.com/live/5', phone: '' },
    { name: '旅行家', platform: '快手', source: '时尚搭配师直播间', title: '这个景点一定要去', comment: '攻略有吗', time: '20分钟前', link: 'https://kuaishou.com/live/6', phone: '136****0044' },
  ]

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="监控中直播" value="3" icon={Radio} color="#10B981" delay={0} />
        <StatCard label="弹幕采集量" value="8,920" icon={MessageCircle} color="#3B82F6" trend="+234" delay={0.1} />
        <StatCard label="采集观众" value="135" icon={Target} color="#F59E0B" trend="+18" delay={0.2} />
        <StatCard label="已处理" value="89" icon={Send} color="#8B5CF6" trend="+12" delay={0.3} />
      </div>

      {/* Live Room List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white rounded-2xl border border-gray-100 overflow-hidden"
      >
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h3 className="font-semibold text-gray-900">直播监控列表</h3>
            <span className="text-sm text-gray-500">共 {liveListData.length} 个直播间</span>
          </div>
          <button className="px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-sm font-medium hover:shadow-lg hover:shadow-emerald-500/25 transition-all flex items-center gap-2">
            <Plus className="w-4 h-4" />
            添加监控
          </button>
        </div>

        <div className="divide-y divide-gray-100">
          {liveListData.map((live) => (
            <div key={live.id} className="p-5 hover:bg-gray-50 transition-colors">
              {/* Grid layout: info | stats | actions */}
              <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_auto] gap-4 items-start">
                {/* Left: streamer info */}
                <div className="flex items-start gap-3">
                  <div className="relative flex-shrink-0">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-400 via-emerald-500 to-blue-500 flex items-center justify-center shadow-md">
                      <Radio className="w-6 h-6 text-white" />
                    </div>
                    {live.status === '进行中' && (
                      <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-red-500"></span>
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <h4 className="font-semibold text-gray-900">{live.streamer}</h4>
                      <PlatformBadge platform={live.platform} />
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        live.status === '进行中'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {live.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 line-clamp-1" title={live.description}>
                      {live.description}
                    </p>
                  </div>
                </div>

                {/* Middle: stats */}
                <div className="flex items-center gap-6 lg:gap-8 flex-shrink-0">
                  <div className="flex flex-col items-center">
                    <div className="flex items-center gap-1.5 text-gray-900 font-semibold">
                      <Eye className="w-4 h-4 text-gray-400" />
                      {live.audience.toLocaleString()}
                    </div>
                    <span className="text-xs text-gray-400 mt-0.5">观看人数</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className="flex items-center gap-1.5 text-gray-900 font-semibold">
                      <MessageCircle className="w-4 h-4 text-gray-400" />
                      {live.comments.toLocaleString()}
                    </div>
                    <span className="text-xs text-gray-400 mt-0.5">弹幕数</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className="flex items-center gap-1.5 text-blue-600 font-semibold">
                      <Target className="w-4 h-4" />
                      {live.intentionUsers}
                    </div>
                    <span className="text-xs text-gray-400 mt-0.5">高意向</span>
                  </div>
                </div>

                {/* Right: action buttons */}
                <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                  <button className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    采集用户
                  </button>
                  <button className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-1.5">
                    <Copy className="w-3.5 h-3.5" />
                    复制信息
                  </button>
                  <button className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-1.5">
                    <Pause className="w-3.5 h-3.5" />
                    {live.status === '进行中' ? '暂停监控' : '已结束'}
                  </button>
                  <button className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-xs font-medium hover:shadow-md transition-all flex items-center gap-1.5">
                    <PlayCircle className="w-3.5 h-3.5" />
                    查看弹幕
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* High Intent Users from Live */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-white rounded-2xl border border-gray-100 overflow-hidden"
      >
        <div className="p-5 border-b border-gray-100 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <div>
              <h3 className="font-semibold text-gray-900">弹幕观众列表</h3>
              <p className="text-sm text-gray-500 mt-1">实时采集的直播间弹幕用户数据</p>
            </div>
            <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-600">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              实时推送
            </span>
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2">
              <Filter className="w-4 h-4" />
              结果筛选
            </button>
            <button className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2">
              <Download className="w-4 h-4" />
              导出
            </button>
            <button
              disabled={selectedAudience.length === 0}
              className="px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-sm font-medium hover:shadow-md transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
              批量触达 ({selectedAudience.length})
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={selectedAudience.length === liveAudienceData.length}
                    onChange={toggleAllAudience}
                    className="w-4 h-4 rounded border-gray-300 text-emerald-500 focus:ring-emerald-500"
                  />
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">用户信息</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">来源</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">标题</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">评论</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">采集时间</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {liveAudienceData.map((user, idx) => (
                <motion.tr
                  key={idx}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + idx * 0.05 }}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedAudience.includes(idx)}
                      onChange={() => toggleAudience(idx)}
                      className="w-4 h-4 rounded border-gray-300 text-emerald-500 focus:ring-emerald-500"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-white flex items-center justify-center font-medium text-xs">
                        {user.name[0]}
                      </div>
                      <div className="min-w-0">
                        <div className="font-medium text-gray-900 text-sm truncate max-w-[100px]">{user.name}</div>
                        <PlatformBadge platform={user.platform} />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 text-xs text-gray-500 whitespace-nowrap">
                      <Radio className="w-3 h-3" />
                      {user.source}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-sm text-gray-900 max-w-[200px] truncate" title={user.title}>
                      {user.title}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-sm text-gray-600 max-w-[240px] truncate" title={user.comment}>
                      {user.comment}
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="text-sm text-gray-500">{user.time}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <a
                        href={user.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg hover:bg-emerald-50 transition-colors text-gray-400 hover:text-emerald-600"
                        title="跳转直播间"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                      <button
                        className="p-1.5 rounded-lg hover:bg-emerald-50 transition-colors text-gray-400 hover:text-emerald-600"
                        title="发私信"
                      >
                        <MessageSquare className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  )
}

// ============= Tab 3: 数据总览 =============
function DataOverview() {
  const [timeRange, setTimeRange] = useState('7d')
  const [loading, setLoading] = useState(false)
  const [trendData, setTrendData] = useState<AcquisitionTrendItem[]>([])
  const [sourceDistribution, setSourceDistribution] = useState<AcquisitionSourceItem[]>([])
  const [funnelData, setFunnelData] = useState<AcquisitionFunnelItem[]>([])
  const [intentionLevelData, setIntentionLevelData] = useState<IntentionLevelItem[]>([])

  const loadOverview = useCallback(async () => {
    const token = tokenStorage.get()
    if (!token) return
    setLoading(true)
    try {
      const data = await acquisitionOverview.getOverview(token, timeRange)
      setTrendData(data.trend)
      setSourceDistribution(data.source_distribution)
      setFunnelData(data.funnel)
      setIntentionLevelData(data.intention_distribution)
    } catch (error) {
      console.error('[DataOverview] Error loading overview:', error)
    } finally {
      setLoading(false)
    }
  }, [timeRange])

  useEffect(() => {
    loadOverview()
  }, [loadOverview])

  const totalConversionRate = funnelData.length > 0 && funnelData[0].count > 0
    ? ((funnelData[funnelData.length - 1].count / funnelData[0].count) * 100).toFixed(1)
    : '0.0'

  return (
    <div className="space-y-6">
      {/* Top Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="本周新增获客" value={trendData.reduce((sum, item) => sum + item.acquisition_count, 0).toLocaleString()} icon={UserPlus} color="#10B981" delay={0} />
        <StatCard label="累计意向客户" value={intentionLevelData.reduce((sum, item) => sum + item.count, 0).toLocaleString()} icon={Target} color="#3B82F6" delay={0.1} />
        <StatCard label="触达成功率" value={`${totalConversionRate}%`} icon={CheckCircle2} color="#8B5CF6" delay={0.2} />
        <StatCard label="总曝光量" value={trendData.reduce((sum, item) => sum + item.exposure_count, 0).toLocaleString()} icon={Eye} color="#F59E0B" delay={0.3} />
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
                <h3 className="font-semibold text-gray-900">获客趋势</h3>
                <p className="text-xs text-gray-500">
                  {timeRange === '7d' ? '近 7 天' : timeRange === '30d' ? '近 30 天' : '近 90 天'}数据统计
                </p>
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
                  {range === '7d' ? '近 7 天' : range === '30d' ? '近 30 天' : '近 90 天'}
                </button>
              ))}
            </div>
          </div>

          {loading || trendData.length === 0 ? (
            <div className="h-64 flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
              <span className="ml-2 text-sm text-gray-500">加载中...</span>
            </div>
          ) : (
            <>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData}>
                    <defs>
                      <linearGradient id="color 获客" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="color 曝光" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9CA3AF' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9CA3AF' }} />
                    <Tooltip
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                    />
                    <Area type="monotone" dataKey="acquisition_count" name="获客数" stroke="#10B981" strokeWidth={2} fill="url(#color 获客)" />
                    <Area type="monotone" dataKey="exposure_count" name="曝光数" stroke="#3B82F6" strokeWidth={2} fill="url(#color 曝光)" strokeDasharray="5 5" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="flex items-center justify-center gap-6 mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-emerald-500" />
                  <span className="text-sm text-gray-600">获客数</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-blue-500" />
                  <span className="text-sm text-gray-600">曝光数</span>
                </div>
              </div>
            </>
          )}
        </motion.div>

        {/* Source Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-2xl p-6 border border-gray-100"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-purple-500 to-purple-600">
                <BarChart3 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">获客来源分布</h3>
                <p className="text-xs text-gray-500">各渠道贡献占比</p>
              </div>
            </div>
            <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-400 hover:text-gray-600" onClick={() => loadOverview()}>
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>

          {loading || sourceDistribution.length === 0 ? (
            <div className="h-64 flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
              <span className="ml-2 text-sm text-gray-500">加载中...</span>
            </div>
          ) : (
            <div className="flex items-center gap-8">
              <div className="w-40 h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={sourceDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {sourceDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-3">
                {sourceDistribution.map((source) => (
                  <div key={source.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: source.color }} />
                      <span className="text-sm text-gray-600">{source.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${source.percentage}%`, backgroundColor: source.color }}
                        />
                      </div>
                      <span className="text-sm font-medium text-gray-900 w-10 text-right">{source.percentage.toFixed(1)}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Funnel Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-white rounded-2xl p-6 border border-gray-100"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600">
              <Target className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">获客漏斗</h3>
              <p className="text-xs text-gray-500">从曝光到成交的完整转化路径</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="flex items-center gap-1 text-emerald-600 font-medium">
              <TrendingUp className="w-4 h-4" />
              总转化率 {totalConversionRate}%
            </span>
          </div>
        </div>

        {loading || funnelData.length === 0 ? (
          <div className="h-48 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
            <span className="ml-2 text-sm text-gray-500">加载中...</span>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-3">
            {funnelData.map((item, index) => (
              <div key={item.stage} className="flex flex-col items-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.6 + index * 0.1, type: 'spring', stiffness: 100 }}
                  className="rounded-xl flex items-center justify-center text-white font-semibold hover:scale-105 transition-transform cursor-pointer"
                  style={{
                    width: `${200 - index * 35}px`,
                    height: `${65 - index * 8}px`,
                    backgroundColor: item.color,
                    boxShadow: `0 4px 15px ${item.color}40`
                  }}
                >
                  <div className="text-center">
                    <div className="text-lg font-bold">{item.count.toLocaleString()}</div>
                    <div className="text-xs opacity-80">{item.stage}</div>
                  </div>
                </motion.div>
                <div className="mt-2 text-center">
                  <div className="text-sm font-medium text-gray-900">{item.rate.toFixed(1)}%</div>
                  <div className="text-xs text-gray-500">转化率</div>
                </div>
                {index < funnelData.length - 1 && (
                  <div className="my-1 text-gray-400">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                    </svg>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Intention Distribution */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="bg-white rounded-2xl p-6 border border-gray-100"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-amber-500 to-orange-600">
              <Users className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">意向客户分布</h3>
              <p className="text-xs text-gray-500">客户意向等级分类统计</p>
            </div>
          </div>
        </div>

        {loading || intentionLevelData.length === 0 ? (
          <div className="h-48 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
            <span className="ml-2 text-sm text-gray-500">加载中...</span>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {intentionLevelData.map((item, index) => (
              <motion.div
                key={item.level}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 + index * 0.1 }}
                className="p-4 rounded-xl border border-gray-100 hover:border-gray-200 hover:shadow-md transition-all text-center"
              >
                <div
                  className="w-14 h-14 rounded-full mx-auto mb-3 flex items-center justify-center text-white font-bold text-lg"
                  style={{ backgroundColor: item.color }}
                >
                  {item.count}
                </div>
                <div className="text-sm font-medium text-gray-900 mb-1">{item.level}</div>
                <div className="text-xs text-gray-500">{item.percentage.toFixed(1)}%</div>
                <div className="mt-2 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${item.percentage}%`, backgroundColor: item.color }}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  )
}

// ============= Main Component =============
const acquisitionTabs = [
  { id: 'short-video' as AcquisitionTab, label: '短视频获客', icon: Video, description: '采集短视频评论区的潜在客户' },
  // { id: 'live' as AcquisitionTab, label: '直播获客', icon: Radio, description: '监控直播间弹幕，实时采集观众数据' },
  { id: 'overview' as AcquisitionTab, label: '数据总览', icon: BarChart3, description: '查看获客数据统计与分析' },
]

export default function BusinessModule() {
  const [activeTab, setActiveTab] = useState<AcquisitionTab>('short-video')

  return (
    <div className="space-y-6">

      {/* Horizontal Navigation Tabs */}
      <div className="bg-white rounded-2xl border border-gray-100 p-1.5 inline-flex">
        {acquisitionTabs.map((tab) => {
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
                  layoutId="activeTab"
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
        {acquisitionTabs.find(tab => tab.id === activeTab)?.description}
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
          {activeTab === 'short-video' && <ShortVideoAcquisition />}
          {/* {activeTab === 'live' && <LiveAcquisition />} */}
          {activeTab === 'overview' && <DataOverview />}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
