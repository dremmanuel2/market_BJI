'use client'

import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useState, useRef } from 'react'
import {
  Video,
  Wand2,
  Sparkles,
  Download,
  Loader2,
  Clock,
  Check,
  X,
  Trash2,
  History,
  Eye,
  Upload,
  Image as ImageIcon,
  Play,
  Square,
  Smartphone,
  Monitor,
  Copy as CopyIcon,
  CheckCheck,
  Film,
  Camera,
  Zap,
  Settings2,
  FileVideo,
  Layers,
  RefreshCw,
  MoreVertical,
  Share2,
  Scissors,
  Type,
  Music,
  Gauge
} from 'lucide-react'

// Mock generated videos
const mockGeneratedVideos = [
  { id: 1, title: '产品展示视频_001', prompt: '精美产品展示，简约背景，专业光线', duration: '10秒', style: '产品展示', createdAt: '2026-04-01 10:30', color: 'from-violet-500 to-purple-500', views: 1256 },
  { id: 2, title: '品牌故事短片_002', prompt: '温暖品牌故事，自然光线，情感真挚', duration: '30秒', style: '品牌故事', createdAt: '2026-04-01 09:15', color: 'from-blue-500 to-cyan-500', views: 892 },
  { id: 3, title: '教程演示_003', prompt: '清晰教程演示，步骤展示', duration: '60秒', style: '教程演示', createdAt: '2026-03-31 16:40', color: 'from-emerald-500 to-teal-500', views: 2341 },
]

const videoStyles = [
  { id: 'product', name: '产品展示', color: '#8B5CF6', desc: '精美产品展示，专业光线', gradient: 'from-violet-500 to-purple-500', icon: Package },
  { id: 'brand', name: '品牌故事', color: '#EC4899', desc: '情感真挚，温暖自然', gradient: 'from-pink-500 to-rose-500', icon: Film },
  { id: 'tutorial', name: '教程演示', color: '#3B82F6', desc: '清晰易懂，步骤分明', gradient: 'from-blue-500 to-cyan-500', icon: Scissors },
  { id: 'lifestyle', name: '生活方式', color: '#F59E0B', desc: '时尚潮流，生活气息', gradient: 'from-amber-500 to-orange-500', icon: Camera },
  { id: 'abstract', name: '抽象艺术', color: '#10B981', desc: '艺术创意，视觉冲击', gradient: 'from-emerald-500 to-teal-500', icon: Sparkles },
]

const durationPresets = [
  { id: '5', name: '5秒', desc: '短视频', icon: Square },
  { id: '10', name: '10秒', desc: '标准视频', icon: Play },
  { id: '30', name: '30秒', desc: '中视频', icon: Layers },
  { id: '60', name: '60秒', desc: '长视频', icon: FileVideo },
  { id: 'custom', name: '自定义', desc: '自定义时长', icon: Settings2 },
]

const aspectRatios = [
  { id: '16:9', name: '横屏 16:9', icon: Monitor, desc: 'B站/YouTube' },
  { id: '9:16', name: '竖屏 9:16', icon: Smartphone, desc: '抖音/快手' },
  { id: '1:1', name: '方形 1:1', icon: Square, desc: '小红书/INS' },
]

const quickPrompts = [
  '精美产品展示，简约白色背景，专业光线，高品质',
  '时尚生活方式场景，自然光线，活力动感',
  '品牌故事，温暖情感，自然流露',
  '科技感产品展示，蓝色光效，未来感',
  '美食制作过程，诱人特写，暖色调',
]

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
}

const item = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0 }
}

// Simple placeholder icon component for Package
function Package({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16.5 9.4l-9-5.19M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
      <polyline points="3.27,6.96 12,12.01 20.73,6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  )
}

export default function VideoGeneration() {
  const [prompt, setPrompt] = useState('')
  const [negativePrompt, setNegativePrompt] = useState('')
  const [selectedStyle, setSelectedStyle] = useState('product')
  const [aspectRatio, setAspectRatio] = useState('16:9')
  const [duration, setDuration] = useState('10')
  const [customDuration, setCustomDuration] = useState(30)
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationProgress, setGenerationProgress] = useState(0)
  const [generatedVideos, setGeneratedVideos] = useState(mockGeneratedVideos)
  const [showHistory, setShowHistory] = useState(false)
  const [copiedId, setCopiedId] = useState<number | null>(null)
  const [generationComplete, setGenerationComplete] = useState(false)
  const [selectedVideo, setSelectedVideo] = useState<number | null>(null)
  const [referenceImage, setReferenceImage] = useState<File | null>(null)
  const [referenceImagePreview, setReferenceImagePreview] = useState<string | null>(null)
  const [showAdvanced, setShowAdvanced] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Handle reference image upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setReferenceImage(file)
      const reader = new FileReader()
      reader.onload = (event) => {
        setReferenceImagePreview(event.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const removeReferenceImage = () => {
    setReferenceImage(null)
    setReferenceImagePreview(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // Handle generation
  const handleGenerate = () => {
    if (!prompt.trim()) return
    setIsGenerating(true)
    setGenerationProgress(0)
    setGenerationComplete(false)

    const interval = setInterval(() => {
      setGenerationProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval)
          setIsGenerating(false)
          setGenerationComplete(true)

          // Add new generated video
          const newVideo = {
            id: Date.now(),
            title: `视频_${String(Date.now()).slice(-6)}`,
            prompt: prompt,
            duration: duration === 'custom' ? `${customDuration}秒` : `${duration}秒`,
            style: videoStyles.find(s => s.id === selectedStyle)?.name || '默认',
            createdAt: new Date().toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(/\//g, '-'),
            color: videoStyles.find(s => s.id === selectedStyle)?.gradient || 'from-violet-500 to-purple-500',
            views: 0
          }
          setGeneratedVideos(prev => [newVideo, ...prev])
          return 100
        }
        return Math.min(prev + Math.random() * 5, 100)
      })
    }, 300)
  }

  // Quick prompt fill
  const fillQuickPrompt = (quickPrompt: string) => {
    setPrompt(quickPrompt)
  }

  // Copy prompt
  const copyPrompt = (id: number, text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  // Delete video
  const deleteVideo = (id: number) => {
    setGeneratedVideos(prev => prev.filter(v => v.id !== id))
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
                    <h2 className="font-semibold text-gray-900">生成记录</h2>
                    <span className="ml-2 text-xs text-gray-400">({generatedVideos.length}个视频)</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setShowHistory(false)}
                      className="px-4 py-2 rounded-xl bg-violet-100 text-violet-700 text-sm font-medium hover:bg-violet-200 transition-colors"
                    >
                      返回创作
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-5">
                <motion.div
                  variants={staggerContainer}
                  initial="hidden"
                  animate="show"
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
                >
                  {generatedVideos.map((video) => (
                    <motion.div
                      key={video.id}
                      variants={item}
                      whileHover={{ y: -4, scale: 1.02 }}
                      className="relative group rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-lg transition-all"
                    >
                      <div className={`aspect-video bg-gradient-to-br ${video.color} flex items-center justify-center relative`}>
                        <Film className="w-12 h-12 text-white/60" />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                          <div className="opacity-0 group-hover:opacity-100 flex items-center gap-2 transition-opacity">
                            <button
                              onClick={() => setSelectedVideo(video.id)}
                              className="p-2 bg-white/90 backdrop-blur-sm rounded-full text-gray-700 hover:bg-white transition-colors"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button className="p-2 bg-white/90 backdrop-blur-sm rounded-full text-gray-700 hover:bg-white transition-colors">
                              <Download className="w-4 h-4" />
                            </button>
                            <button className="p-2 bg-white/90 backdrop-blur-sm rounded-full text-gray-700 hover:bg-white transition-colors">
                              <Share2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        {/* Duration badge */}
                        <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/50 backdrop-blur-sm rounded text-white text-xs font-medium">
                          {video.duration}
                        </div>
                        {/* Play icon overlay */}
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="w-14 h-14 rounded-full bg-white/30 backdrop-blur-sm flex items-center justify-center">
                            <Play className="w-6 h-6 text-white ml-1" />
                          </div>
                        </div>
                        <button
                          onClick={() => deleteVideo(video.id)}
                          className="absolute top-2 right-2 p-1.5 bg-red-500/80 backdrop-blur-sm rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="p-4 bg-white">
                        <h3 className="text-sm font-semibold text-gray-900 truncate">{video.title}</h3>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-xs text-violet-600 font-medium">{video.style}</span>
                          <div className="flex items-center gap-2 text-xs text-gray-400">
                            <Eye className="w-3 h-3" />
                            <span>{video.views}</span>
                          </div>
                        </div>
                        <div className="text-xs text-gray-400 mt-1">{video.createdAt}</div>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>

                {generatedVideos.length === 0 && (
                  <div className="text-center py-16 text-gray-400">
                    <Video className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p className="text-lg font-medium">暂无生成记录</p>
                    <p className="text-sm mt-1">开始生成视频后将显示在这里</p>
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
            {/* Left - Main Generation Panel */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="col-span-12 lg:col-span-8 flex flex-col gap-6"
            >
              {/* Prompt Input Card */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-violet-600" />
                    <h2 className="font-semibold text-gray-900">视频描述</h2>
                    <span className="text-xs text-gray-400 ml-2">描述你想要的视频场景、动作、氛围</span>
                  </div>
                </div>
                <div className="p-5">
                  {/* Main Prompt */}
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">正向提示词</label>
                    <div className="relative">
                      <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="描述视频内容，如：一位年轻女性在咖啡厅内，阳光透过窗户洒在她身上，她正在阅读一本书，氛围温馨宁静..."
                        className="w-full h-32 p-4 rounded-xl bg-gray-50 border border-gray-100 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-300 transition-all"
                      />
                      <div className="absolute bottom-3 right-3 flex items-center gap-2">
                        {prompt && (
                          <button
                            onClick={() => setPrompt('')}
                            className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => prompt && copyPrompt(0, prompt)}
                          className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                        >
                          {copiedId === 0 ? <CheckCheck className="w-4 h-4 text-green-500" /> : <CopyIcon className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Reference Image Upload */}
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      参考图片 <span className="text-gray-400 font-normal">(可选)</span>
                    </label>
                    {referenceImagePreview ? (
                      <div className="relative inline-block">
                        <img
                          src={referenceImagePreview}
                          alt="参考图片"
                          className="w-32 h-32 object-cover rounded-xl border border-gray-200"
                        />
                        <button
                          onClick={removeReferenceImage}
                          className="absolute -top-2 -right-2 p-1.5 bg-red-500 rounded-full text-white hover:bg-red-600 transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                        <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/50 backdrop-blur-sm rounded text-white text-xs">
                          {referenceImage?.name.slice(0, 10)}...
                        </div>
                      </div>
                    ) : (
                      <div
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full h-24 rounded-xl border-2 border-dashed border-gray-200 hover:border-violet-300 hover:bg-violet-50/50 transition-all cursor-pointer flex items-center justify-center gap-3"
                      >
                        <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
                          <Upload className="w-5 h-5 text-gray-400" />
                        </div>
                        <div className="text-left">
                          <p className="text-sm font-medium text-gray-700">点击上传参考图片</p>
                          <p className="text-xs text-gray-400">支持 JPG、PNG，建议尺寸 1024x1024</p>
                        </div>
                      </div>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </div>

                  {/* Negative Prompt */}
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      负向提示词 <span className="text-gray-400 font-normal">(可选)</span>
                    </label>
                    <input
                      type="text"
                      value={negativePrompt}
                      onChange={(e) => setNegativePrompt(e.target.value)}
                      placeholder="不希望出现的元素，如：模糊、抖动、变形、低质量..."
                      className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-300 transition-all"
                    />
                  </div>

                  {/* Quick Prompts */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">快捷提示词</label>
                    <div className="flex flex-wrap gap-2">
                      {quickPrompts.map((qp, idx) => (
                        <button
                          key={idx}
                          onClick={() => fillQuickPrompt(qp)}
                          className="px-3 py-1.5 rounded-lg bg-gray-100 text-gray-600 text-xs hover:bg-violet-100 hover:text-violet-700 transition-colors flex items-center gap-1"
                        >
                          <Zap className="w-3 h-3" />
                          {qp.slice(0, 15)}...
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Style & Settings Card */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-gray-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Palette className="w-5 h-5 text-violet-600" />
                      <h2 className="font-semibold text-gray-900">风格与设置</h2>
                    </div>
                    <button
                      onClick={() => setShowAdvanced(!showAdvanced)}
                      className="text-xs text-violet-600 hover:text-violet-700 font-medium flex items-center gap-1"
                    >
                      <Settings2 className="w-3 h-3" />
                      {showAdvanced ? '收起高级' : '展开高级'}
                    </button>
                  </div>
                </div>
                <div className="p-5 space-y-5">
                  {/* Video Style Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">视频风格</label>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                      {videoStyles.map((style) => (
                        <button
                          key={style.id}
                          onClick={() => setSelectedStyle(style.id)}
                          className={`p-3 rounded-xl border-2 text-center transition-all ${
                            selectedStyle === style.id
                              ? 'border-violet-500 bg-violet-50'
                              : 'border-gray-100 hover:border-gray-200'
                          }`}
                        >
                          <div className={`w-8 h-8 rounded-lg mx-auto mb-2 bg-gradient-to-br ${style.gradient} flex items-center justify-center`}>
                            <style.icon className="w-4 h-4 text-white" />
                          </div>
                          <span className="text-xs font-medium block">{style.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Duration Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">视频时长</label>
                    <div className="grid grid-cols-5 gap-3">
                      {durationPresets.map((d) => (
                        <button
                          key={d.id}
                          onClick={() => setDuration(d.id)}
                          className={`p-3 rounded-xl border-2 text-center transition-all ${
                            duration === d.id
                              ? 'border-violet-500 bg-violet-50'
                              : 'border-gray-100 hover:border-gray-200'
                          }`}
                        >
                          <d.icon className={`w-5 h-5 mx-auto mb-1 ${duration === d.id ? 'text-violet-600' : 'text-gray-400'}`} />
                          <span className="text-xs font-medium block">{d.name}</span>
                          <span className="text-[10px] text-gray-400">{d.desc}</span>
                        </button>
                      ))}
                    </div>
                    {duration === 'custom' && (
                      <div className="mt-3 flex items-center gap-4">
                        <input
                          type="range"
                          min="5"
                          max="180"
                          value={customDuration}
                          onChange={(e) => setCustomDuration(parseInt(e.target.value))}
                          className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-violet-500"
                        />
                        <div className="w-24 flex items-center justify-center gap-2 px-3 py-2 bg-gray-50 rounded-lg">
                          <Clock className="w-4 h-4 text-violet-600" />
                          <span className="text-lg font-bold text-violet-600">{customDuration}</span>
                          <span className="text-xs text-gray-400">秒</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Aspect Ratio */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">画面比例</label>
                    <div className="grid grid-cols-3 gap-3">
                      {aspectRatios.map((ratio) => (
                        <button
                          key={ratio.id}
                          onClick={() => setAspectRatio(ratio.id)}
                          className={`p-3 rounded-xl border-2 text-center transition-all ${
                            aspectRatio === ratio.id
                              ? 'border-violet-500 bg-violet-50'
                              : 'border-gray-100 hover:border-gray-200'
                          }`}
                        >
                          <ratio.icon className={`w-5 h-5 mx-auto mb-1 ${aspectRatio === ratio.id ? 'text-violet-600' : 'text-gray-400'}`} />
                          <span className="text-xs font-medium block">{ratio.name.split(' ')[0]}</span>
                          <span className="text-[10px] text-gray-400">{ratio.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Advanced Settings */}
                  <AnimatePresence>
                    {showAdvanced && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="pt-5 border-t border-gray-100 space-y-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Gauge className="w-4 h-4 text-gray-500" />
                              <span className="text-sm font-medium text-gray-700">生成质量</span>
                            </div>
                            <div className="flex bg-gray-100 rounded-xl p-1">
                              {['快速', '标准', '高质量'].map((q, idx) => (
                                <button
                                  key={q}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                                    idx === 1 ? 'bg-white shadow-sm text-gray-900' : 'text-gray-600 hover:text-gray-900'
                                  }`}
                                >
                                  {q}
                                </button>
                              ))}
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Type className="w-4 h-4 text-gray-500" />
                              <span className="text-sm font-medium text-gray-700">运镜方式</span>
                            </div>
                            <select className="px-3 py-2 rounded-xl bg-gray-50 border border-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20">
                              <option>自动</option>
                              <option>推近</option>
                              <option>拉远</option>
                              <option>平移</option>
                              <option>环绕</option>
                            </select>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Music className="w-4 h-4 text-gray-500" />
                              <span className="text-sm font-medium text-gray-700">背景音乐</span>
                            </div>
                            <select className="px-3 py-2 rounded-xl bg-gray-50 border border-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20">
                              <option>自动匹配</option>
                              <option>无音乐</option>
                              <option>轻音乐</option>
                              <option>动感音乐</option>
                              <option>上传音乐</option>
                            </select>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Generate Button */}
              <motion.button
                whileHover={{ scale: 1.01, y: -2 }}
                whileTap={{ scale: 0.99 }}
                onClick={handleGenerate}
                disabled={!prompt.trim() || isGenerating}
                className={`w-full py-4 rounded-2xl font-semibold flex items-center justify-center gap-3 shadow-lg transition-all ${
                  !prompt.trim() || isGenerating
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed shadow-none'
                    : 'bg-gradient-to-r from-violet-500 to-purple-600 text-white hover:shadow-violet-500/40'
                }`}
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    正在生成... {Math.round(generationProgress)}%
                  </>
                ) : (
                  <>
                    <Wand2 className="w-5 h-5" />
                    开始生成视频
                  </>
                )}
              </motion.button>

              {/* Generation Progress */}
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
                        <span className="text-sm text-gray-600">生成进度</span>
                        <span className="text-sm font-medium text-violet-600">{Math.round(generationProgress)}%</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${generationProgress}%` }}
                          className="h-full bg-gradient-to-r from-violet-500 to-purple-500 rounded-full"
                        />
                      </div>
                      <div className="mt-2 flex items-center justify-between text-xs text-gray-400">
                        <span className="flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />
                          AI 正在理解场景描述...
                        </span>
                        <span>预计剩余 {Math.max(0, Math.round((100 - generationProgress) / 3))} 秒</span>
                      </div>
                      {/* Generation stages */}
                      <div className="mt-3 grid grid-cols-4 gap-2">
                        {[
                          { label: '场景理解', progress: Math.min(generationProgress, 25) },
                          { label: '画面生成', progress: Math.max(0, Math.min(generationProgress - 25, 35)) },
                          { label: '动作合成', progress: Math.max(0, Math.min(generationProgress - 60, 25)) },
                          { label: '音频匹配', progress: Math.max(0, generationProgress - 85) },
                        ].map((stage, idx) => (
                          <div key={idx} className="text-center">
                            <div className="h-1 bg-gray-200 rounded-full overflow-hidden mb-1">
                              <div
                                className="h-full bg-violet-500 rounded-full transition-all"
                                style={{ width: `${stage.progress}%` }}
                              />
                            </div>
                            <span className="text-[10px] text-gray-500">{stage.label}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Generated Preview */}
              <AnimatePresence>
                {generationComplete && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-6 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
                  >
                    <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Check className="w-5 h-5 text-emerald-500" />
                        <h2 className="font-semibold text-gray-900">生成完成</h2>
                      </div>
                      <button
                        onClick={() => setGeneratedVideos(prev => prev.slice(1))}
                        className="text-sm text-gray-500 hover:text-gray-700"
                      >
                        清除预览
                      </button>
                    </div>
                    <div className="p-5">
                      <div className="aspect-video rounded-xl bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center relative overflow-hidden">
                        <Film className="w-16 h-16 text-white/60" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-16 h-16 rounded-full bg-white/30 backdrop-blur-sm flex items-center justify-center cursor-pointer hover:bg-white/40 transition-colors">
                            <Play className="w-8 h-8 text-white ml-1" />
                          </div>
                        </div>
                        {/* Duration badge */}
                        <div className="absolute bottom-4 right-4 px-3 py-1.5 bg-black/50 backdrop-blur-sm rounded text-white text-sm font-medium">
                          {duration === 'custom' ? `${customDuration}秒` : `${duration}秒`}
                        </div>
                        {/* Hover overlay */}
                        <div className="absolute inset-0 bg-black/0 hover:bg-black/20 transition-colors flex items-center justify-center">
                          <div className="flex items-center gap-3 opacity-0 hover:opacity-100 transition-opacity">
                            <button className="p-2.5 bg-white/90 backdrop-blur-sm rounded-full text-gray-700 hover:bg-white">
                              <Eye className="w-5 h-5" />
                            </button>
                            <button className="p-2.5 bg-white/90 backdrop-blur-sm rounded-full text-gray-700 hover:bg-white">
                              <Download className="w-5 h-5" />
                            </button>
                            <button className="p-2.5 bg-white/90 backdrop-blur-sm rounded-full text-gray-700 hover:bg-white">
                              <Share2 className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                      </div>
                      <div className="mt-4 flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold text-gray-900">{generatedVideos[0]?.title}</h3>
                          <p className="text-sm text-gray-500 mt-1">{generatedVideos[0]?.style} · {generatedVideos[0]?.duration}</p>
                        </div>
                        <div className="flex gap-2">
                          <button className="px-4 py-2 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white font-medium flex items-center gap-2 hover:shadow-lg transition-shadow">
                            <Scissors className="w-4 h-4" />
                            进入剪辑
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Right - Tips & Recent */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="col-span-12 lg:col-span-4 flex flex-col gap-6"
            >
              {/* Generation Tips */}
              <div className="bg-gradient-to-br from-violet-500/10 to-purple-500/10 rounded-2xl border border-violet-100 p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles className="w-5 h-5 text-violet-600" />
                  <h2 className="font-semibold text-gray-900">生成技巧</h2>
                </div>
                <div className="space-y-3">
                  {([
                    { icon: Type as React.ComponentType<{ className?: string }>, text: '描述越具体，生成效果越好' },
                    { icon: ImageIcon as React.ComponentType<{ className?: string }>, text: '上传参考图片可提高一致性' },
                    { icon: Clock as React.ComponentType<{ className?: string }>, text: '5-10秒适合短视频，30秒+适合完整内容' },
                    { icon: Monitor as React.ComponentType<{ className?: string }>, text: '根据发布平台选择合适的画面比例' },
                  ] as const).map((tip, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-lg bg-violet-100 flex items-center justify-center flex-shrink-0">
                        <tip.icon className="w-3 h-3 text-violet-600" />
                      </div>
                      <p className="text-xs text-gray-600">{tip.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Generations */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-gray-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Clock className="w-5 h-5 text-violet-600" />
                      <h2 className="font-semibold text-gray-900">最近生成</h2>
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
                  {generatedVideos.slice(0, 3).map((video) => (
                    <motion.div
                      key={video.id}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer group"
                    >
                      <div className={`w-14 h-14 rounded-lg bg-gradient-to-br ${video.color} flex items-center justify-center flex-shrink-0 relative`}>
                        <Film className="w-6 h-6 text-white/70" />
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <Play className="w-5 h-5 text-white ml-0.5" />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-semibold text-gray-900 truncate">{video.title}</h3>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-violet-600">{video.style}</span>
                          <span className="text-xs text-gray-400">·</span>
                          <span className="text-xs text-gray-400">{video.duration}</span>
                        </div>
                      </div>
                      <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
                        <button className="p-1.5 rounded-lg hover:bg-white text-gray-400 hover:text-gray-600">
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    </motion.div>
                  ))}

                  {generatedVideos.length === 0 && (
                    <div className="text-center py-8 text-gray-400">
                      <Video className="w-10 h-10 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">暂无生成记录</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Style Preview */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden p-5 flex flex-col">
                <div className="flex items-center gap-2 mb-4">
                  <Palette className="w-5 h-5 text-violet-600" />
                  <h2 className="font-semibold text-gray-900">当前风格预览</h2>
                </div>
                <div className={`aspect-video rounded-xl bg-gradient-to-br ${videoStyles.find(s => s.id === selectedStyle)?.gradient || 'from-violet-500 to-purple-500'} flex items-center justify-center mb-4 relative overflow-hidden`}>
                  <div className="text-center text-white/90">
                    <Film className="w-10 h-10 mx-auto mb-1 opacity-70" />
                    <p className="text-xs font-medium">{videoStyles.find(s => s.id === selectedStyle)?.name}</p>
                  </div>
                  {/* Duration badge */}
                  <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/30 backdrop-blur-sm rounded text-white text-xs">
                    {duration === 'custom' ? `${customDuration}秒` : `${duration}秒`}
                  </div>
                </div>
                <p className="text-sm text-gray-600 text-center">
                  {videoStyles.find(s => s.id === selectedStyle)?.desc}
                </p>
              </div>

              {/* Quick Stats */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                <h2 className="font-semibold text-gray-900 mb-4">本月生成统计</h2>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-violet-50 text-center">
                    <div className="text-2xl font-bold text-violet-600">{generatedVideos.length + 156}</div>
                    <div className="text-xs text-gray-500">生成视频</div>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-50 text-center">
                    <div className="text-2xl font-bold text-emerald-600">98%</div>
                    <div className="text-xs text-gray-500">成功率</div>
                  </div>
                  <div className="p-3 rounded-xl bg-blue-50 text-center">
                    <div className="text-2xl font-bold text-blue-600">2.3K</div>
                    <div className="text-xs text-gray-500">累计播放</div>
                  </div>
                  <div className="p-3 rounded-xl bg-amber-50 text-center">
                    <div className="text-2xl font-bold text-amber-600">45</div>
                    <div className="text-xs text-gray-500">节省小时</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Video Detail Modal */}
      <AnimatePresence>
        {selectedVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedVideo(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {(() => {
                const video = generatedVideos.find(v => v.id === selectedVideo)
                if (!video) return null
                return (
                  <>
                    <div className={`aspect-video bg-gradient-to-br ${video.color} flex items-center justify-center relative`}>
                      <Film className="w-24 h-24 text-white/60" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-20 h-20 rounded-full bg-white/30 backdrop-blur-sm flex items-center justify-center cursor-pointer hover:bg-white/40 transition-colors">
                          <Play className="w-10 h-10 text-white ml-1" />
                        </div>
                      </div>
                      <button
                        onClick={() => setSelectedVideo(null)}
                        className="absolute top-4 right-4 p-2 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </button>
                      {/* Duration badge */}
                      <div className="absolute bottom-4 right-4 px-3 py-1.5 bg-black/50 backdrop-blur-sm rounded text-white text-sm">
                        {video.duration}
                      </div>
                    </div>
                    <div className="p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{video.title}</h3>
                      <div className="space-y-2 text-sm text-gray-600 mb-4">
                        <div className="flex items-center gap-2">
                          <span className="text-gray-400">风格:</span>
                          <span className="text-violet-600 font-medium">{video.style}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-gray-400">时长:</span>
                          <span>{video.duration}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-gray-400">生成时间:</span>
                          <span>{video.createdAt}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-gray-400">播放量:</span>
                          <span className="flex items-center gap-1">
                            <Eye className="w-4 h-4" />
                            {video.views}
                          </span>
                        </div>
                      </div>
                      <div className="bg-gray-50 rounded-xl p-3 mb-4">
                        <p className="text-xs text-gray-500 mb-1">提示词</p>
                        <p className="text-sm text-gray-700">{video.prompt}</p>
                      </div>
                      <div className="flex gap-3">
                        <button className="flex-1 py-3 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white font-semibold flex items-center justify-center gap-2">
                          <Download className="w-5 h-5" />
                          下载视频
                        </button>
                        <button className="px-5 py-3 rounded-xl bg-gray-100 text-gray-700 font-medium flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors">
                          <Share2 className="w-5 h-5" />
                          分享
                        </button>
                        <button
                          onClick={() => copyPrompt(video.id, video.prompt)}
                          className="px-5 py-3 rounded-xl bg-gray-100 text-gray-700 font-medium flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors"
                        >
                          {copiedId === video.id ? <CheckCheck className="w-5 h-5 text-green-500" /> : <CopyIcon className="w-5 h-5" />}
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
    </motion.div>
  )
}

// Missing icon component
function Palette({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
      <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
      <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
      <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.555C21.965 6.012 17.461 2 12 2z" />
    </svg>
  )
}
