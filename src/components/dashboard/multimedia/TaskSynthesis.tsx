'use client'

import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'
import {
  Layers,
  Clock,
  Check,
  Plus,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Zap,
  Settings2,
  Save,
  RefreshCw,
  Loader2,
  Download,
  FolderOpen,
  Video,
  Square,
  Wand2,
  Search,
  Music,
  X,
  Upload,
  History,
  Trash2,
  GripVertical,
  Play,
  Pause,
  SkipForward,
  Image,
  FileText,
  Copy,
  Eye,
  Share2,
  MoreVertical,
  Trash,
  Edit3,
  Sparkles,
  Copy as CopyIcon,
  CheckCheck,
  Eye as EyeIcon
} from 'lucide-react'

// Mock materials data
const mockMaterials = [
  { id: 1, type: 'video', title: '开场动画', duration: '00:03', size: '2.3MB', selected: false, color: 'from-violet-500 to-purple-500' },
  { id: 2, type: 'video', title: '产品介绍 A', duration: '00:30', size: '15.2MB', selected: false, color: 'from-blue-500 to-cyan-500' },
  { id: 3, type: 'video', title: '用户口碑', duration: '00:15', size: '8.1MB', selected: false, color: 'from-emerald-500 to-teal-500' },
  { id: 4, type: 'video', title: '结尾动画', duration: '00:03', size: '1.8MB', selected: false, color: 'from-amber-500 to-orange-500' },
  { id: 5, type: 'video', title: '产品展示_001', duration: '00:45', size: '22.5MB', selected: false, color: 'from-rose-500 to-pink-500' },
  { id: 6, type: 'image', title: '产品主图', duration: null, size: '1.2MB', selected: false, color: 'from-gray-500 to-slate-500' },
  { id: 7, type: 'image', title: '场景背景图', duration: null, size: '2.8MB', selected: false, color: 'from-purple-500 to-fuchsia-500' },
  { id: 8, type: 'music', title: '背景音乐_01', duration: '02:30', size: '3.5MB', selected: false, color: 'from-pink-500 to-rose-500' },
  { id: 9, type: 'music', title: '背景音乐_02', duration: '01:45', size: '2.1MB', selected: false, color: 'from-cyan-500 to-blue-500' },
]

const templatePresets = [
  { id: 'product', name: '产品种草', icon: Sparkles, gradient: 'from-orange-500 to-amber-500', desc: '适合电商带货', clips: ['开场动画', '产品介绍 A', '用户口碑', '结尾动画'] },
  { id: 'brand', name: '品牌故事', icon: Video, gradient: 'from-violet-500 to-purple-500', desc: '适合品牌形象', clips: ['开场动画', '产品展示_001', '用户口碑', '结尾动画'] },
  { id: 'review', name: '测评合集', icon: Check, gradient: 'from-blue-500 to-cyan-500', desc: '适合产品测评', clips: ['产品介绍 A', '用户口碑', '产品介绍 A'] },
  { id: 'custom', name: '自定义', icon: Edit3, gradient: 'from-emerald-500 to-teal-500', desc: '自由组合素材', clips: [] },
]

const mockTasks = [
  { id: 1, title: '产品种草视频_001', status: 'completed', progress: 100, duration: '00:51', createdAt: '2026-04-01 10:30', thumbnail: 'from-violet-500 to-purple-500' },
  { id: 2, title: '品牌宣传片_002', status: 'processing', progress: 67, duration: null, createdAt: '2026-04-01 11:15', thumbnail: 'from-blue-500 to-cyan-500' },
  { id: 3, title: '测评合集_003', status: 'queued', progress: 0, duration: null, createdAt: '2026-04-01 11:20', thumbnail: 'from-emerald-500 to-teal-500' },
]

const staggerContainer = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05 } }
}

const item = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0 }
}

export default function TaskSynthesis() {
  const [materials, setMaterials] = useState(mockMaterials)
  const [selectedMaterials, setSelectedMaterials] = useState<number[]>([])
  const [timeline, setTimeline] = useState<number[]>([])
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null)
  const [taskName, setTaskName] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationProgress, setGenerationProgress] = useState(0)
  const [showHistory, setShowHistory] = useState(false)
  const [tasks, setTasks] = useState(mockTasks)
  const [copiedId, setCopiedId] = useState<number | null>(null)
  const [activeTab, setActiveTab] = useState<'materials' | 'templates'>('materials')
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState<string>('all')

  const filteredMaterials = materials.filter(m => {
    const matchesSearch = m.title.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = filterType === 'all' || m.type === filterType
    return matchesSearch && matchesType
  })

  const totalDuration = timeline.reduce((acc, id) => {
    const mat = materials.find(m => m.id === id)
    if (mat?.duration) {
      const [min, sec] = mat.duration.split(':').map(Number)
      return acc + min * 60 + sec
    }
    return acc
  }, 0)

  const formatDuration = (seconds: number) => {
    const min = Math.floor(seconds / 60)
    const sec = seconds % 60
    return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
  }

  const toggleMaterialSelection = (id: number) => {
    setSelectedMaterials(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    )
  }

  const addToTimeline = () => {
    const newTimeline = [...timeline]
    selectedMaterials.forEach(id => {
      if (!newTimeline.includes(id)) {
        newTimeline.push(id)
      }
    })
    setTimeline(newTimeline)
    setSelectedMaterials([])
  }

  const removeFromTimeline = (id: number) => {
    setTimeline(prev => prev.filter(i => i !== id))
  }

  const moveTimelineItem = (from: number, to: number) => {
    const newTimeline = [...timeline]
    const [moved] = newTimeline.splice(from, 1)
    newTimeline.splice(to, 0, moved)
    setTimeline(newTimeline)
  }

  const applyTemplate = (template: typeof templatePresets[0]) => {
    setSelectedTemplate(template.id)
    if (template.id === 'custom') {
      setTimeline([])
    } else {
      const templateTimeline = materials
        .filter(m => template.clips.includes(m.title))
        .map(m => m.id)
      setTimeline(templateTimeline)
    }
  }

  const handleGenerate = () => {
    if (timeline.length === 0) return
    setIsGenerating(true)
    setGenerationProgress(0)

    const interval = setInterval(() => {
      setGenerationProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval)
          setIsGenerating(false)
          const newTask = {
            id: Date.now(),
            title: taskName || `合成任务_${String(Date.now()).slice(-4)}`,
            status: 'completed',
            progress: 100,
            duration: formatDuration(totalDuration),
            createdAt: new Date().toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(/\//g, '-'),
            thumbnail: 'from-violet-500 to-purple-500'
          }
          setTasks(prev => [newTask, ...prev])
          setTimeline([])
          setTaskName('')
          setSelectedTemplate(null)
          return 100
        }
        return Math.min(prev + Math.random() * 3, 100)
      })
    }, 200)
  }

  const copyText = (id: number, text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-violet-50/30 p-6"
    >
      <AnimatePresence mode="wait">
        {showHistory ? (
          /* ==================== 历史记录模式 ==================== */
          <motion.div
            key="history"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <History className="w-5 h-5 text-violet-600" />
                    <h2 className="font-semibold text-gray-900">合成记录</h2>
                    <span className="ml-2 text-xs text-gray-400">({tasks.length}条记录)</span>
                  </div>
                  <button
                    onClick={() => setShowHistory(false)}
                    className="px-4 py-2 rounded-xl bg-violet-100 text-violet-700 text-sm font-medium hover:bg-violet-200 transition-colors"
                  >
                    返回创作
                  </button>
                </div>
              </div>

              <div className="p-5">
                <motion.div
                  variants={staggerContainer}
                  initial="hidden"
                  animate="show"
                  className="space-y-4"
                >
                  {tasks.map((task) => (
                    <motion.div
                      key={task.id}
                      variants={item}
                      whileHover={{ y: -2 }}
                      className="rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-all"
                    >
                      <div className="p-5">
                        <div className="flex items-center gap-4">
                          <div className={`w-20 h-14 rounded-xl bg-gradient-to-br ${task.thumbnail} flex items-center justify-center flex-shrink-0`}>
                            {task.status === 'processing' ? (
                              <div className="w-8 h-8 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                            ) : task.status === 'queued' ? (
                              <Clock className="w-6 h-6 text-white/70" />
                            ) : (
                              <Play className="w-6 h-6 text-white/70" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <h3 className="text-sm font-semibold text-gray-900 truncate">{task.title}</h3>
                              <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                                task.status === 'completed' ? 'bg-emerald-100 text-emerald-600' :
                                task.status === 'processing' ? 'bg-blue-100 text-blue-600' :
                                'bg-gray-100 text-gray-600'
                              }`}>
                                {task.status === 'completed' ? '已完成' : task.status === 'processing' ? '处理中' : '排队中'}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 mt-1">
                              {task.duration && <span className="text-xs text-gray-400">{task.duration}</span>}
                              <span className="text-xs text-gray-400">{task.createdAt}</span>
                            </div>
                            {task.status === 'processing' && (
                              <div className="mt-2 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${task.progress}%` }}
                                  className="h-full bg-gradient-to-r from-violet-500 to-purple-500 rounded-full"
                                />
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            {task.status === 'completed' && (
                              <>
                                <button className="p-2 rounded-lg bg-violet-50 text-violet-600 hover:bg-violet-100 transition-colors">
                                  <Eye className="w-4 h-4" />
                                </button>
                                <button className="p-2 rounded-lg bg-violet-50 text-violet-600 hover:bg-violet-100 transition-colors">
                                  <Download className="w-4 h-4" />
                                </button>
                              </>
                            )}
                            <button
                              onClick={() => setTasks(prev => prev.filter(t => t.id !== task.id))}
                              className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>

                {tasks.length === 0 && (
                  <div className="text-center py-16 text-gray-400">
                    <Layers className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p className="text-lg font-medium">暂无合成记录</p>
                    <p className="text-sm mt-1">开始合成任务后将显示在这里</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ) : (
          /* ==================== 创作模式 ==================== */
          <motion.div
            key="create"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-12 gap-6"
          >
            {/* ==================== LEFT - 素材库 & 时间线 ==================== */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="col-span-12 lg:col-span-8 flex flex-col gap-6"
            >

              {/* Task Name */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                <div className="flex items-center gap-2 mb-3">
                  <FileText className="w-5 h-5 text-violet-600" />
                  <h2 className="font-semibold text-gray-900">任务名称</h2>
                </div>
                <input
                  type="text"
                  value={taskName}
                  onChange={(e) => setTaskName(e.target.value)}
                  placeholder="输入任务名称，便于识别和管理"
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-300 transition-all"
                />
              </div>

              {/* Materials Library */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-gray-100">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <FolderOpen className="w-5 h-5 text-violet-600" />
                      <h2 className="font-semibold text-gray-900">素材库</h2>
                      <span className="ml-2 text-xs text-gray-400">({filteredMaterials.length}个素材)</span>
                    </div>
                    <button className="px-3 py-1.5 rounded-lg bg-violet-50 text-violet-600 text-xs font-medium hover:bg-violet-100 transition-colors flex items-center gap-1">
                      <Upload className="w-3 h-3" />
                      上传素材
                    </button>
                  </div>

                  {/* Tabs */}
                  <div className="flex gap-4 mb-4">
                    <button
                      onClick={() => setActiveTab('materials')}
                      className={`text-sm font-medium pb-1 border-b-2 transition-colors ${
                        activeTab === 'materials' ? 'border-violet-500 text-violet-600' : 'border-transparent text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      素材列表
                    </button>
                    <button
                      onClick={() => setActiveTab('templates')}
                      className={`text-sm font-medium pb-1 border-b-2 transition-colors ${
                        activeTab === 'templates' ? 'border-violet-500 text-violet-600' : 'border-transparent text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      模板预设
                    </button>
                  </div>

                  {/* Search & Filter */}
                  <div className="flex items-center gap-3 mb-4">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="搜索素材..."
                        className="w-full pl-10 pr-4 py-2 rounded-xl bg-gray-50 border border-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-300 transition-all"
                      />
                    </div>
                    <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
                      {[
                        { id: 'all', name: '全部' },
                        { id: 'video', name: '视频' },
                        { id: 'image', name: '图片' },
                        { id: 'music', name: '音频' },
                      ].map((type) => (
                        <button
                          key={type.id}
                          onClick={() => setFilterType(type.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                            filterType === type.id ? 'bg-white shadow-sm text-gray-900' : 'text-gray-600 hover:text-gray-900'
                          }`}
                        >
                          {type.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Content */}
                  <AnimatePresence mode="wait">
                    {activeTab === 'materials' ? (
                      <motion.div
                        key="materials"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-[280px] overflow-y-auto"
                      >
                        {filteredMaterials.map((material) => (
                          <div
                            key={material.id}
                            onClick={() => toggleMaterialSelection(material.id)}
                            className={`p-3 rounded-xl border-2 cursor-pointer transition-all group ${
                              selectedMaterials.includes(material.id)
                                ? 'border-violet-500 bg-violet-50'
                                : timeline.includes(material.id)
                                  ? 'border-gray-200 bg-gray-50 opacity-60'
                                  : 'border-gray-100 hover:border-gray-200'
                            }`}
                          >
                            <div className={`aspect-video rounded-lg bg-gradient-to-br ${material.color} flex items-center justify-center mb-2 relative`}>
                              {material.type === 'video' && <Video className="w-6 h-6 text-white/60" />}
                              {material.type === 'image' && <Image className="w-6 h-6 text-white/60" />}
                              {material.type === 'music' && <Music className="w-6 h-6 text-white/60" />}
                              {selectedMaterials.includes(material.id) && (
                                <div className="absolute top-1 right-1 w-5 h-5 rounded-full bg-violet-500 flex items-center justify-center">
                                  <Check className="w-3 h-3 text-white" />
                                </div>
                              )}
                              {material.duration && (
                                <span className="absolute bottom-1 right-1 px-1.5 py-0.5 bg-black/50 rounded text-white text-[10px]">
                                  {material.duration}
                                </span>
                              )}
                            </div>
                            <p className="text-xs font-medium text-gray-700 truncate">{material.title}</p>
                            <p className="text-[10px] text-gray-400">{material.size}</p>
                          </div>
                        ))}
                      </motion.div>
                    ) : (
                      <motion.div
                        key="templates"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="grid grid-cols-2 md:grid-cols-4 gap-3"
                      >
                        {templatePresets.map((template) => (
                          <button
                            key={template.id}
                            onClick={() => applyTemplate(template)}
                            className={`p-4 rounded-xl border-2 text-left transition-all ${
                              selectedTemplate === template.id
                                ? 'border-violet-500 bg-violet-50'
                                : 'border-gray-100 hover:border-gray-200'
                            }`}
                          >
                            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${template.gradient} flex items-center justify-center mb-3`}>
                              <template.icon className="w-5 h-5 text-white" />
                            </div>
                            <p className="text-sm font-semibold text-gray-900">{template.name}</p>
                            <p className="text-xs text-gray-500 mt-0.5">{template.desc}</p>
                            {template.clips.length > 0 && (
                              <p className="text-[10px] text-violet-600 mt-1">{template.clips.length}个素材</p>
                            )}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Add to Timeline Button */}
                  {selectedMaterials.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-4 flex justify-center"
                    >
                      <button
                        onClick={addToTimeline}
                        className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white font-medium flex items-center gap-2 hover:shadow-lg transition-shadow"
                      >
                        <Plus className="w-4 h-4" />
                        添加到时间线 ({selectedMaterials.length})
                      </button>
                    </motion.div>
                  )}
                </div>
              </div>

              {/* Timeline */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-gray-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Layers className="w-5 h-5 text-violet-600" />
                      <h2 className="font-semibold text-gray-900">时间线</h2>
                      <span className="ml-2 text-xs text-gray-400">({timeline.length}个素材)</span>
                    </div>
                    {timeline.length > 0 && (
                      <span className="px-3 py-1 rounded-lg bg-violet-100 text-violet-600 text-xs font-medium">
                        总时长: {formatDuration(totalDuration)}
                      </span>
                    )}
                  </div>
                </div>
                <div className="p-5">
                  {timeline.length === 0 ? (
                    <div className="text-center py-8 text-gray-400">
                      <Layers className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p className="text-sm">从素材库选择素材添加到时间线</p>
                      <p className="text-xs mt-1">或选择一个模板预设快速开始</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {timeline.map((id, index) => {
                        const material = materials.find(m => m.id === id)
                        if (!material) return null
                        return (
                          <motion.div
                            key={`${id}-${index}`}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors group"
                          >
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              {index > 0 && (
                                <button
                                  onClick={() => moveTimelineItem(index, index - 1)}
                                  className="p-1 rounded hover:bg-gray-200 text-gray-400 hover:text-gray-600"
                                >
                                  <ChevronLeft className="w-4 h-4" />
                                </button>
                              )}
                              {index < timeline.length - 1 && (
                                <button
                                  onClick={() => moveTimelineItem(index, index + 1)}
                                  className="p-1 rounded hover:bg-gray-200 text-gray-400 hover:text-gray-600"
                                >
                                  <ChevronRight className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                            <GripVertical className="w-4 h-4 text-gray-300 cursor-grab" />
                            <span className="w-6 h-6 rounded-lg bg-violet-100 text-violet-600 text-xs font-bold flex items-center justify-center">
                              {index + 1}
                            </span>
                            <div className={`w-16 h-10 rounded-lg bg-gradient-to-br ${material.color} flex items-center justify-center flex-shrink-0`}>
                              {material.type === 'video' && <Video className="w-4 h-4 text-white/60" />}
                              {material.type === 'image' && <Image className="w-4 h-4 text-white/60" />}
                              {material.type === 'music' && <Music className="w-4 h-4 text-white/60" />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-700 truncate">{material.title}</p>
                              {material.duration && <p className="text-xs text-gray-400">{material.duration}</p>}
                            </div>
                            <button
                              onClick={() => removeFromTimeline(id)}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </motion.div>
                        )
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Generate Button */}
              <motion.button
                whileHover={{ scale: 1.01, y: -2 }}
                whileTap={{ scale: 0.99 }}
                onClick={handleGenerate}
                disabled={timeline.length === 0 || isGenerating}
                className={`w-full py-4 rounded-2xl font-semibold flex items-center justify-center gap-3 shadow-lg transition-all ${
                  timeline.length === 0 || isGenerating
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed shadow-none'
                    : 'bg-gradient-to-r from-orange-500 to-amber-500 text-white hover:shadow-orange-500/40'
                }`}
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    正在合成... {Math.round(generationProgress)}%
                  </>
                ) : (
                  <>
                    <Wand2 className="w-5 h-5" />
                    开始合成
                  </>
                )}
              </motion.button>

              {/* Progress */}
              <AnimatePresence>
                {isGenerating && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4"
                  >
                    <div className="bg-gray-50 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-600">合成进度</span>
                        <span className="text-sm font-medium text-orange-600">{Math.round(generationProgress)}%</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${generationProgress}%` }}
                          className="h-full bg-gradient-to-r from-orange-500 to-amber-500 rounded-full"
                        />
                      </div>
                      <div className="mt-2 grid grid-cols-4 gap-2">
                        {[
                          { label: '素材校验', progress: Math.min(generationProgress, 25) },
                          { label: '顺序编排', progress: Math.max(0, Math.min(generationProgress - 25, 25)) },
                          { label: '转场合成', progress: Math.max(0, Math.min(generationProgress - 50, 25)) },
                          { label: '音频匹配', progress: Math.max(0, generationProgress - 75) },
                        ].map((stage, idx) => (
                          <div key={idx} className="text-center">
                            <div className="h-1 bg-gray-200 rounded-full overflow-hidden mb-1">
                              <div className="h-full bg-orange-500 rounded-full transition-all" style={{ width: `${stage.progress}%` }} />
                            </div>
                            <span className="text-[10px] text-gray-500">{stage.label}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* ==================== RIGHT - 预览 & 统计 ==================== */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="col-span-12 lg:col-span-4 flex flex-col gap-6"
            >
              {/* Preview Card */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <Play className="w-5 h-5 text-violet-600" />
                    <h2 className="font-semibold text-gray-900">预览</h2>
                  </div>
                </div>
                <div className="p-5">
                  {timeline.length === 0 ? (
                    <div className="aspect-video rounded-xl bg-gradient-to-br from-gray-100 to-gray-50 flex items-center justify-center">
                      <div className="text-center text-gray-400">
                        <Layers className="w-10 h-10 mx-auto mb-2 opacity-50" />
                        <p className="text-xs">添加素材后预览</p>
                      </div>
                    </div>
                  ) : (
                    <div className="aspect-video rounded-xl bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center relative overflow-hidden">
                      <div className="text-center text-white/90">
                        <Play className="w-12 h-12 mx-auto mb-2" />
                        <p className="text-sm font-medium">{formatDuration(totalDuration)}</p>
                        <p className="text-xs text-white/60">{timeline.length}个素材</p>
                      </div>
                      {/* Preview timeline strip */}
                      <div className="absolute bottom-0 left-0 right-0 h-8 bg-black/30 flex items-center px-2 gap-1">
                        {timeline.slice(0, 8).map((id, idx) => {
                          const mat = materials.find(m => m.id === id)
                          return (
                            <div
                              key={idx}
                              className={`flex-1 h-4 rounded-sm bg-gradient-to-br ${mat?.color || 'from-gray-400 to-gray-500'}`}
                            />
                          )
                        })}
                        {timeline.length > 8 && (
                          <span className="text-[10px] text-white/70 ml-1">+{timeline.length - 8}</span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Timeline Summary */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                <h2 className="font-semibold text-gray-900 mb-4">素材统计</h2>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center">
                        <Video className="w-4 h-4 text-violet-600" />
                      </div>
                      <span className="text-sm text-gray-600">视频素材</span>
                    </div>
                    <span className="text-sm font-semibold text-gray-900">
                      {timeline.filter(id => materials.find(m => m.id === id)?.type === 'video').length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
                        <Image className="w-4 h-4 text-emerald-600" />
                      </div>
                      <span className="text-sm text-gray-600">图片素材</span>
                    </div>
                    <span className="text-sm font-semibold text-gray-900">
                      {timeline.filter(id => materials.find(m => m.id === id)?.type === 'image').length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-pink-100 flex items-center justify-center">
                        <Music className="w-4 h-4 text-pink-600" />
                      </div>
                      <span className="text-sm text-gray-600">音频素材</span>
                    </div>
                    <span className="text-sm font-semibold text-gray-900">
                      {timeline.filter(id => materials.find(m => m.id === id)?.type === 'music').length}
                    </span>
                  </div>
                  <div className="pt-3 border-t border-gray-100">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">总时长</span>
                      <span className="text-sm font-bold text-violet-600">{formatDuration(totalDuration)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Processing Tasks */}
              {(tasks.filter(t => t.status !== 'completed').length > 0) && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="p-5 border-b border-gray-100">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Clock className="w-5 h-5 text-orange-500" />
                        <h2 className="font-semibold text-gray-900">进行中的任务</h2>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 space-y-3">
                    {tasks.filter(t => t.status !== 'completed').map((task) => (
                      <div key={task.id} className="p-3 rounded-xl bg-gray-50">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-700 truncate">{task.title}</span>
                          <span className="text-xs text-orange-600">{task.progress}%</span>
                        </div>
                        <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-orange-500 to-amber-500 rounded-full transition-all"
                            style={{ width: `${task.progress}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recent Tasks */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-gray-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <History className="w-5 h-5 text-violet-600" />
                      <h2 className="font-semibold text-gray-900">最近合成</h2>
                    </div>
                    <button
                      onClick={() => setShowHistory(true)}
                      className="text-xs text-violet-600 hover:text-violet-700 font-medium"
                    >
                      查看全部
                    </button>
                  </div>
                </div>
                <div className="p-4 space-y-3">
                  {tasks.slice(0, 3).map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer group"
                    >
                      <div className={`w-12 h-8 rounded-lg bg-gradient-to-br ${task.thumbnail} flex items-center justify-center flex-shrink-0`}>
                        <Play className="w-4 h-4 text-white/70" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-gray-700 truncate">{task.title}</p>
                        <p className="text-[10px] text-gray-400">{task.duration || task.status === 'processing' ? `${task.progress}%` : '排队中'}</p>
                      </div>
                      {task.status === 'completed' && (
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                          <button className="p-1 rounded hover:bg-white text-gray-400 hover:text-violet-600">
                            <EyeIcon className="w-3 h-3" />
                          </button>
                          <button className="p-1 rounded hover:bg-white text-gray-400 hover:text-violet-600">
                            <Download className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Stats */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                <h2 className="font-semibold text-gray-900 mb-4">本月合成统计</h2>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-orange-50 text-center">
                    <div className="text-2xl font-bold text-orange-600">{tasks.length + 45}</div>
                    <div className="text-xs text-gray-500">合成次数</div>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-50 text-center">
                    <div className="text-2xl font-bold text-emerald-600">98%</div>
                    <div className="text-xs text-gray-500">成功率</div>
                  </div>
                  <div className="p-3 rounded-xl bg-violet-50 text-center">
                    <div className="text-2xl font-bold text-violet-600">2.1K</div>
                    <div className="text-xs text-gray-500">累计播放</div>
                  </div>
                  <div className="p-3 rounded-xl bg-blue-50 text-center">
                    <div className="text-2xl font-bold text-blue-600">8.5h</div>
                    <div className="text-xs text-gray-500">节省时间</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
