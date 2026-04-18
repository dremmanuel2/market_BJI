'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  Plus,
  Play,
  Pause,
  Trash2,
  RefreshCw,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
  Users,
  MessageSquare,
  FileText,
  ChevronDown,
  Eye,
  ThumbsUp,
  MessageCircle,
  Star,
  Share2
} from 'lucide-react'
import { xhsCollection, collection, tokenStorage, CollectionTask, CollectionTaskStatus } from '@/lib/api'
import Sidebar from '@/components/content-planner/Sidebar'

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }
}

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } }
}

// 状态配置
const STATUS_CONFIG = {
  PENDING: { icon: Clock, color: 'text-yellow-500', bg: 'bg-yellow-50', label: '等待中' },
  RUNNING: { icon: Loader2, color: 'text-blue-500', bg: 'bg-blue-50', label: '采集中' },
  COMPLETED: { icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-50', label: '已完成' },
  FAILED: { icon: XCircle, color: 'text-red-500', bg: 'bg-red-50', label: '失败' },
  STOPPED: { icon: AlertCircle, color: 'text-gray-500', bg: 'bg-gray-50', label: '已停止' },
}

// 排序选项
const SORT_OPTIONS = [
  { value: 'general', label: '综合排序' },
  { value: 'popularity_descending', label: '热度降序' },
  { value: 'time_descending', label: '时间降序' },
  { value: 'comment_descending', label: '评论数降序' },
  { value: 'collect_descending', label: '收藏数降序' },
]

// 笔记类型选项
const NOTE_TYPE_OPTIONS = [
  { value: '_0', label: '全部' },
  { value: '_1', label: '视频' },
  { value: '_2', label: '图文' },
]

// 时间筛选选项
const TIME_OPTIONS = [
  { value: '', label: '不限' },
  { value: 'Within one day', label: '一天内' },
  { value: 'Within a week', label: '一周内' },
  { value: 'Within half a year', label: '半年内' },
]

export default function XHSCollectionPage() {
  const [token, setToken] = useState<string | null>(null)
  const [tasks, setTasks] = useState<CollectionTask[]>([])
  const [loading, setLoading] = useState(true)
  const [pollingTasks, setPollingTasks] = useState<Set<string>>(new Set())
  const [platform, setPlatform] = useState<'xhs' | 'ks'>('xhs')

  // 新建任务表单
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [keyword, setKeyword] = useState('')
  const [sort, setSort] = useState('general')
  const [noteType, setNoteType] = useState('_0')
  const [noteTime, setNoteTime] = useState('')
  const [creating, setCreating] = useState(false)

  // 查看数据
  const [selectedTask, setSelectedTask] = useState<CollectionTask | null>(null)
  const [taskData, setTaskData] = useState<any>(null)
  const [loadingData, setLoadingData] = useState(false)

  // 初始化 token
  useEffect(() => {
    const t = tokenStorage.get()
    setToken(t)
  }, [])

  // 加载任务列表
  const loadTasks = useCallback(async () => {
    if (!token) return
    try {
      const data = await collection.listTasks(token, 1, 10, platform)
      setTasks(data)
    } catch (error) {
      console.error('加载任务失败:', error)
    } finally {
      setLoading(false)
    }
  }, [token, platform])

  useEffect(() => {
    if (token) {
      loadTasks()
    }
  }, [token, loadTasks])

  // 轮询运行中的任务
  useEffect(() => {
    if (!token) return

    const runningTasks = tasks.filter(t => t.status === 'RUNNING' || t.status === 'PENDING')
    if (runningTasks.length === 0) return

    const pollStatus = async () => {
      for (const task of runningTasks) {
        try {
          const status = await collection.getTaskStatus(token, task.id, platform)
          setTasks(prev => prev.map(t =>
            t.id === task.id
              ? { ...t, ...status }
              : t
          ))

          // 如果任务结束，停止轮询
          if (status.status !== 'RUNNING' && status.status !== 'PENDING') {
            setPollingTasks(prev => {
              const next = new Set(prev)
              next.delete(task.id)
              return next
            })
          }
        } catch (error) {
          console.error('轮询状态失败:', error)
        }
      }
    }

    pollStatus()
    const interval = setInterval(pollStatus, 10000)

    return () => clearInterval(interval)
  }, [token, tasks])

  // 创建采集任务
  const handleCreateTask = async () => {
    if (!token || !keyword.trim()) return

    setCreating(true)
    try {
      const task = await collection.createTask(token, {
        keyword: keyword.trim(),
        sort,
        note_type: noteType,
        note_time: noteTime || undefined,
        platform,
      })
      setTasks(prev => [task, ...prev])
      setShowCreateForm(false)
      setKeyword('')
      setPollingTasks(prev => new Set(prev).add(task.id))
    } catch (error) {
      console.error('创建任务失败:', error)
      alert('创建任务失败')
    } finally {
      setCreating(false)
    }
  }

  // 停止任务
  const handleStopTask = async (taskId: string) => {
    if (!token) return
    try {
      await collection.stopTask(token, taskId, platform)
      await loadTasks()
    } catch (error) {
      console.error('停止任务失败:', error)
    }
  }

  // 删除任务
  const handleDeleteTask = async (taskId: string) => {
    if (!token) return
    if (!confirm('确定要删除该任务及其所有采集数据吗？')) return

    try {
      await collection.deleteTask(token, taskId, platform)
      setTasks(prev => prev.filter(t => t.id !== taskId))
      if (selectedTask?.id === taskId) {
        setSelectedTask(null)
        setTaskData(null)
      }
    } catch (error) {
      console.error('删除任务失败:', error)
    }
  }

  // 查看任务数据
  const handleViewData = async (task: CollectionTask) => {
    if (!token) return

    setSelectedTask(task)
    setLoadingData(true)
    try {
      const data = await collection.getData(token, task.id, platform)
      setTaskData(data)
    } catch (error) {
      console.error('加载数据失败:', error)
    } finally {
      setLoadingData(false)
    }
  }

  return (
    <div className="flex min-h-[100dvh] bg-[#fafaf9]">
      <Sidebar />

      <main className="flex-1 overflow-auto">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="sticky top-0 z-40 bg-[#fafaf9]/95 backdrop-blur-lg border-b border-gray-100"
        >
          <div className="px-8 py-4 flex items-center justify-between gap-6">
            <div className="flex-1">
              <h1 className="text-xl font-bold tracking-tight">小红书数据采集</h1>
              <p className="text-xs text-gray-500 mt-0.5">关键词搜索帖子，采集笔记、评论和用户信息</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => loadTasks()}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-100 text-gray-700 text-xs font-medium hover:bg-gray-200 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                刷新
              </button>
              <button
                onClick={() => setShowCreateForm(true)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FF6B00] text-white text-xs font-medium hover:bg-[#E56100] transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                新建任务
              </button>
            </div>
          </div>
        </motion.header>

        <div className="p-6">
          {/* 任务列表 */}
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="space-y-4"
          >
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 text-[#FF6B00] animate-spin" />
              </div>
            ) : tasks.length === 0 ? (
              <motion.div variants={fadeInUp} className="bento-card p-12 text-center">
                <FileText className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500">暂无采集任务</p>
                <p className="text-xs text-gray-400 mt-1">点击右上角「新建任务」开始采集</p>
              </motion.div>
            ) : (
              tasks.map((task) => {
                const statusConfig = STATUS_CONFIG[task.status as keyof typeof STATUS_CONFIG]
                const StatusIcon = statusConfig.icon

                return (
                  <motion.div
                    key={task.id}
                    variants={fadeInUp}
                    className="bento-card p-5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-base truncate">{task.keyword}</h3>
                          <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${statusConfig.bg} ${statusConfig.color}`}>
                            {task.status === 'RUNNING' ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <StatusIcon className="w-3 h-3" />
                            )}
                            {statusConfig.label}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                          <span>排序: {SORT_OPTIONS.find(s => s.value === task.sort)?.label || task.sort}</span>
                          <span>类型: {NOTE_TYPE_OPTIONS.find(n => n.value === task.note_type)?.label || task.note_type}</span>
                          {task.note_time && <span>时间: {task.note_time}</span>}
                          <span>创建: {new Date(task.created_at).toLocaleString()}</span>
                        </div>

                        {/* 进度条 */}
                        {(task.status === 'RUNNING' || task.status === 'PENDING') && (
                          <div className="mt-3">
                            <div className="flex items-center justify-between text-xs mb-1">
                              <span className="text-gray-500">采集进度</span>
                              <span className="font-medium text-[#FF6B00]">{task.progress}%</span>
                            </div>
                            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                              <motion.div
                                className="h-full bg-gradient-to-r from-[#FF6B00] to-[#FF8C00]"
                                initial={{ width: 0 }}
                                animate={{ width: `${task.progress}%` }}
                                transition={{ duration: 0.5 }}
                              />
                            </div>
                            <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                              <span className="flex items-center gap-1">
                                <FileText className="w-3 h-3" />
                                {task.collected_notes}/{task.total_notes || '?'} 笔记
                              </span>
                              <span className="flex items-center gap-1">
                                <MessageSquare className="w-3 h-3" />
                                {task.collected_comments} 评论
                              </span>
                            </div>
                          </div>
                        )}

                        {/* 完成统计 */}
                        {(task.status === 'COMPLETED' || task.status === 'STOPPED') && (
                          <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                            <span className="flex items-center gap-1">
                              <FileText className="w-3 h-3" />
                              {task.collected_notes} 笔记
                            </span>
                            <span className="flex items-center gap-1">
                              <MessageSquare className="w-3 h-3" />
                              {task.collected_comments} 评论
                            </span>
                          </div>
                        )}

                        {/* 错误信息 */}
                        {task.status === 'FAILED' && task.error_msg && (
                          <p className="mt-2 text-xs text-red-500">错误: {task.error_msg}</p>
                        )}
                      </div>

                      {/* 操作按钮 */}
                      <div className="flex items-center gap-2">
                        {(task.status === 'RUNNING' || task.status === 'PENDING') && (
                          <button
                            onClick={() => handleStopTask(task.id)}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            title="停止"
                          >
                            <Pause className="w-4 h-4 text-gray-500" />
                          </button>
                        )}

                        {(task.status === 'COMPLETED') && (
                          <button
                            onClick={() => handleViewData(task)}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#FFF7ED] text-[#FF6B00] rounded-lg text-xs font-medium hover:bg-[#FFE4CC] transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            查看数据
                          </button>
                        )}

                        <button
                          onClick={() => handleDeleteTask(task.id)}
                          className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                          title="删除"
                        >
                          <Trash2 className="w-4 h-4 text-red-400" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )
              })
            )}
          </motion.div>
        </div>
      </main>

      {/* 新建任务弹窗 */}
      <AnimatePresence>
        {showCreateForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
            onClick={() => setShowCreateForm(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-md mx-4 p-6"
              onClick={e => e.stopPropagation()}
            >
              <h2 className="text-lg font-bold mb-4">新建采集任务</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    关键词 <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={keyword}
                      onChange={e => setKeyword(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && e.preventDefault()}
                      placeholder="输入搜索关键词"
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/20 focus:border-[#FF6B00]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">排序方式</label>
                  <div className="relative">
                    <select
                      value={sort}
                      onChange={e => setSort(e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/20 focus:border-[#FF6B00] appearance-none bg-white"
                    >
                      {SORT_OPTIONS.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">笔记类型</label>
                  <div className="relative">
                    <select
                      value={noteType}
                      onChange={e => setNoteType(e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/20 focus:border-[#FF6B00] appearance-none bg-white"
                    >
                      {NOTE_TYPE_OPTIONS.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">时间筛选</label>
                  <div className="relative">
                    <select
                      value={noteTime}
                      onChange={e => setNoteTime(e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/20 focus:border-[#FF6B00] appearance-none bg-white"
                    >
                      {TIME_OPTIONS.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 mt-6">
                <button
                  onClick={() => setShowCreateForm(false)}
                  className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={handleCreateTask}
                  disabled={!keyword.trim() || creating}
                  className="flex items-center gap-2 px-4 py-2 bg-[#FF6B00] text-white text-sm font-medium rounded-lg hover:bg-[#E56100] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {creating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      创建中...
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      开始采集
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 数据查看弹窗 */}
      <AnimatePresence>
        {selectedTask && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
            onClick={() => { setSelectedTask(null); setTaskData(null); }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-4xl mx-4 max-h-[80vh] overflow-hidden flex flex-col"
              onClick={e => e.stopPropagation()}
            >
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold">采集数据 - {selectedTask.keyword}</h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    共 {taskData?.summary?.total_notes || 0} 笔记 / {taskData?.summary?.total_comments || 0} 评论 / {taskData?.summary?.total_users || 0} 用户
                  </p>
                </div>
                <button
                  onClick={() => { setSelectedTask(null); setTaskData(null); }}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <XCircle className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              <div className="flex-1 overflow-auto p-6">
                {loadingData ? (
                  <div className="flex items-center justify-center h-64">
                    <Loader2 className="w-8 h-8 text-[#FF6B00] animate-spin" />
                  </div>
                ) : taskData ? (
                  <div className="space-y-6">
                    {/* 笔记列表 */}
                    <div>
                      <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
                        <FileText className="w-4 h-4 text-[#FF6B00]" />
                        笔记列表 ({taskData.notes?.length || 0})
                      </h3>
                      <div className="space-y-2 max-h-64 overflow-auto">
                        {taskData.notes?.map((note: any) => (
                          <div key={note.id} className="p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-sm truncate">{note.title || note.description || '无标题'}</p>
                                <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                                  <span className="flex items-center gap-1">
                                    <ThumbsUp className="w-3 h-3" />
                                    {note.liked_count}
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Star className="w-3 h-3" />
                                    {note.collected_count}
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <MessageCircle className="w-3 h-3" />
                                    {note.comments_count}
                                  </span>
                                </div>
                              </div>
                              {note.user_nickname && (
                                <div className="text-xs text-gray-400">
                                  @{note.user_nickname}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                        {(!taskData.notes || taskData.notes.length === 0) && (
                          <p className="text-sm text-gray-400 text-center py-4">暂无数据</p>
                        )}
                      </div>
                    </div>

                    {/* 评论列表 */}
                    <div>
                      <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
                        <MessageSquare className="w-4 h-4 text-[#FF6B00]" />
                        评论列表 ({taskData.comments?.length || 0})
                      </h3>
                      <div className="space-y-2 max-h-64 overflow-auto">
                        {taskData.comments?.slice(0, 100).map((comment: any) => (
                          <div key={comment.id} className="p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-start gap-2">
                              <span className="text-xs font-medium text-[#FF6B00]">
                                {comment.user_nickname || '匿名'}
                              </span>
                              {comment.parent_comment_id && (
                                <span className="text-xs text-gray-400">回复</span>
                              )}
                              {comment.target_user_nickname && (
                                <span className="text-xs text-[#FF6B00]">@{comment.target_user_nickname}</span>
                              )}
                            </div>
                            <p className="text-sm mt-1 line-clamp-2">{comment.content || '[图片评论]'}</p>
                            <div className="flex items-center gap-2 mt-1 text-xs text-gray-400">
                              <ThumbsUp className="w-3 h-3" />
                              {comment.like_count}
                              {comment.sub_comment_count > 0 && (
                                <span>· {comment.sub_comment_count} 回复</span>
                              )}
                            </div>
                          </div>
                        ))}
                        {taskData.comments?.length > 100 && (
                          <p className="text-xs text-gray-400 text-center py-2">
                            还有 {taskData.comments.length - 100} 条评论未显示
                          </p>
                        )}
                        {(!taskData.comments || taskData.comments.length === 0) && (
                          <p className="text-sm text-gray-400 text-center py-4">暂无数据</p>
                        )}
                      </div>
                    </div>

                    {/* 用户列表 */}
                    <div>
                      <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
                        <Users className="w-4 h-4 text-[#FF6B00]" />
                        用户列表 ({taskData.users?.length || 0})
                      </h3>
                      <div className="grid grid-cols-2 gap-2 max-h-64 overflow-auto">
                        {taskData.users?.map((user: any) => (
                          <div key={user.userid} className="p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#FF6B00] to-[#FF8C00] flex items-center justify-center text-white text-xs font-medium">
                                {user.nickname?.charAt(0) || '?'}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">{user.nickname || '未知用户'}</p>
                                <p className="text-xs text-gray-400">@{user.red_id || 'unknown'}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                              <span>{user.fans?.toLocaleString() || 0} 粉丝</span>
                              <span>{user.ndiscovery || 0} 笔记</span>
                            </div>
                          </div>
                        ))}
                        {(!taskData.users || taskData.users.length === 0) && (
                          <p className="col-span-2 text-sm text-gray-400 text-center py-4">暂无数据</p>
                        )}
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}