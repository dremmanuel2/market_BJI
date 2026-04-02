'use client'

import { motion } from 'framer-motion'
import { useState } from 'react'
import {
  Plus,
  Clock,
  Video,
  Play,
  Pause,
  Trash2,
  Edit,
  Copy,
  CheckCircle,
  XCircle,
  RefreshCw,
  Zap,
  Disc,
  Tv,
  BookOpen,
  Film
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
  { id: 1, title: '早安问候视频', videoTitle: '每日早安问候第一期', platforms: ['douyin', 'kuaishou'], scheduledTime: '2024-03-31 08:00', frequency: 'daily', status: 'pending', nextRun: '2024-03-31 08:00', executionCount: 28, successCount: 27 },
  { id: 2, title: '周末促销发布', videoTitle: '周末限时优惠', platforms: ['douyin', 'weixinsp'], scheduledTime: '2024-03-29 18:00', frequency: 'weekly', status: 'completed', lastRun: '2024-03-29 18:00', executionCount: 12, successCount: 12 },
  { id: 3, title: '新品发布预热', videoTitle: '新品预告片', platforms: ['xiaohongshu'], scheduledTime: '2024-04-05 10:00', frequency: 'once', status: 'pending', nextRun: '2024-04-05 10:00', executionCount: 0, successCount: 0 },
  { id: 4, title: '晚安故事', videoTitle: '每日晚安故事', platforms: ['douyin'], scheduledTime: '2024-03-30 22:00', frequency: 'daily', status: 'failed', lastRun: '2024-03-30 22:00', executionCount: 30, successCount: 28 },
  { id: 5, title: '月度总结发布', videoTitle: '3月月度总结', platforms: ['douyin', 'kuaishou', 'xiaohongshu'], scheduledTime: '2024-03-31 20:00', frequency: 'monthly', status: 'running', nextRun: '2024-03-31 20:00', executionCount: 3, successCount: 3 }
]

const platforms = [
  { id: 'douyin', icon: Disc },
  { id: 'kuaishou', icon: Tv },
  { id: 'xiaohongshu', icon: BookOpen },
  { id: 'weixinsp', icon: Film }
]

const frequencyLabels: Record<TaskFrequency, string> = {
  once: '单次',
  daily: '每天',
  weekly: '每周',
  monthly: '每月'
}

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
}

export default function ScheduledTasks() {
  const [tasks, setTasks] = useState(mockTasks)
  const [filterStatus, setFilterStatus] = useState<TaskStatus | 'all'>('all')

  const filteredTasks = tasks.filter(task =>
    filterStatus === 'all' || task.status === filterStatus
  )

  const getStatusIcon = (status: TaskStatus) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4 text-yellow-500" />
      case 'running': return <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />
      case 'completed': return <CheckCircle className="w-4 h-4 text-green-500" />
      case 'failed': return <XCircle className="w-4 h-4 text-red-500" />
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
        return { ...task, status: task.status === 'running' ? 'pending' : 'running' }
      }
      return task
    }))
  }

  return (
    <motion.div variants={item} initial="hidden" animate="show" className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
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
          <div className="text-2xl font-bold">{tasks.filter(t => t.status === 'completed' || t.successCount > 0).length}</div>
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
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2">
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
      </div>

      {/* Task List */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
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
                        const Icon = platform?.icon
                        return Icon ? <Icon key={pid} className="w-4 h-4" /> : null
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
                        <button onClick={() => toggleTaskStatus(task.id)} className={`p-2 rounded-lg transition-colors ${task.status === 'running' ? 'hover:bg-yellow-50 text-yellow-500' : 'hover:bg-green-50 text-green-500'}`}>
                          {task.status === 'running' ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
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
          </div>
        )}
      </div>
    </motion.div>
  )
}
