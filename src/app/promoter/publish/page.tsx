'use client'

import { motion } from 'framer-motion'
import { useState } from 'react'
import {
  Send,
  Upload,
  Play,
  Clock,
  MapPin,
  X,
  Check,
  Image,
  Video,
  FileText,
  ChevronDown,
  Filter,
  MoreHorizontal,
  Trash2,
  Edit,
  Copy,
  RefreshCw
} from 'lucide-react'

const mockVideos = [
  { id: 1, title: '新品上市宣传片', thumbnail: null, duration: '00:45', status: 'ready' },
  { id: 2, title: '产品使用教程第一期', thumbnail: null, duration: '02:15', status: 'ready' },
  { id: 3, title: '618促销活动视频', thumbnail: null, duration: '00:30', status: 'ready' },
  { id: 4, title: '品牌故事短片', thumbnail: null, duration: '01:20', status: 'ready' }
]

const platforms = [
  { id: 'douyin', name: '抖音', icon: '🎵', selected: true },
  { id: 'kuaishou', name: '快手', icon: '📺', selected: true },
  { id: 'xiaohongshu', name: '小红书', icon: '📕', selected: false },
  { id: 'weixinsp', name: '视频号', icon: '🎞️', selected: true }
]

const publishHistory = [
  {
    id: 1,
    title: '新品上市宣传片',
    platforms: ['douyin', 'kuaishou'],
    time: '2024-03-30 14:30',
    status: 'success',
    stats: { views: '12.5w', likes: '8,234', comments: '456' }
  },
  {
    id: 2,
    title: '产品使用教程第一期',
    platforms: ['douyin', 'weixinsp'],
    time: '2024-03-30 10:15',
    status: 'success',
    stats: { views: '8.3w', likes: '5,123', comments: '234' }
  },
  {
    id: 3,
    title: '周末促销活动',
    platforms: ['kuaishou'],
    time: '2024-03-29 16:00',
    status: 'scheduled',
    stats: null
  },
  {
    id: 4,
    title: '品牌故事短片',
    platforms: ['xiaohongshu'],
    time: '2024-03-29 09:00',
    status: 'failed',
    stats: null
  }
]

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

export default function PublishPage() {
  const [selectedVideos, setSelectedVideos] = useState<number[]>([])
  const [platformStates, setPlatformStates] = useState(platforms)
  const [scheduleMode, setScheduleMode] = useState(false)
  const [scheduledTime, setScheduledTime] = useState('')
  const [poiEnabled, setPoiEnabled] = useState(false)
  const [showPublishModal, setShowPublishModal] = useState(false)

  const toggleVideoSelection = (id: number) => {
    setSelectedVideos(prev =>
      prev.includes(id) ? prev.filter(v => v !== id) : [...prev, id]
    )
  }

  const togglePlatform = (id: string) => {
    setPlatformStates(prev =>
      prev.map(p => p.id === id ? { ...p, selected: !p.selected } : p)
    )
  }

  const getPlatformIcon = (id: string) => {
    const platform = platforms.find(p => p.id === id)
    return platform?.icon || ''
  }

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="p-8 max-w-[1400px] mx-auto"
    >
      {/* Header */}
      <motion.div variants={item} className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">智能发布</h1>
        <p className="text-gray-500 mt-1">一键发布视频到多个平台</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Video Selection */}
        <motion.div variants={item} className="lg:col-span-2 space-y-6">
          {/* Video Library */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold">选择视频</h2>
              <button className="flex items-center gap-2 text-sm text-[#3B82F6] hover:underline">
                <Upload className="w-4 h-4" />
                上传新视频
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {mockVideos.map((video) => (
                <div
                  key={video.id}
                  onClick={() => toggleVideoSelection(video.id)}
                  className={`relative rounded-xl border-2 cursor-pointer transition-all overflow-hidden group ${
                    selectedVideos.includes(video.id)
                      ? 'border-[#3B82F6] ring-4 ring-[#3B82F6]/10'
                      : 'border-gray-100 hover:border-gray-200'
                  }`}
                >
                  <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-50 flex items-center justify-center">
                    <Video className="w-12 h-12 text-gray-300" />
                  </div>
                  <div className="p-3">
                    <p className="text-sm font-medium truncate">{video.title}</p>
                    <p className="text-xs text-gray-400 mt-1">{video.duration}</p>
                  </div>
                  {selectedVideos.includes(video.id) && (
                    <div className="absolute top-2 right-2 w-6 h-6 bg-[#3B82F6] rounded-full flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors" />
                </div>
              ))}
            </div>

            {selectedVideos.length > 0 && (
              <div className="mt-4 p-3 bg-[#EFF6FF] rounded-xl flex items-center justify-between">
                <span className="text-sm text-[#3B82F6]">已选择 {selectedVideos.length} 个视频</span>
                <button
                  onClick={() => setSelectedVideos([])}
                  className="text-sm text-gray-500 hover:text-gray-700"
                >
                  清除选择
                </button>
              </div>
            )}
          </div>

          {/* Publish History */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold">发布记录</h2>
              <button className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700">
                <Filter className="w-4 h-4" />
                筛选
              </button>
            </div>

            <div className="space-y-4">
              {publishHistory.map((item) => (
                <div key={item.id} className="flex items-center gap-4 p-4 rounded-xl border border-gray-50 hover:bg-gray-50 transition-colors">
                  <div className="w-16 h-12 bg-gradient-to-br from-gray-100 to-gray-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Video className="w-6 h-6 text-gray-300" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{item.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex items-center gap-1">
                        {item.platforms.map((pid) => (
                          <span key={pid} className="text-sm">{getPlatformIcon(pid)}</span>
                        ))}
                      </div>
                      <span className="text-xs text-gray-400">·</span>
                      <span className="text-xs text-gray-500">{item.time}</span>
                    </div>
                  </div>
                  {item.stats && (
                    <div className="hidden md:flex items-center gap-4 text-xs text-gray-500">
                      <span>播放 {item.stats.views}</span>
                      <span>点赞 {item.stats.likes}</span>
                      <span>评论 {item.stats.comments}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2.5 py-1 rounded-full ${
                      item.status === 'success'
                        ? 'bg-green-50 text-green-600'
                        : item.status === 'scheduled'
                          ? 'bg-yellow-50 text-yellow-600'
                          : 'bg-red-50 text-red-500'
                    }`}>
                      {item.status === 'success' ? '已发布' : item.status === 'scheduled' ? '待发布' : '失败'}
                    </span>
                    <button className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
                      <MoreHorizontal className="w-4 h-4 text-gray-400" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Right Column - Publish Settings */}
        <motion.div variants={item} className="space-y-6">
          {/* Platform Selection */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h2 className="text-lg font-semibold mb-4">发布平台</h2>
            <div className="space-y-3">
              {platformStates.map((platform) => (
                <div
                  key={platform.id}
                  onClick={() => togglePlatform(platform.id)}
                  className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${
                    platform.selected
                      ? 'bg-[#EFF6FF] border border-[#3B82F6]'
                      : 'bg-gray-50 border border-transparent hover:border-gray-200'
                  }`}
                >
                  <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                    platform.selected
                      ? 'border-[#3B82F6] bg-[#3B82F6]'
                      : 'border-gray-300'
                  }`}>
                    {platform.selected && <Check className="w-3 h-3 text-white" />}
                  </div>
                  <span className="text-lg">{platform.icon}</span>
                  <span className="text-sm font-medium">{platform.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Publish Mode */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h2 className="text-lg font-semibold mb-4">发布方式</h2>
            <div className="flex gap-2 mb-4">
              <button
                onClick={() => setScheduleMode(false)}
                className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  !scheduleMode
                    ? 'bg-[#3B82F6] text-white'
                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                }`}
              >
                立即发布
              </button>
              <button
                onClick={() => setScheduleMode(true)}
                className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
                  scheduleMode
                    ? 'bg-[#3B82F6] text-white'
                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Clock className="w-4 h-4" />
                定时发布
              </button>
            </div>

            {scheduleMode && (
              <div className="mb-4">
                <label className="block text-sm text-gray-600 mb-2">选择时间</label>
                <input
                  type="datetime-local"
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 focus:border-[#3B82F6]"
                />
              </div>
            )}

            {/* POI Option */}
            <div className="border-t border-gray-100 pt-4">
              <div
                onClick={() => setPoiEnabled(!poiEnabled)}
                className="flex items-center gap-3 cursor-pointer"
              >
                <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                  poiEnabled
                    ? 'border-[#3B82F6] bg-[#3B82F6]'
                    : 'border-gray-300'
                }`}>
                  {poiEnabled && <MapPin className="w-3 h-3 text-white" />}
                </div>
                <div>
                  <span className="text-sm font-medium">挂载POI地址</span>
                  <p className="text-xs text-gray-500">绑定门店位置，增加曝光</p>
                </div>
              </div>
              {poiEnabled && (
                <div className="mt-3 pl-8">
                  <select className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm">
                    <option>选择门店POI</option>
                    <option>北京朝阳店 - 朝阳区建国路88号</option>
                    <option>上海浦东店 - 浦东新区陆家嘴环路</option>
                    <option>深圳南山店 - 南山区科技园南区</option>
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* Publish Button */}
          <button
            onClick={() => setShowPublishModal(true)}
            disabled={selectedVideos.length === 0 || !platformStates.some(p => p.selected)}
            className={`w-full py-4 rounded-2xl font-semibold text-lg transition-all flex items-center justify-center gap-2 ${
              selectedVideos.length > 0 && platformStates.some(p => p.selected)
                ? 'bg-gradient-to-r from-[#3B82F6] to-[#60A5FA] text-white hover:shadow-lg hover:shadow-blue-500/25'
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
            }`}
          >
            <Send className="w-5 h-5" />
            {scheduleMode ? '确认定时发布' : '立即发布'}
          </button>

          {selectedVideos.length === 0 && (
            <p className="text-center text-sm text-gray-400">请选择要发布的视频</p>
          )}
        </motion.div>
      </div>

      {/* Publish Confirmation Modal */}
      {showPublishModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setShowPublishModal(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 m-4"
          >
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-xl font-bold">发布成功</h2>
              <p className="text-gray-500 mt-2">
                {selectedVideos.length} 个视频已提交到 {platformStates.filter(p => p.selected).length} 个平台
                {scheduleMode ? `，将于 ${scheduledTime} 定时发布` : '，正在发布中...'}
              </p>
            </div>
            <button
              onClick={() => setShowPublishModal(false)}
              className="w-full py-3 bg-[#3B82F6] text-white rounded-xl font-medium hover:bg-[#2563EB] transition-colors"
            >
              知道了
            </button>
          </motion.div>
        </div>
      )}
    </motion.div>
  )
}
