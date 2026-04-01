'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState, useMemo } from 'react'
import {
  Scissors,
  Play,
  Pause,
  Clock,
  Layers,
  Film,
  Image,
  Sparkles,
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
  SkipForward,
  SkipBack,
  Search,
  Music,
  X,
  Upload,
  History,
  Trash2,
  ExternalLink,
  Grid3X3,
  Layers3
} from 'lucide-react'

function SplitSquareHorizontal({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <line x1="12" y1="3" x2="12" y2="21" />
    </svg>
  )
}

function Zoom({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
      <line x1="11" y1="8" x2="11" y2="14" />
      <line x1="8" y1="11" x2="14" y2="11" />
    </svg>
  )
}

// Mock materials data
const mockMaterials = [
  { id: 1, type: 'video', title: '开场动画', duration: '00:03', thumbnail: null, selected: false, color: 'from-violet-500 to-purple-500' },
  { id: 2, type: 'video', title: '产品介绍 A', duration: '00:30', thumbnail: null, selected: false, color: 'from-blue-500 to-cyan-500' },
  { id: 3, type: 'video', title: '用户口碑', duration: '00:15', thumbnail: null, selected: false, color: 'from-emerald-500 to-teal-500' },
  { id: 4, type: 'video', title: '结尾动画', duration: '00:03', thumbnail: null, selected: false, color: 'from-amber-500 to-orange-500' },
  { id: 5, type: 'video', title: '产品展示_001', duration: '00:45', thumbnail: null, selected: false, color: 'from-rose-500 to-pink-500' },
  { id: 6, type: 'video', title: '使用场景_002', duration: '01:20', thumbnail: null, selected: false, color: 'from-indigo-500 to-blue-500' },
  { id: 7, type: 'image', title: '产品主图', duration: null, thumbnail: null, selected: false, color: 'from-gray-500 to-slate-500' },
  { id: 8, type: 'image', title: '场景背景图', duration: null, thumbnail: null, selected: false, color: 'from-purple-500 to-fuchsia-500' },
  { id: 9, type: 'music', title: '背景音乐_01', duration: '02:30', thumbnail: null, selected: false, color: 'from-pink-500 to-rose-500' },
  { id: 10, type: 'music', title: '背景音乐_02', duration: '01:45', thumbnail: null, selected: false, color: 'from-cyan-500 to-blue-500' },
]

// Mock generated records
const mockRecords = [
  { id: 1, title: '产品种草视频_001', duration: '00:51', status: 'completed', createdAt: '2026-04-01 10:30', thumbnail: 'from-violet-500 to-purple-500' },
  { id: 2, title: '品牌宣传片_002', duration: '01:23', status: 'completed', createdAt: '2026-04-01 09:15', thumbnail: 'from-blue-500 to-cyan-500' },
  { id: 3, title: '用户评价集锦_003', duration: '00:45', status: 'completed', createdAt: '2026-03-31 16:40', thumbnail: 'from-emerald-500 to-teal-500' },
]

const stylePresets = [
  { id: 'vibrant', name: '活力动感', color: '#FF6B00', desc: '节奏明快，适合种草推荐', gradient: 'from-orange-500 to-amber-500' },
  { id: 'elegant', name: '优雅高级', color: '#8B5CF6', desc: '质感十足，适合品牌宣传', gradient: 'from-violet-500 to-purple-500' },
  { id: 'warm', name: '温情暖心', color: '#F59E0B', desc: '情感真挚，适合品牌故事', gradient: 'from-amber-500 to-yellow-500' },
  { id: 'tech', name: '科技感', color: '#3B82F6', desc: '专业严谨，适合产品科普', gradient: 'from-blue-500 to-cyan-500' },
  { id: 'playful', name: '趣味活泼', color: '#10B981', desc: '轻松诙谐，适合日常vlog', gradient: 'from-emerald-500 to-teal-500' },
]

const aspectRatios = [
  { id: '9:16', name: '竖屏 9:16', icon: SplitSquareHorizontal, desc: '抖音/快手' },
  { id: '16:9', name: '横屏 16:9', icon: Film, desc: 'B站/YouTube' },
  { id: '1:1', name: '方形 1:1', icon: Square, desc: '小红书/INS' },
]

const clipStyles = [
  { id: 'auto', name: '智能转场', icon: Wand2, desc: 'AI自动匹配' },
  { id: 'cut', name: '快速切换', icon: Scissors, desc: '无过渡效果' },
  { id: 'fade', name: '淡入淡出', icon: Layers, desc: '柔和过渡' },
  { id: 'zoom', name: '缩放转场', icon: Zoom, desc: '缩放过渡' },
]

const filters = [
  { id: 'all', name: '全部', icon: Layers },
  { id: 'video', name: '视频', icon: Video },
  { id: 'image', name: '图片', icon: Image },
  { id: 'music', name: '音乐', icon: Music },
]

const item = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0 }
}

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
}

export default function SmartClip() {
  const [editMode, setEditMode] = useState<'quick' | 'custom'>('quick')
  const [materials, setMaterials] = useState(mockMaterials)
  const [activeFilter, setActiveFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [records] = useState(mockRecords)

  // Custom mode state
  const [clips, setClips] = useState<Array<{ id: number; materialId: number; duration: number; order: number }>>([
    { id: 1, materialId: 1, duration: 3, order: 0 },
    { id: 2, materialId: 2, duration: 30, order: 1 },
    { id: 3, materialId: 3, duration: 15, order: 2 },
    { id: 4, materialId: 4, duration: 3, order: 3 },
  ])
  const [aspectRatio, setAspectRatio] = useState('9:16')
  const [selectedStyle, setSelectedStyle] = useState('vibrant')
  const [selectedTransition, setSelectedTransition] = useState('auto')
  const [outputFormat, setOutputFormat] = useState('mp4')
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentPreviewTime, setCurrentPreviewTime] = useState(0)
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationProgress, setGenerationProgress] = useState(0)
  const [generationComplete, setGenerationComplete] = useState(false)
  const [batchCount] = useState(100)

  // Quick mode state
  const [quickClips, setQuickClips] = useState<Array<{ id: number; materialId: number; duration: number; order: number }>>([])
  const [quickSelectedMaterials, setQuickSelectedMaterials] = useState<number[]>([])
  const [quickIsGenerating, setQuickIsGenerating] = useState(false)
  const [quickProgress, setQuickProgress] = useState(0)
  const [quickComplete, setQuickComplete] = useState(false)
  const [quickIsPlaying, setQuickIsPlaying] = useState(false)
  const [quickPreviewTime, setQuickPreviewTime] = useState(0)
  const [showMaterialModal, setShowMaterialModal] = useState(false)
  const [localMaterials, setLocalMaterials] = useState<Array<{ id: number; file: File | null; name: string; type: string }>>([])
  const [uploadingCount, setUploadingCount] = useState(0)

  // Calculate total duration
  const totalDuration = useMemo(() => {
    return clips.reduce((sum, clip) => sum + clip.duration, 0)
  }, [clips])

  const quickTotalDuration = useMemo(() => {
    return quickClips.reduce((sum, clip) => sum + clip.duration, 0)
  }, [quickClips])

  // Filter materials
  const filteredMaterials = useMemo(() => {
    return materials.filter(m => {
      const matchesFilter = activeFilter === 'all' || m.type === activeFilter
      const matchesSearch = m.title.toLowerCase().includes(searchQuery.toLowerCase())
      return matchesFilter && matchesSearch
    })
  }, [materials, activeFilter, searchQuery])

  // Format time
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  // Handle file upload
  const handleFileUpload = (files: FileList | null, _targetMode?: 'quick' | 'custom') => {
    if (!files || files.length === 0) return
    const newMaterials = Array.from(files).map((file, idx) => {
      const isVideo = file.type.startsWith('video/')
      const isImage = file.type.startsWith('image/')
      const isMusic = file.type.startsWith('audio/')
      let type = 'video'
      if (isImage) type = 'image'
      if (isMusic) type = 'music'

      const colors = [
        'from-violet-500 to-purple-500',
        'from-blue-500 to-cyan-500',
        'from-emerald-500 to-teal-500',
        'from-amber-500 to-orange-500',
        'from-rose-500 to-pink-500',
      ]
      const color = colors[Math.floor(Math.random() * colors.length)]

      return {
        id: Date.now() + idx,
        type,
        title: file.name.replace(/\.[^/.]+$/, ''),
        duration: isVideo ? '00:00' : isMusic ? '00:00' : null,
        thumbnail: null,
        selected: false,
        color,
      }
    })
    setMaterials(prev => [...newMaterials, ...prev])
  }

  // Drag handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    handleFileUpload(e.dataTransfer.files)
  }

  // Toggle material selection
  const toggleMaterial = (id: number) => {
    setMaterials(prev =>
      prev.map(m => m.id === id ? { ...m, selected: !m.selected } : m)
    )
    if (editMode === 'quick') {
      setQuickSelectedMaterials(prev =>
        prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
      )
    }
  }

  // Add to timeline
  const addToTimeline = () => {
    const selected = materials.filter(m => m.selected)
    if (selected.length === 0) return

    const newClips = selected.map((m, idx) => ({
      id: Date.now() + idx,
      materialId: m.id,
      duration: m.type === 'video' ? 10 : 5,
      order: clips.length + idx
    }))

    setClips(prev => [...prev, ...newClips])
    setMaterials(prev => prev.map(m => ({ ...m, selected: false })))
  }

  // Quick mode add to timeline
  const quickAddToTimeline = () => {
    const selected = materials.filter(m => m.selected)
    if (selected.length === 0) return

    const newClips = selected.map((m, idx) => ({
      id: Date.now() + idx,
      materialId: m.id,
      duration: m.type === 'video' ? 10 : 5,
      order: quickClips.length + idx
    }))

    setQuickClips(prev => [...prev, ...newClips])
    setMaterials(prev => prev.map(m => ({ ...m, selected: false })))
    setQuickSelectedMaterials([])
  }

  // Remove clip
  const removeClip = (id: number) => {
    setClips(prev => prev.filter(c => c.id !== id).map((c, idx) => ({ ...c, order: idx })))
  }

  const quickRemoveClip = (id: number) => {
    setQuickClips(prev => prev.filter(c => c.id !== id).map((c, idx) => ({ ...c, order: idx })))
  }

  // Update clip duration
  const updateClipDuration = (id: number, duration: number) => {
    setClips(prev => prev.map(c => c.id === id ? { ...c, duration: Math.max(1, duration) } : c))
  }

  const quickUpdateClipDuration = (id: number, duration: number) => {
    setQuickClips(prev => prev.map(c => c.id === id ? { ...c, duration: Math.max(1, duration) } : c))
  }

  // Move clip
  const moveClip = (id: number, direction: 'up' | 'down') => {
    const index = clips.findIndex(c => c.id === id)
    if (direction === 'up' && index > 0) {
      const newClips = [...clips]
      ;[newClips[index - 1], newClips[index]] = [newClips[index], newClips[index - 1]]
      setClips(newClips.map((c, i) => ({ ...c, order: i })))
    } else if (direction === 'down' && index < clips.length - 1) {
      const newClips = [...clips]
      ;[newClips[index], newClips[index + 1]] = [newClips[index + 1], newClips[index]]
      setClips(newClips.map((c, i) => ({ ...c, order: i })))
    }
  }

  const quickMoveClip = (id: number, direction: 'up' | 'down') => {
    const index = quickClips.findIndex(c => c.id === id)
    if (direction === 'up' && index > 0) {
      const newClips = [...quickClips]
      ;[newClips[index - 1], newClips[index]] = [newClips[index], newClips[index - 1]]
      setQuickClips(newClips.map((c, i) => ({ ...c, order: i })))
    } else if (direction === 'down' && index < quickClips.length - 1) {
      const newClips = [...quickClips]
      ;[newClips[index], newClips[index + 1]] = [newClips[index + 1], newClips[index]]
      setQuickClips(newClips.map((c, i) => ({ ...c, order: i })))
    }
  }

  // Handle generation
  const handleGenerate = () => {
    setIsGenerating(true)
    setGenerationProgress(0)

    const interval = setInterval(() => {
      setGenerationProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval)
          setIsGenerating(false)
          setGenerationComplete(true)
          return 100
        }
        return Math.min(prev + Math.random() * 12, 100)
      })
    }, 400)
  }

  const handleQuickGenerate = () => {
    setQuickIsGenerating(true)
    setQuickProgress(0)

    const interval = setInterval(() => {
      setQuickProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval)
          setQuickIsGenerating(false)
          setQuickComplete(true)
          return 100
        }
        return Math.min(prev + Math.random() * 15, 100)
      })
    }, 300)
  }

  // Reset
  const handleReset = () => {
    setClips([
      { id: 1, materialId: 1, duration: 3, order: 0 },
      { id: 2, materialId: 2, duration: 30, order: 1 },
      { id: 3, materialId: 3, duration: 15, order: 2 },
      { id: 4, materialId: 4, duration: 3, order: 3 },
    ])
    setGenerationComplete(false)
    setGenerationProgress(0)
    setIsPlaying(false)
    setCurrentPreviewTime(0)
  }

  const quickHandleReset = () => {
    setQuickClips([])
    setQuickComplete(false)
    setQuickProgress(0)
    setQuickIsPlaying(false)
    setQuickPreviewTime(0)
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'video': return <Video className="w-4 h-4" />
      case 'image': return <Image className="w-4 h-4" />
      case 'music': return <Music className="w-4 h-4" />
      default: return <Film className="w-4 h-4" />
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-violet-50/30 p-6"
    >
      {/* Header with mode switch */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 bg-white rounded-xl px-3 py-1.5 border border-gray-100 shadow-sm">
            <button
              onClick={() => setEditMode('quick')}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${
                editMode === 'quick'
                  ? 'bg-violet-50 text-violet-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              一键剪辑
            </button>
            <div className="w-px h-4 bg-gray-200" />
            <button
              onClick={() => setEditMode('custom')}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${
                editMode === 'custom'
                  ? 'bg-violet-50 text-violet-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              自定义剪辑
            </button>
          </div>
        </div>
      </motion.div>

      <AnimatePresence mode="wait">
        {editMode === 'quick' ? (
          /* ==================== 一键剪辑模式 ==================== */
          <motion.div
            key="quick"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-12 gap-6"
          >
            {/* Left - Main Content */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="col-span-12 lg:col-span-8"
            >
              {/* Local Materials Upload */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-6">
                <div className="p-5 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <FolderOpen className="w-5 h-5 text-violet-600" />
                    <h2 className="font-semibold text-gray-900">本地素材</h2>
                    <span className="ml-2 text-xs text-gray-400">({localMaterials.length}个素材)</span>
                  </div>
                </div>
                <div className="p-5">
                  {/* Upload and Import Buttons */}
                  <div className="flex gap-3 mb-4">
                    <label className="flex-1 py-3 rounded-xl border-2 border-dashed border-gray-300 cursor-pointer transition-all hover:border-violet-400 hover:bg-violet-50/50 flex items-center justify-center gap-2">
                      <Upload className="w-5 h-5 text-gray-400" />
                      <span className="text-sm font-medium text-gray-600">上传素材</span>
                      <input
                        type="file"
                        multiple
                        accept="video/*,image/*"
                        onChange={(e) => {
                          const files = e.target.files
                          if (files && files.length > 0) {
                            setUploadingCount(files.length)
                            setTimeout(() => {
                              const newMaterials = Array.from(files).map((file, idx) => ({
                                id: Date.now() + idx,
                                file,
                                name: file.name,
                                type: file.type.startsWith('video/') ? 'video' : 'image'
                              }))
                              setLocalMaterials(prev => [...newMaterials, ...prev])
                              setUploadingCount(0)
                            }, 1000)
                          }
                        }}
                        className="hidden"
                      />
                    </label>
                    <button
                      onClick={() => setShowMaterialModal(true)}
                      className="flex-1 py-3 rounded-xl bg-gray-100 text-gray-700 font-medium flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors"
                    >
                      <Layers3 className="w-5 h-5" />
                      <span className="text-sm font-medium">从素材库导入</span>
                    </button>
                  </div>

                  {/* Upload Progress */}
                  {uploadingCount > 0 && (
                    <div className="mb-4 p-3 bg-violet-50 rounded-xl flex items-center gap-3">
                      <Loader2 className="w-5 h-5 text-violet-600 animate-spin" />
                      <span className="text-sm text-violet-600">正在上传 {uploadingCount} 个素材...</span>
                    </div>
                  )}

                  {/* Local Materials Grid */}
                  {localMaterials.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="grid grid-cols-4 gap-3"
                    >
                      {localMaterials.map((material) => (
                        <motion.div
                          key={material.id}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="relative rounded-xl border-2 border-gray-100 overflow-hidden hover:border-violet-300 transition-colors group"
                        >
                          <div className="aspect-square bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center">
                            {material.type === 'video' ? (
                              <Video className="w-8 h-8 text-white/70" />
                            ) : (
                              <Image className="w-8 h-8 text-white/70" />
                            )}
                            <button
                              onClick={() => setLocalMaterials(prev => prev.filter(m => m.id !== material.id))}
                              className="absolute top-1 right-1 p-1 bg-black/50 backdrop-blur-sm rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                          <div className="p-2 bg-white">
                            <p className="text-xs font-medium truncate">{material.name}</p>
                          </div>
                        </motion.div>
                      ))}
                    </motion.div>
                  )}

                  {localMaterials.length === 0 && uploadingCount === 0 && (
                    <div className="text-center py-8 text-gray-400">
                      <FolderOpen className="w-10 h-10 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">暂无本地素材</p>
                      <p className="text-xs mt-1">上传素材或从素材库导入</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Timeline */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-gray-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Film className="w-5 h-5 text-amber-500" />
                      <h2 className="font-semibold text-gray-900">剪辑时间线</h2>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg">
                        <Clock className="w-4 h-4 text-gray-500" />
                        <span className="text-gray-600">总时长:</span>
                        <span className="font-semibold text-violet-600">{formatTime(quickTotalDuration)}</span>
                      </div>
                      <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg">
                        <Layers className="w-4 h-4 text-gray-500" />
                        <span className="text-gray-600">镜头:</span>
                        <span className="font-semibold text-violet-600">{quickClips.length}个</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-5">
                  {/* Preview */}
                  <div className="aspect-video max-w-lg mx-auto rounded-xl overflow-hidden relative bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 mb-5">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <motion.div
                        animate={quickIsPlaying ? { opacity: [0.3, 0.6, 0.3] } : { opacity: 0.5 }}
                        transition={{ duration: 2, repeat: quickIsPlaying ? Infinity : 0 }}
                        className="text-center"
                      >
                        <Film className="w-16 h-16 text-white/40 mx-auto mb-2" />
                        <p className="text-white/50 text-sm">{quickIsPlaying ? '正在播放...' : '点击播放预览'}</p>
                      </motion.div>
                    </div>
                    <div className="absolute bottom-3 left-3 right-3">
                      <div className="flex items-center justify-between text-white/70 text-xs mb-1.5">
                        <span className="font-mono">{formatTime(quickPreviewTime)}</span>
                        <span className="font-mono">{formatTime(quickTotalDuration)}</span>
                      </div>
                      <div className="h-1 bg-white/20 rounded-full overflow-hidden">
                        <motion.div
                          animate={{ width: quickTotalDuration > 0 ? `${(quickPreviewTime / quickTotalDuration) * 100}%` : '0%' }}
                          className="h-full bg-gradient-to-r from-violet-500 to-purple-500 rounded-full"
                        />
                      </div>
                    </div>
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
                      <button onClick={() => setQuickPreviewTime(Math.max(0, quickPreviewTime - 5))} className="p-2 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/30 transition-colors">
                        <SkipBack className="w-4 h-4" />
                      </button>
                      <button onClick={() => setQuickIsPlaying(!quickIsPlaying)} className="p-3 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/30 transition-colors">
                        {quickIsPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                      </button>
                      <button onClick={() => setQuickPreviewTime(Math.min(quickTotalDuration, quickPreviewTime + 5))} className="p-2 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/30 transition-colors">
                        <SkipForward className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Timeline Strip */}
                  <div className="p-3 bg-gradient-to-r from-gray-50 to-slate-50 rounded-xl mb-5">
                    <div className="flex items-end gap-1 h-12">
                      {quickClips.map((clip) => {
                        const material = materials.find(m => m.id === clip.materialId)
                        const widthPercent = quickTotalDuration > 0 ? (clip.duration / quickTotalDuration) * 100 : 100 / quickClips.length
                        return (
                          <motion.div
                            key={clip.id}
                            initial={{ opacity: 0, scaleX: 0 }}
                            animate={{ opacity: 1, scaleX: 1 }}
                            style={{ width: `${widthPercent}%` }}
                            className="relative group"
                          >
                            <div className={`h-full rounded-lg bg-gradient-to-br ${material?.color || 'from-gray-400 to-slate-500'} flex items-center justify-center text-white text-[10px] font-medium shadow-md`}>
                              <span className="hidden group-hover:inline truncate px-1">{material?.title?.slice(0, 6) || '片段'}</span>
                            </div>
                          </motion.div>
                        )
                      })}
                      {quickClips.length === 0 && (
                        <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                          从素材库选择素材开始剪辑
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Clips List */}
                  <div className="space-y-2 max-h-[200px] overflow-y-auto">
                    <AnimatePresence>
                      {quickClips.map((clip, index) => {
                        const material = materials.find(m => m.id === clip.materialId)
                        return (
                          <motion.div
                            key={clip.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 10 }}
                            className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100/70 transition-colors group"
                          >
                            <div className="w-6 h-6 rounded-full bg-violet-100 text-violet-600 text-xs font-bold flex items-center justify-center">
                              {index + 1}
                            </div>
                            <div className={`w-10 h-8 rounded-lg flex items-center justify-center bg-gradient-to-br ${material?.color || 'from-gray-400 to-slate-500'}`}>
                              {getTypeIcon(material?.type || 'video')}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold truncate">{material?.title || '未知素材'}</p>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                value={clip.duration}
                                onChange={(e) => quickUpdateClipDuration(clip.id, parseInt(e.target.value) || 0)}
                                className="w-14 px-2 py-1 rounded-lg border border-gray-200 text-sm text-center focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
                                min="1"
                              />
                              <span className="text-xs text-gray-400">秒</span>
                            </div>
                            <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
                              <button onClick={() => quickMoveClip(clip.id, 'up')} disabled={index === 0} className="p-1 rounded hover:bg-white text-gray-400 hover:text-gray-600 disabled:opacity-30">
                                <ChevronLeft className="w-4 h-4 rotate-90" />
                              </button>
                              <button onClick={() => quickMoveClip(clip.id, 'down')} disabled={index === quickClips.length - 1} className="p-1 rounded hover:bg-white text-gray-400 hover:text-gray-600 disabled:opacity-30">
                                <ChevronRight className="w-4 h-4 rotate-90" />
                              </button>
                              <button onClick={() => quickRemoveClip(clip.id)} className="p-1 rounded hover:bg-white text-gray-400 hover:text-red-500">
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          </motion.div>
                        )
                      })}
                    </AnimatePresence>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 mt-5">
                    {quickComplete ? (
                      <>
                        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="flex-1 py-3 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white font-semibold flex items-center justify-center gap-2 shadow-lg shadow-violet-500/25">
                          <Download className="w-5 h-5" />
                          下载视频
                        </motion.button>
                        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={quickHandleReset} className="flex-1 py-3 rounded-xl bg-gray-100 text-gray-700 font-semibold flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors">
                          <RefreshCw className="w-5 h-5" />
                          重新剪辑
                        </motion.button>
                      </>
                    ) : quickIsGenerating ? (
                      <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} disabled className="flex-1 py-3 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white font-semibold flex items-center justify-center gap-2 shadow-lg shadow-violet-500/25 opacity-70">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        生成中 {Math.round(quickProgress)}%
                      </motion.button>
                    ) : (
                      <motion.button
                        whileHover={{ scale: 1.02, y: -2 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleQuickGenerate}
                        disabled={quickClips.length === 0}
                        className="flex-1 py-3 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white font-semibold flex items-center justify-center gap-2 shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Wand2 className="w-5 h-5" />
                        开始剪辑
                      </motion.button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right - Records & Tips */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="col-span-12 lg:col-span-4"
            >
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <History className="w-5 h-5 text-violet-600" />
                    <h2 className="font-semibold text-gray-900">生成记录</h2>
                  </div>
                </div>

                <div className="p-4 space-y-3 max-h-[400px] overflow-y-auto">
                  <AnimatePresence>
                    {records.map((record) => (
                      <motion.div
                        key={record.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer group"
                      >
                        <div className={`aspect-video rounded-lg mb-3 bg-gradient-to-br ${record.thumbnail} flex items-center justify-center`}>
                          <Film className="w-10 h-10 text-white/60" />
                        </div>
                        <h3 className="text-sm font-semibold text-gray-900 mb-1 truncate">{record.title}</h3>
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{record.duration}</span>
                          <span>{record.createdAt}</span>
                        </div>
                        <div className="flex gap-2 mt-3">
                          <button className="flex-1 py-2 rounded-lg bg-gradient-to-r from-violet-500 to-purple-600 text-white text-xs font-medium flex items-center justify-center gap-1">
                            <Download className="w-3 h-3" />
                            下载
                          </button>
                          <button className="p-2 rounded-lg bg-gray-200 text-gray-600 hover:bg-gray-300 transition-colors">
                            <RefreshCw className="w-4 h-4" />
                          </button>
                          <button className="p-2 rounded-lg bg-gray-200 text-gray-600 hover:bg-red-500 hover:text-white transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>

                  {records.length === 0 && (
                    <div className="text-center py-12 text-gray-400">
                      <History className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p className="text-sm">暂无生成记录</p>
                      <p className="text-xs mt-1">开始剪辑后将在此显示</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Tips */}
              <div className="bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl p-5 text-white shadow-lg mt-6">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-5 h-5" />
                  <span className="font-semibold">剪辑技巧</span>
                </div>
                <ul className="space-y-2 text-sm text-white/90">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>上传本地素材或从素材库导入</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>AI自动拼接生成原创视频</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>支持多种视频比例和风格</span>
                  </li>
                </ul>
              </div>
            </motion.div>

            {/* Material Selection Modal */}
            <AnimatePresence>
              {showMaterialModal && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                  onClick={() => setShowMaterialModal(false)}
                >
                  <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.95, opacity: 0 }}
                    className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[80vh] flex flex-col overflow-hidden"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {/* Modal Header */}
                    <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Layers3 className="w-5 h-5 text-violet-600" />
                        <h2 className="font-semibold text-gray-900">选择素材</h2>
                        <span className="ml-2 text-xs text-gray-400">({materials.length}个素材)</span>
                      </div>
                      <button
                        onClick={() => setShowMaterialModal(false)}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <X className="w-5 h-5 text-gray-500" />
                      </button>
                    </div>

                    {/* Modal Search & Filters */}
                    <div className="p-5 border-b border-gray-100">
                      <div className="flex gap-3">
                        <div className="relative flex-1">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <input
                            type="text"
                            placeholder="搜索素材..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 border border-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-300 transition-all"
                          />
                        </div>
                        <div className="flex gap-1.5">
                          {filters.map((filter) => (
                            <button
                              key={filter.id}
                              onClick={() => setActiveFilter(filter.id)}
                              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${activeFilter === filter.id ? 'bg-violet-100 text-violet-700' : 'text-gray-500 hover:bg-gray-100'}`}
                            >
                              <filter.icon className="w-4 h-4" />
                              {filter.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Modal Materials Grid */}
                    <div className="flex-1 overflow-y-auto p-5">
                      <motion.div
                        variants={staggerContainer}
                        initial="hidden"
                        animate="show"
                        className="grid grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3"
                      >
                        {filteredMaterials.map((material) => (
                          <motion.div
                            key={material.id}
                            variants={item}
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => toggleMaterial(material.id)}
                            className={`relative rounded-xl border-2 cursor-pointer transition-all overflow-hidden ${material.selected ? 'border-violet-500 shadow-lg shadow-violet-500/20' : 'border-gray-100 hover:border-gray-200'}`}
                          >
                            <div className={`aspect-square flex items-center justify-center relative bg-gradient-to-br ${material.color}`}>
                              <div className="text-white/80">{getTypeIcon(material.type)}</div>
                              {material.selected && (
                                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute top-1 right-1 w-5 h-5 bg-white rounded-full flex items-center justify-center shadow-md">
                                  <Check className="w-3 h-3 text-violet-600" />
                                </motion.div>
                              )}
                              {material.duration && (
                                <div className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 bg-black/50 backdrop-blur-sm rounded text-white text-[10px] font-medium">
                                  {material.duration}
                                </div>
                              )}
                            </div>
                            <div className="p-1.5 bg-white">
                              <p className="text-[10px] font-medium truncate text-center">{material.title}</p>
                            </div>
                          </motion.div>
                        ))}
                      </motion.div>

                      {filteredMaterials.length === 0 && (
                        <div className="text-center py-12 text-gray-400">
                          <FolderOpen className="w-12 h-12 mx-auto mb-3 opacity-50" />
                          <p className="text-sm">暂无素材</p>
                          <p className="text-xs mt-1">请先上传素材到素材库</p>
                        </div>
                      )}
                    </div>

                    {/* Modal Footer */}
                    <div className="p-5 border-t border-gray-100 flex items-center justify-between">
                      <div className="text-sm text-gray-500">
                        已选择 <span className="font-semibold text-violet-600">{materials.filter(m => m.selected).length}</span> 个素材
                      </div>
                      <div className="flex gap-3">
                        <button
                          onClick={() => {
                            setMaterials(prev => prev.map(m => ({ ...m, selected: false })))
                          }}
                          className="px-5 py-2.5 rounded-xl bg-gray-100 text-gray-700 font-medium hover:bg-gray-200 transition-colors"
                        >
                          取消选择
                        </button>
                        <button
                          onClick={() => {
                            const selected = materials.filter(m => m.selected)
                            if (selected.length === 0) return
                            const newLocalMaterials = selected.map((m) => ({
                              id: Date.now() + m.id,
                              file: null,
                              name: m.title,
                              type: m.type
                            }))
                            setLocalMaterials(prev => [...newLocalMaterials, ...prev])
                            setMaterials(prev => prev.map(m => ({ ...m, selected: false })))
                            setShowMaterialModal(false)
                          }}
                          disabled={!materials.some(m => m.selected)}
                          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white font-medium flex items-center gap-2 hover:shadow-lg hover:shadow-violet-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Check className="w-4 h-4" />
                          确定导入
                        </button>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ) : (
          /* ==================== 自定义剪辑模式 ==================== */
          <motion.div
            key="custom"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-12 gap-6"
          >
            {/* Left Column - Materials Library */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="col-span-12 lg:col-span-3"
            >
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                {/* Header */}
                <div className="p-5 border-b border-gray-100">
                  <div className="flex items-center gap-2 mb-4">
                    <FolderOpen className="w-5 h-5 text-violet-600" />
                    <h2 className="font-semibold text-gray-900">素材库</h2>
                    <span className="ml-auto text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                      {filteredMaterials.length}
                    </span>
                  </div>

                  {/* Search */}
                  <div className="relative mb-4">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="搜索素材..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 border border-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-300 transition-all"
                    />
                  </div>

                  {/* Filters */}
                  <div className="flex gap-1.5 mb-4">
                    {filters.map((filter) => (
                      <button
                        key={filter.id}
                        onClick={() => setActiveFilter(filter.id)}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${activeFilter === filter.id ? 'bg-violet-100 text-violet-700' : 'text-gray-500 hover:bg-gray-100'}`}
                      >
                        <filter.icon className="w-4 h-4" />
                        {filter.name}
                      </button>
                    ))}
                  </div>

                  {/* Upload and Import Buttons */}
                  <div className="flex gap-2">
                    <label className="flex-1 py-2.5 rounded-xl border-2 border-dashed border-gray-300 cursor-pointer transition-all hover:border-violet-400 hover:bg-violet-50/50 flex items-center justify-center gap-2">
                      <Upload className="w-4 h-4 text-gray-400" />
                      <span className="text-xs font-medium text-gray-600">上传素材</span>
                      <input
                        type="file"
                        multiple
                        accept="video/*,image/*,audio/*"
                        onChange={(e) => handleFileUpload(e.target.files, 'custom')}
                        className="hidden"
                      />
                    </label>
                    <button
                      onClick={() => setShowMaterialModal(true)}
                      className="flex-1 py-2.5 rounded-xl bg-gray-100 text-gray-700 font-medium flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors"
                    >
                      <Layers3 className="w-4 h-4" />
                      <span className="text-xs font-medium">从素材库</span>
                    </button>
                  </div>
                </div>

                {/* Materials Grid */}
                <div className="p-4 max-h-[400px] overflow-y-auto">
                  <motion.div
                    variants={staggerContainer}
                    initial="hidden"
                    animate="show"
                    className="grid grid-cols-4 gap-3"
                  >
                    {filteredMaterials.map((material) => (
                      <motion.div
                        key={material.id}
                        variants={item}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => toggleMaterial(material.id)}
                        className={`relative rounded-xl border-2 cursor-pointer transition-all overflow-hidden ${material.selected ? 'border-violet-500 shadow-lg shadow-violet-500/20' : 'border-gray-100 hover:border-gray-200'}`}
                      >
                        <div className={`aspect-square flex items-center justify-center relative bg-gradient-to-br ${material.color}`}>
                          <div className="text-white/80">{getTypeIcon(material.type)}</div>
                          {material.selected && (
                            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute top-1 right-1 w-5 h-5 bg-white rounded-full flex items-center justify-center shadow-md">
                              <Check className="w-3 h-3 text-violet-600" />
                            </motion.div>
                          )}
                          {material.duration && (
                            <div className="absolute bottom-1 left-1 px-1.5 py-0.5 bg-black/50 backdrop-blur-sm rounded text-white text-[10px] font-medium">
                              {material.duration}
                            </div>
                          )}
                        </div>
                        <div className="p-1.5 bg-white">
                          <p className="text-[10px] font-medium truncate text-center">{material.title}</p>
                        </div>
                      </motion.div>
                    ))}
                  </motion.div>

                  {filteredMaterials.length === 0 && (
                    <div className="text-center py-8 text-gray-400">
                      <FolderOpen className="w-10 h-10 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">暂无素材</p>
                      <p className="text-xs mt-1">上传素材或从素材库导入</p>
                    </div>
                  )}
                </div>

                {/* Add to Timeline Button */}
                <AnimatePresence>
                  {materials.some(m => m.selected) && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="p-4 border-t border-gray-100"
                    >
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={addToTimeline}
                        className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white font-semibold flex items-center justify-center gap-2 shadow-lg shadow-violet-500/25"
                      >
                        <Plus className="w-5 h-5" />
                        添加到时间线 ({materials.filter(m => m.selected).length})
                      </motion.button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>

            {/* Center Column - Timeline & Preview */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="col-span-12 lg:col-span-6"
            >
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                {/* Timeline Header */}
                <div className="p-5 border-b border-gray-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Film className="w-5 h-5 text-amber-500" />
                      <h2 className="font-semibold text-gray-900">剪辑区</h2>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg">
                        <Clock className="w-4 h-4 text-gray-500" />
                        <span className="text-gray-600">总时长:</span>
                        <span className="font-semibold text-violet-600">{formatTime(totalDuration)}</span>
                      </div>
                      <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg">
                        <Layers className="w-4 h-4 text-gray-500" />
                        <span className="text-gray-600">镜头:</span>
                        <span className="font-semibold text-violet-600">{clips.length}个</span>
                      </div>
                    </div>
                  </div>

                  {/* Timeline Strip */}
                  <div className="mt-4 p-3 bg-gradient-to-r from-gray-50 to-slate-50 rounded-xl">
                    <div className="flex items-end gap-1 h-14">
                      {clips.map((clip, index) => {
                        const material = materials.find(m => m.id === clip.materialId)
                        const widthPercent = (clip.duration / totalDuration) * 100
                        return (
                          <motion.div
                            key={clip.id}
                            initial={{ opacity: 0, scaleX: 0 }}
                            animate={{ opacity: 1, scaleX: 1 }}
                            transition={{ delay: index * 0.05 }}
                            style={{ width: `${widthPercent}%` }}
                            className="relative group"
                          >
                            <div className={`h-full rounded-lg bg-gradient-to-br ${material?.color || 'from-gray-400 to-slate-500'} flex items-center justify-center text-white text-[10px] font-medium shadow-md`}>
                              <span className="hidden group-hover:inline truncate px-1">{material?.title?.slice(0, 6) || '片段'}</span>
                            </div>
                            <div className="absolute -top-5 left-1/2 -translate-x-1/2 text-[10px] font-medium text-gray-500 bg-white px-1.5 py-0.5 rounded shadow-sm opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                              {clip.duration}s
                            </div>
                          </motion.div>
                        )
                      })}
                    </div>
                  </div>
                </div>

                {/* Preview Area */}
                <div className="p-5">
                  <div className={`rounded-xl overflow-hidden relative mb-4 ${aspectRatio === '9:16' ? 'aspect-[9/16] max-h-[350px] mx-auto' : aspectRatio === '1:1' ? 'aspect-square max-w-[280px] mx-auto' : 'aspect-video'}`}>
                    <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
                      <motion.div
                        animate={isPlaying ? { opacity: [0.3, 0.6, 0.3] } : { opacity: 0.5 }}
                        transition={{ duration: 2, repeat: isPlaying ? Infinity : 0 }}
                        className="text-center"
                      >
                        <Film className="w-16 h-16 text-white/40 mx-auto mb-2" />
                        <p className="text-white/50 text-sm">{isPlaying ? '正在播放...' : '点击播放预览'}</p>
                      </motion.div>

                      <div className="absolute bottom-3 left-3 right-3">
                        <div className="flex items-center justify-between text-white/70 text-xs mb-1.5">
                          <span className="font-mono">{formatTime(currentPreviewTime)}</span>
                          <span className="font-mono">{formatTime(totalDuration)}</span>
                        </div>
                        <div className="h-1 bg-white/20 rounded-full overflow-hidden">
                          <motion.div
                            animate={{ width: `${(currentPreviewTime / totalDuration) * 100}%` }}
                            className="h-full bg-gradient-to-r from-violet-500 to-purple-500 rounded-full"
                          />
                        </div>
                      </div>

                      <div className="absolute top-3 right-3 px-2 py-1 bg-black/40 backdrop-blur-sm rounded-lg text-white/80 text-xs font-medium">
                        {aspectRatio}
                      </div>
                    </div>

                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
                      <button onClick={() => setCurrentPreviewTime(Math.max(0, currentPreviewTime - 5))} className="p-2 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/30 transition-colors">
                        <SkipBack className="w-4 h-4" />
                      </button>
                      <button onClick={() => setIsPlaying(!isPlaying)} className="p-3 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/30 transition-colors">
                        {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                      </button>
                      <button onClick={() => setCurrentPreviewTime(Math.min(totalDuration, currentPreviewTime + 5))} className="p-2 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/30 transition-colors">
                        <SkipForward className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Clips List */}
                  <div className="space-y-2">
                    <AnimatePresence>
                      {clips.map((clip, index) => {
                        const material = materials.find(m => m.id === clip.materialId)
                        return (
                          <motion.div
                            key={clip.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 10 }}
                            transition={{ delay: index * 0.05 }}
                            className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl hover:bg-gray-100/80 transition-colors group"
                          >
                            <div className="w-6 h-6 rounded-full bg-violet-100 text-violet-600 text-xs font-bold flex items-center justify-center">
                              {index + 1}
                            </div>

                            <div className={`w-14 h-10 rounded-lg flex items-center justify-center bg-gradient-to-br ${material?.color || 'from-gray-400 to-slate-500'} shadow-sm`}>
                              {getTypeIcon(material?.type || 'video')}
                            </div>

                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold truncate">{material?.title || '未知素材'}</p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-xs text-violet-600 font-medium">镜头 {index + 1}</span>
                                <span className="text-xs text-gray-400">•</span>
                                <span className="text-xs text-gray-500">{material?.type === 'video' ? material.duration : '图片'}</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="text-xs text-gray-500">时长</span>
                              <input
                                type="number"
                                value={clip.duration}
                                onChange={(e) => updateClipDuration(clip.id, parseInt(e.target.value) || 0)}
                                className="w-16 px-2.5 py-1.5 rounded-lg border border-gray-200 text-sm text-center focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all"
                                min="1"
                              />
                              <span className="text-xs text-gray-500">秒</span>
                            </div>

                            <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
                              <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => moveClip(clip.id, 'up')} disabled={index === 0} className="p-2 rounded-lg hover:bg-white text-gray-400 hover:text-gray-600 disabled:opacity-30">
                                <ChevronLeft className="w-4 h-4 rotate-90" />
                              </motion.button>
                              <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => moveClip(clip.id, 'down')} disabled={index === clips.length - 1} className="p-2 rounded-lg hover:bg-white text-gray-400 hover:text-gray-600 disabled:opacity-30">
                                <ChevronRight className="w-4 h-4 rotate-90" />
                              </motion.button>
                              <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => removeClip(clip.id)} className="p-2 rounded-lg hover:bg-white text-gray-400 hover:text-red-500">
                                <X className="w-4 h-4" />
                              </motion.button>
                            </div>
                          </motion.div>
                        )
                      })}
                    </AnimatePresence>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 mt-5">
                    {generationComplete ? (
                      <>
                        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="flex-1 py-3 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white font-semibold flex items-center justify-center gap-2 shadow-lg shadow-violet-500/25">
                          <Download className="w-5 h-5" />
                          批量下载
                        </motion.button>
                        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleReset} className="flex-1 py-3 rounded-xl bg-gray-100 text-gray-700 font-semibold flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors">
                          <RefreshCw className="w-5 h-5" />
                          重新创建
                        </motion.button>
                      </>
                    ) : isGenerating ? (
                      <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} disabled className="flex-1 py-3 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white font-semibold flex items-center justify-center gap-2 shadow-lg shadow-violet-500/25 opacity-70">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        生成中 {Math.round(generationProgress)}%
                      </motion.button>
                    ) : (
                      <>
                        <motion.button whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }} onClick={handleGenerate} className="flex-1 py-3 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white font-semibold flex items-center justify-center gap-2 shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 transition-shadow">
                          <Zap className="w-5 h-5" />
                          批量生成 {batchCount} 个视频
                        </motion.button>
                        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="px-5 py-3 rounded-xl bg-gray-100 text-gray-700 font-medium flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors">
                          <Save className="w-5 h-5" />
                          保存
                        </motion.button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right Column - Settings */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="col-span-12 lg:col-span-3 space-y-6"
            >
              {/* Output Settings */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
              >
                <div className="p-5 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <Settings2 className="w-5 h-5 text-gray-600" />
                    <h2 className="font-semibold text-gray-900">配置区</h2>
                  </div>
                </div>

                <div className="p-5 space-y-5">
                  {/* Aspect Ratio */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2.5">画面比例</label>
                    <div className="grid grid-cols-3 gap-2">
                      {aspectRatios.map((ratio) => (
                        <button
                          key={ratio.id}
                          onClick={() => setAspectRatio(ratio.id)}
                          className={`p-3 rounded-xl border-2 text-center transition-all ${aspectRatio === ratio.id ? 'border-violet-500 bg-violet-50' : 'border-gray-100 hover:border-gray-200'}`}
                        >
                          <ratio.icon className={`w-5 h-5 mx-auto mb-1 ${aspectRatio === ratio.id ? 'text-violet-600' : 'text-gray-400'}`} />
                          <span className="text-xs font-medium">{ratio.name.split(' ')[0]}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Style */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2.5">视频风格</label>
                    <div className="space-y-2">
                      {stylePresets.map((style) => (
                        <button
                          key={style.id}
                          onClick={() => setSelectedStyle(style.id)}
                          className={`w-full p-3 rounded-xl border-2 cursor-pointer transition-all flex items-center gap-3 ${selectedStyle === style.id ? 'border-violet-500 bg-violet-50' : 'border-gray-100 hover:border-gray-200'}`}
                        >
                          <div className="w-5 h-5 rounded-full shadow-sm" style={{ backgroundColor: style.color }} />
                          <div className="flex-1 text-left">
                            <span className="text-sm font-medium block">{style.name}</span>
                          </div>
                          {selectedStyle === style.id && <Check className="w-4 h-4 text-violet-600" />}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Transition */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2.5">转场效果</label>
                    <div className="grid grid-cols-2 gap-2">
                      {clipStyles.map((style) => (
                        <button
                          key={style.id}
                          onClick={() => setSelectedTransition(style.id)}
                          className={`p-3 rounded-xl border-2 text-center transition-all ${selectedTransition === style.id ? 'border-violet-500 bg-violet-50' : 'border-gray-100 hover:border-gray-200'}`}
                        >
                          <style.icon className={`w-5 h-5 mx-auto mb-1 ${selectedTransition === style.id ? 'text-violet-600' : 'text-gray-400'}`} />
                          <span className="text-xs font-medium">{style.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Output Format */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2.5">输出格式</label>
                    <div className="flex gap-2">
                      {['mp4', 'mov', 'avi'].map((format) => (
                        <button
                          key={format}
                          onClick={() => setOutputFormat(format)}
                          className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all uppercase ${outputFormat === format ? 'bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                        >
                          {format}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Generation Complete Stats */}
              <AnimatePresence>
                {generationComplete && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5"
                  >
                    <h3 className="font-semibold text-gray-900 mb-4 text-center">生成完成</h3>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center">
                        <p className="text-2xl font-bold text-violet-600">{batchCount}</p>
                        <p className="text-xs text-gray-500">生成数量</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-emerald-600">100%</p>
                        <p className="text-xs text-gray-500">成功率</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-blue-600">~{Math.round(totalDuration * batchCount / 60)}m</p>
                        <p className="text-xs text-gray-500">总时长</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Tips */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl p-5 text-white shadow-lg"
              >
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-5 h-5" />
                  <span className="font-semibold">剪辑技巧</span>
                </div>
                <ul className="space-y-2 text-sm text-white/90">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>选择多个视频素材实现自动拼接</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>工厂模式可一键生成百量级视频</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>AI会自动去除重复确保原创性</span>
                  </li>
                </ul>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
