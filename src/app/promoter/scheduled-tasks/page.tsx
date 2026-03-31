'use client'

import { motion } from 'framer-motion'
import { useState } from 'react'
import {
  Plus,
  Clock,
  Calendar,
  Video,
  Play,
  Pause,
  Trash2,
  Edit,
  Copy,
  MoreHorizontal,
  CheckCircle,
  XCircle,
  AlertCircle,
  ChevronDown,
  Zap,
  RefreshCw
} from 'lucide-react'

type TaskStatus = 'pending' | 'running' | 'completed' | 'failed'
type TaskFrequency = 'once' | 'daily' | 'weekly' | 'monthly'

interface ScheduledTask {
  id: number
  title: string
  videoTitle: string
  platforms: string[]
  scheduledTime: string
  frequency: TaskFrequency
  status: TaskStatus
  lastRun?: string
  nextRun?: string
  executionCount: number
  successCount: number
}

const mockTasks: ScheduledTask[] = [
  {
    id: 1,
    title: '早安问候视频',
    videoTitle: '每日早安问候第一期',
    platforms: ['douyin', 'kuaishou'],
    scheduledTime: '2024-03-31 08:00',
    frequency: 'daily',
    status: 'pending',
    nextRun: '2024-03-31 08:00',
    executionCount: 28,
    successCount: 27
  },
  {
    id: 2,
    title: '周末促销发布',
    videoTitle: '周末限时优惠',
    platforms: ['douyin', 'weixinsp'],
    scheduledTime: '2024-03-29 18:00',
    frequency: 'weekly',
    status: 'completed',
    lastRun: '2024-03-29 18:00',
    executionCount: 12,
    successCount: 12
  },
  {
    id: 3,
    title: '新品发布预热',
    videoTitle: '新品预告片',
    platforms: ['xiaohongshu'],
    scheduledTime: '2024-04-05 10:00',
    frequency: 'once',
    status: 'pending',
    nextRun: '2024-04-05 10:00',
    executionCount: 0,
    successCount: 0
  },
  {
    id: 4,
    title: '晚安故事',
    videoTitle: '每日晚安故事',
    platforms: ['douyin'],
    scheduledTime: '2024-03-30 22:00',
    frequency: 'daily',
    status: 'failed',
    lastRun: '2024-03-30 22:00',
    executionCount: 30,
    successCount: 28
  },
  {
    id: 5,
    title: '月度总结发布',
    videoTitle: '3月月度总结',
    platforms: ['douyin', 'kuaishou', 'xiaohongshu'],
    scheduledTime: '2024-03-31 20:00',
    frequency: 'monthly',
    status: 'running',
    nextRun: '2024-03-31 20:00',
    executionCount: 3,
    successCount: 3
  }
]

const platforms = [
  { id: 'douyin', icon: '🎵' },
  { id: 'kuaishou', icon: '📺' },
  { id: 'xiaohongshu', icon: '📕' },
  { id: 'weixinsp', icon: '🎞️' }
]

const frequencyLabels: Record<TaskFrequency, string> = {
  once: '单次',
  daily: '每天',
  weekly: '每周',
  monthly: '每月'
}

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 }
  }
}

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
}

export default function ScheduledTasksPage() {
  const [tasks, setTasks] = useState(mockTasks)
  const [filterStatus, setFilterStatus] = useState<TaskStatus | 'all'>('all')
  const [showCreateModal, setShowCreateModal] = useState(false)

  const filteredTasks = tasks.filter(task =>
    filterStatus === 'all' || task.status === filterStatus
  )

  const getStatusIcon = (status: TaskStatus) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-500" />
      case 'running':
        return <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-500" />
    }
  }

  const getStatusLabel = (status: TaskStatus) => {
    switch (status) {
      case 'pending': return '待执行'
      case 'running': return '执行中'
      case 'completed': return '已完成'
      case 'failed': return '失败'
    }
  }

  const toggleTaskStatus = (id: number) => {
    setTasks(prev => prev.map(task => {
      if (task.id === id) {
        return {
          ...task,
          status: task.status === 'running' ? 'pending' : 'running'
        }
      }
      return task
    }))
  }

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="p-8 max-w-[1400px] mx-auto"
    >
      {/* Header */}
      <motion.div variants={item} className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">定时任务</h1>
          <p className="text-gray-500 mt-1">自动化发布任务管理</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 bg-[#3B82F6] text-white rounded-xl font-medium hover:bg-[#2563EB] transition-colors"
        >
          <Plus className="w-5 h-5" />
          创建任务
        </button>
      </motion.div>

      {/* Stats Cards */}
      <motion.div variants={item} className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <Zap className="w-5 h-5 text-blue-500" />
            </div>
            <span className="text-sm text-gray-500">总任务数</span>
          </div>
          <div className="text-2xl font-bold">{tasks.length}</div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-yellow-50 flex items-center justify-center">
              <Clock className="w-5 h-5 text-yellow-500" />
            </div>
            <span className="text-sm text-gray-500">待执行</span>
          </div>
          <div className="text-2xl font-bold">{tasks.filter(t => t.status === 'pending').length}</div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-500" />
            </div>
            <span className="text-sm text-gray-500">执行成功</span>
          </div>
          <div className="text-2xl font-bold">
            {tasks.filter(t => t.status === 'completed' || t.successCount > 0).length}
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
              <XCircle className="w-5 h-5 text-red-500" />
            </div>
            <span className="text-sm text-gray-500">执行失败</span>
          </div>
          <div className="text-2xl font-bold">{tasks.filter(t => t.status === 'failed').length}</div>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div variants={item} className="flex items-center gap-2 mb-6">
        {(['all', 'pending', 'running', 'completed', 'failed'] as const).map((status) => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filterStatus === status
                ? 'bg-[#3B82F6] text-white'
                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {status === 'all' ? '全部' : getStatusLabel(status)}
          </button>
        ))}
      </motion.div>

      {/* Task List */}
      <motion.div variants={item} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-500">任务信息</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-500">发布平台</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-500">执行时间</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-500">执行频率</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-500">状态</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-500">执行统计</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-500">操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredTasks.map((task) => (
                <tr key={task.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-10 bg-gradient-to-br from-gray-100 to-gray-50 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Video className="w-5 h-5 text-gray-400" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">{task.title}</p>
                        <p className="text-xs text-gray-500 truncate max-w-[200px]">{task.videoTitle}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-1">
                      {task.platforms.map((pid) => {
                        const platform = platforms.find(p => p.id === pid)
                        return (
                          <span key={pid} className="text-lg" title={pid}>
                            {platform?.icon}
                          </span>
                        )
                      })}
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="text-sm">
                      <p className="font-medium">{task.scheduledTime.split(' ')[1]}</p>
                      <p className="text-xs text-gray-500">{task.scheduledTime.split(' ')[0]}</p>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span className="text-sm text-gray-600">{frequencyLabels[task.frequency]}</span>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full ${
                      task.status === 'pending' ? 'bg-yellow-50 text-yellow-600' :
                      task.status === 'running' ? 'bg-blue-50 text-blue-600' :
                      task.status === 'completed' ? 'bg-green-50 text-green-600' :
                      'bg-red-50 text-red-500'
                    }`}>
                      {getStatusIcon(task.status)}
                      {getStatusLabel(task.status)}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <div className="text-sm">
                      <p className="text-gray-600">
                        <span className="font-medium text-green-600">{task.successCount}</span>
                        <span className="text-gray-400"> / </span>
                        <span>{task.executionCount}</span>
                      </p>
                      <p className="text-xs text-gray-400">成功 / 总计</p>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-1">
                      {task.status === 'pending' || task.status === 'running' ? (
                        <button
                          onClick={() => toggleTaskStatus(task.id)}
                          className={`p-2 rounded-lg transition-colors ${
                            task.status === 'running'
                              ? 'hover:bg-yellow-50 text-yellow-500'
                              : 'hover:bg-green-50 text-green-500'
                          }`}
                          title={task.status === 'running' ? '暂停' : '启动'}
                        >
                          {task.status === 'running' ? (
                            <Pause className="w-4 h-4" />
                          ) : (
                            <Play className="w-4 h-4" />
                          )}
                        </button>
                      ) : null}
                      <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors group">
                        <Edit className="w-4 h-4 text-gray-400 group-hover:text-gray-600" />
                      </button>
                      <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors group">
                        <Copy className="w-4 h-4 text-gray-400 group-hover:text-gray-600" />
                      </button>
                      <button className="p-2 rounded-lg hover:bg-red-50 transition-colors group">
                        <Trash2 className="w-4 h-4 text-gray-400 group-hover:text-red-500" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredTasks.length === 0 && (
          <div className="py-12 text-center">
            <Clock className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">暂无任务</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="mt-4 text-sm text-[#3B82F6] hover:underline"
            >
              创建第一个定时任务
            </button>
          </div>
        )}
      </motion.div>

      {/* Create Task Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setShowCreateModal(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 m-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">创建定时任务</h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <XCircle className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">任务名称</label>
                <input
                  type="text"
                  placeholder="例如：每日早安问候"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 focus:border-[#3B82F6]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">选择视频</label>
                <select className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 focus:border-[#3B82F6]">
                  <option>选择要发布的视频</option>
                  <option>新品上市宣传片</option>
                  <option>产品使用教程第一期</option>
                  <option>618促销活动视频</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">发布平台</label>
                <div className="flex flex-wrap gap-2">
                  {platforms.map((platform) => (
                    <button
                      key={platform.id}
                      className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium hover:border-[#3B82F6] hover:text-[#3B82F6] transition-colors"
                    >
                      {platform.icon} {platform.id === 'douyin' ? '抖音' : platform.id === 'kuaishou' ? '快手' : platform.id === 'xiaohongshu' ? '小红书' : '视频号'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">执行频率</label>
                  <select className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 focus:border-[#3B82F6]">
                    <option value="once">单次</option>
                    <option value="daily">每天</option>
                    <option value="weekly">每周</option>
                    <option value="monthly">每月</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">执行时间</label>
                  <input
                    type="time"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 focus:border-[#3B82F6]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">开始日期</label>
                <input
                  type="date"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 focus:border-[#3B82F6]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                onClick={() => setShowCreateModal(false)}
                className="px-5 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
              >
                取消
              </button>
              <button className="px-5 py-2.5 rounded-xl bg-[#3B82F6] text-white text-sm font-medium hover:bg-[#2563EB] transition-colors flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                创建任务
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  )
}
