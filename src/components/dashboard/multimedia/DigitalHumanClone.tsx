'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState, useMemo } from 'react'
import {
  User,
  Mic,
  Play,
  Download,
  Loader2,
  Check,
  X,
  RefreshCw,
  Wand2,
  Layers,
  Monitor,
  Smartphone,
  Square,
  ChevronRight,
  ChevronLeft,
  Video,
  Mic2,
  Library,
  CheckCircle,
  Layers3,
  Music,
  ImagePlus,
  Feather,
  Upload
} from 'lucide-react'

// Steps for the flow
const STEPS = [
  { id: 1, title: '选择形象', icon: User },
  { id: 2, title: '选择音色', icon: Mic },
  { id: 3, title: '生成视频', icon: Video },
]

// Avatar library presets
const avatarLibrary = [
  { id: 'avatar-1', name: '知性女主持', desc: '专业大方', avatar: '👩‍💼', gradient: 'from-rose-400 to-pink-500' },
  { id: 'avatar-2', name: '阳光男主播', desc: '活力满满', avatar: '👨‍💼', gradient: 'from-blue-400 to-indigo-500' },
  { id: 'avatar-3', name: '甜美小姐姐', desc: '亲切可人', avatar: '👩‍🎨', gradient: 'from-purple-400 to-violet-500' },
  { id: 'avatar-4', name: '商务精英', desc: '沉稳干练', avatar: '👨‍💻', gradient: 'from-slate-400 to-gray-600' },
  { id: 'avatar-5', name: '邻家女孩', desc: '清新自然', avatar: '👩‍🦰', gradient: 'from-amber-400 to-orange-500' },
  { id: 'avatar-6', name: '帅气小哥哥', desc: '阳光帅气', avatar: '👨‍🦱', gradient: 'from-emerald-400 to-teal-500' },
]

// Voice library for popup selection
const voiceLibraryFull = [
  { id: 'voice-1', name: '新闻主播', desc: '央视标准腔', avatar: '🎙️', gradient: 'from-blue-400 to-indigo-500' },
  { id: 'voice-2', name: '情感电台', desc: '温柔治愈系', avatar: '🎧', gradient: 'from-pink-400 to-rose-500' },
  { id: 'voice-3', name: '知识科普', desc: '清晰专业', avatar: '📚', gradient: 'from-emerald-400 to-teal-500' },
  { id: 'voice-4', name: '搞笑娱乐', desc: '活泼有趣', avatar: '🎭', gradient: 'from-amber-400 to-orange-500' },
  { id: 'voice-5', name: '小说演播', desc: '声情并茂', avatar: '📖', gradient: 'from-purple-400 to-violet-500' },
  { id: 'voice-6', name: '品牌解说', desc: '高端大气', avatar: '✨', gradient: 'from-slate-400 to-gray-600' },
]

// Voice presets
const voicePresets = [
  { id: 'warm-female', name: '温柔女声', gender: 'female', desc: '亲切温柔', color: '#EC4899', gradient: 'from-pink-400 to-rose-500' },
  { id: 'deep-male', name: '磁性男声', gender: 'male', desc: '低沉有力', color: '#3B82F6', gradient: 'from-blue-400 to-indigo-500' },
  { id: 'sweet-female', name: '甜美女声', gender: 'female', desc: '清新甜美', color: '#8B5CF6', gradient: 'from-purple-400 to-violet-500' },
  { id: 'professional', name: '专业播音', gender: 'neutral', desc: '标准播音腔', color: '#10B981', gradient: 'from-emerald-400 to-teal-500' },
  { id: 'energetic', name: '活力元气', gender: 'neutral', desc: '活力满满', color: '#F59E0B', gradient: 'from-amber-400 to-orange-500' },
]

// Voice library
const voiceLibrary = [
  { id: 'voice-1', name: '新闻主播', desc: '央视标准腔', avatar: '🎙️', gradient: 'from-blue-400 to-indigo-500' },
  { id: 'voice-2', name: '情感电台', desc: '温柔治愈系', avatar: '🎧', gradient: 'from-pink-400 to-rose-500' },
  { id: 'voice-3', name: '知识科普', desc: '清晰专业', avatar: '📚', gradient: 'from-emerald-400 to-teal-500' },
  { id: 'voice-4', name: '搞笑娱乐', desc: '活泼有趣', avatar: '🎭', gradient: 'from-amber-400 to-orange-500' },
  { id: 'voice-5', name: '小说演播', desc: '声情并茂', avatar: '📖', gradient: 'from-purple-400 to-violet-500' },
  { id: 'voice-6', name: '品牌解说', desc: '高端大气', avatar: '✨', gradient: 'from-slate-400 to-gray-600' },
]

// Background presets
const backgroundPresets = [
  { id: 'office', name: '办公室', desc: '专业职场', color: '#64748B', gradient: 'from-slate-400 to-gray-500', icon: Monitor },
  { id: 'studio', name: '纯色棚拍', desc: '简洁纯色', color: '#8B5CF6', gradient: 'from-violet-400 to-purple-500', icon: Square },
  { id: 'home', name: '家居环境', desc: '温馨室内', color: '#F59E0B', gradient: 'from-amber-400 to-orange-500', icon: Feather },
  { id: 'outdoor', name: '户外场景', desc: '自然户外', color: '#10B981', gradient: 'from-emerald-400 to-teal-500', icon: Layers },
]

// Aspect ratios
const aspectRatios = [
  { id: '9:16', name: '竖屏', icon: Smartphone, desc: '抖音/快手' },
  { id: '16:9', name: '横屏', icon: Monitor, desc: 'B站/YouTube' },
  { id: '1:1', name: '方形', icon: Square, desc: '小红书/INS' },
]

export default function DigitalHumanClone() {
  // Step state
  const [currentStep, setCurrentStep] = useState(1)

  // Avatar state
  const [selectedLibraryAvatar, setSelectedLibraryAvatar] = useState<string | null>(null)
  const [uploadedImages, setUploadedImages] = useState<File[]>([])
  const [imagePreviews, setImagePreviews] = useState<string[]>([])

  // Voice state
  const [selectedVoice, setSelectedVoice] = useState<string | null>(null)
  const [uploadedAudio, setUploadedAudio] = useState<File | null>(null)
  const [selectedLibraryVoice, setSelectedLibraryVoice] = useState<string | null>(null)
  const [uploadedVoiceImages, setUploadedVoiceImages] = useState<File[]>([])
  const [uploadedVoicePreviews, setUploadedVoicePreviews] = useState<string[]>([])

  // Settings state
  const [selectedBackground, setSelectedBackground] = useState('studio')
  const [selectedAspectRatio, setSelectedAspectRatio] = useState('9:16')
  const [enableMotion, setEnableMotion] = useState(true)

  // Generation state
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationProgress, setGenerationProgress] = useState(0)
  const [generationComplete, setGenerationComplete] = useState(false)

  // Modal state
  const [showAvatarModal, setShowAvatarModal] = useState(false)
  const [showVoiceModal, setShowVoiceModal] = useState(false)
  const [avatarModalMode, setAvatarModalMode] = useState<'library' | 'upload'>('library')
  const [voiceModalMode, setVoiceModalMode] = useState<'preset' | 'library' | 'upload'>('library')

  // Handle avatar image upload
  const handleAvatarImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return
    const newFiles = Array.from(files)
    const newPreviews = newFiles.map(file => URL.createObjectURL(file))
    setUploadedImages(prev => [...prev, ...newFiles].slice(0, 5))
    setImagePreviews(prev => [...prev, ...newPreviews].slice(0, 5))
    setSelectedLibraryAvatar(null)
  }

  // Remove avatar image
  const removeAvatarImage = (index: number) => {
    setUploadedImages(prev => prev.filter((_, i) => i !== index))
    setImagePreviews(prev => prev.filter((_, i) => i !== index))
  }

  // Handle voice image upload (for voice selection from images)
  const handleVoiceImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return
    const newFiles = Array.from(files)
    const newPreviews = newFiles.map(file => URL.createObjectURL(file))
    setUploadedVoiceImages(prev => [...prev, ...newFiles].slice(0, 5))
    setUploadedVoicePreviews(prev => [...prev, ...newPreviews].slice(0, 5))
    setSelectedVoice(null)
    setSelectedLibraryVoice(null)
  }

  // Remove voice image
  const removeVoiceImage = (index: number) => {
    setUploadedVoiceImages(prev => prev.filter((_, i) => i !== index))
    setUploadedVoicePreviews(prev => prev.filter((_, i) => i !== index))
  }

  // Handle voice upload (audio file)
  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setUploadedAudio(file)
      setSelectedVoice(null)
      setSelectedLibraryVoice(null)
    }
  }

  // Check if step 1 is complete
  const step1Complete = useMemo(() => {
    return selectedLibraryAvatar !== null || uploadedImages.length > 0
  }, [selectedLibraryAvatar, uploadedImages])

  // Check if step 2 is complete
  const step2Complete = useMemo(() => {
    return selectedVoice !== null || uploadedAudio !== null || selectedLibraryVoice !== null
  }, [selectedVoice, uploadedAudio, selectedLibraryVoice])

  // Get selected avatar info
  const selectedAvatarInfo = useMemo(() => {
    if (selectedLibraryAvatar) {
      return avatarLibrary.find(a => a.id === selectedLibraryAvatar)
    }
    return null
  }, [selectedLibraryAvatar])

  // Get selected voice info
  const selectedVoiceInfo = useMemo(() => {
    if (selectedVoice) {
      return voicePresets.find(v => v.id === selectedVoice)
    }
    if (selectedLibraryVoice) {
      return voiceLibrary.find(v => v.id === selectedLibraryVoice)
    }
    return null
  }, [selectedVoice, selectedLibraryVoice])

  // Generate video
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
        return Math.min(prev + Math.random() * 3, 100)
      })
    }, 200)
  }

  // Reset
  const handleReset = () => {
    setCurrentStep(1)
    setSelectedLibraryAvatar(null)
    setUploadedImages([])
    setImagePreviews([])
    setSelectedVoice(null)
    setUploadedAudio(null)
    setSelectedLibraryVoice(null)
    setUploadedVoiceImages([])
    setUploadedVoicePreviews([])
    setIsGenerating(false)
    setGenerationProgress(0)
    setGenerationComplete(false)
  }

  // Proceed to next step
  const proceedToNextStep = () => {
    if (currentStep < 3) {
      setCurrentStep(prev => prev + 1)
    }
  }

  // Go back
  const goBack = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="h-full bg-gradient-to-br from-slate-50 via-white to-violet-50/30 p-6"
    >
      <div className="max-w-[1400px] mx-auto h-full">

        {/* Main Content */}
        <div className="grid grid-cols-12 gap-6">
          {/* Left - Steps Panel */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="col-span-12 lg:col-span-3"
          >
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-gray-100">
                <h2 className="font-semibold text-gray-900">创建流程</h2>
              </div>

              <div className="p-5">
                {/* Enlarged Steps */}
                <div className="space-y-4">
                  {STEPS.map((step) => {
                    const Icon = step.icon
                    const isActive = currentStep === step.id
                    const isCompleted = currentStep > step.id

                    return (
                      <motion.div
                        key={step.id}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className={`flex items-center gap-4 p-5 rounded-2xl border-2 transition-all cursor-pointer ${
                          isActive
                            ? 'bg-gradient-to-r from-violet-50 to-purple-50 border-violet-300 shadow-md shadow-violet-100'
                            : isCompleted
                              ? 'bg-emerald-50 border-emerald-200'
                              : 'bg-gray-50 border-transparent hover:bg-gray-100 hover:border-gray-200'
                        } ${!isCompleted && !isActive && step.id === 2 && !step1Complete ? 'opacity-50 cursor-not-allowed' : ''}`}
                        onClick={() => {
                          if (step.id === 1) {
                            setCurrentStep(1)
                            setAvatarModalMode('library')
                            setShowAvatarModal(true)
                          }
                          else if (step.id === 2 && step1Complete) {
                            setCurrentStep(2)
                            setVoiceModalMode('library')
                            setShowVoiceModal(true)
                          }
                          else if (step.id === 3 && step1Complete && step2Complete) setCurrentStep(3)
                        }}
                      >
                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg ${
                          isCompleted
                            ? 'bg-gradient-to-br from-emerald-400 to-emerald-500 text-white'
                            : isActive
                              ? 'bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-violet-200'
                              : 'bg-gray-200 text-gray-500'
                        }`}>
                          {isCompleted ? (
                            <Check className="w-7 h-7" />
                          ) : (
                            <Icon className="w-7 h-7" />
                          )}
                        </div>
                        <div className="flex-1">
                          <span className={`text-base font-bold block ${
                            isActive ? 'text-violet-700' : isCompleted ? 'text-emerald-700' : 'text-gray-700'
                          }`}>
                            {step.title}
                          </span>
                          {isActive && (
                            <span className="text-xs text-violet-500 mt-0.5 block">
                              {step.id === 1 && '选择或上传形象'}
                              {step.id === 2 && '选择或上传音色'}
                              {step.id === 3 && '配置并生成视频'}
                            </span>
                          )}
                        </div>
                        {isActive && currentStep < 3 && (
                          <ChevronRight className="w-5 h-5 text-violet-400" />
                        )}
                      </motion.div>
                    )
                  })}
                </div>

                {/* Step Description - Enlarged */}
                <div className="mt-6 p-5 bg-gradient-to-br from-violet-50 to-purple-50 rounded-2xl border border-violet-100">
                  {currentStep === 1 && (
                    <div>
                      <h3 className="text-base font-bold text-gray-900 mb-2 flex items-center gap-2">
                        <Library className="w-4 h-4 text-violet-600" />
                        选择形象
                      </h3>
                      <p className="text-sm text-gray-600">
                        从形象库快速选择，或点击预览区按钮选择更多选项
                      </p>
                      <button
                        onClick={() => setShowAvatarModal(true)}
                        className="mt-3 w-full py-2.5 bg-gradient-to-r from-violet-500 to-purple-600 text-white text-sm font-medium rounded-xl hover:shadow-lg hover:shadow-violet-500/25 transition-all flex items-center justify-center gap-2"
                      >
                        <Library className="w-4 h-4" />
                        打开形象选择
                      </button>
                    </div>
                  )}
                  {currentStep === 2 && (
                    <div>
                      <h3 className="text-base font-bold text-gray-900 mb-2 flex items-center gap-2">
                        <Mic className="w-4 h-4 text-violet-600" />
                        选择音色
                      </h3>
                      <p className="text-sm text-gray-600">
                        从音色库选择预设音色，或上传音频进行克隆
                      </p>
                      <button
                        onClick={() => setShowVoiceModal(true)}
                        className="mt-3 w-full py-2.5 bg-gradient-to-r from-violet-500 to-purple-600 text-white text-sm font-medium rounded-xl hover:shadow-lg hover:shadow-violet-500/25 transition-all flex items-center justify-center gap-2"
                      >
                        <Music className="w-4 h-4" />
                        打开音色选择
                      </button>
                    </div>
                  )}
                  {currentStep === 3 && (
                    <div>
                      <h3 className="text-base font-bold text-gray-900 mb-2 flex items-center gap-2">
                        <Video className="w-4 h-4 text-violet-600" />
                        生成视频
                      </h3>
                      {/* Generation Summary */}
                      <div className="grid grid-cols-2 gap-3 mb-3">
                        <div className="p-3 bg-white rounded-xl">
                          <div className="flex items-center gap-2 mb-1">
                            <User className="w-3 h-3 text-violet-600" />
                            <span className="text-xs font-medium text-gray-500">形象</span>
                          </div>
                          {selectedAvatarInfo ? (
                            <div className="flex items-center gap-2">
                              <span className="text-lg">{selectedAvatarInfo.avatar}</span>
                              <span className="text-xs font-medium truncate">{selectedAvatarInfo.name}</span>
                            </div>
                          ) : uploadedImages.length > 0 ? (
                            <span className="text-xs text-gray-600">已上传照片</span>
                          ) : (
                            <span className="text-xs text-gray-400">未选择</span>
                          )}
                        </div>
                        <div className="p-3 bg-white rounded-xl">
                          <div className="flex items-center gap-2 mb-1">
                            <Mic className="w-3 h-3 text-violet-600" />
                            <span className="text-xs font-medium text-gray-500">音色</span>
                          </div>
                          {selectedVoiceInfo ? (
                            <span className="text-xs font-medium">{selectedVoiceInfo.name}</span>
                          ) : uploadedAudio ? (
                            <span className="text-xs text-gray-600 truncate">{uploadedAudio.name}</span>
                          ) : selectedLibraryVoice ? (
                            <span className="text-xs text-gray-600">已选择音色</span>
                          ) : (
                            <span className="text-xs text-gray-400">未选择</span>
                          )}
                        </div>
                      </div>
                      <p className="text-sm text-gray-600">
                        配置背景和比例，生成数字人视频
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Center - Main Panel */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="col-span-12 lg:col-span-5"
          >
            {/* Preview Area */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold text-gray-900">数字人预览</h2>
                  {step1Complete && (
                    <span className="px-3 py-1 bg-emerald-100 text-emerald-600 text-xs rounded-full flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      形象已就绪
                    </span>
                  )}
                </div>
              </div>

              <div className="p-5">
                {/* Preview Area */}
                <div className={`mx-auto rounded-xl overflow-hidden relative bg-gradient-to-br from-gray-100 to-gray-200 ${
                  selectedAspectRatio === '9:16' ? 'aspect-[9/16] max-w-[240px]' :
                  selectedAspectRatio === '1:1' ? 'aspect-square max-w-[300px]' : 'aspect-video'
                }`}>
                  {/* Empty State */}
                  {!step1Complete && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400">
                      <div className="w-20 h-20 rounded-2xl border-2 border-dashed border-gray-300 flex items-center justify-center mb-4">
                        <User className="w-8 h-8 text-gray-300" />
                      </div>
                      <p className="text-sm text-gray-500">等待选择形象...</p>
                      <p className="text-xs text-gray-400 mt-1">点击下方按钮选择</p>
                      {/* Quick Select Buttons */}
                      <div className="flex gap-2 mt-4">
                        <button
                          onClick={() => {
                            setAvatarModalMode('library')
                            setShowAvatarModal(true)
                          }}
                          className="px-4 py-2 bg-violet-500 text-white text-xs rounded-lg hover:bg-violet-600 transition-colors flex items-center gap-1"
                        >
                          <Library className="w-3 h-3" />
                          选择形象
                        </button>
                        <button
                          onClick={() => {
                            setAvatarModalMode('upload')
                            setShowAvatarModal(true)
                          }}
                          className="px-4 py-2 bg-gray-200 text-gray-600 text-xs rounded-lg hover:bg-gray-300 transition-colors flex items-center gap-1"
                        >
                          <ImagePlus className="w-3 h-3" />
                          上传照片
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Preview with Library Avatar */}
                  {selectedLibraryAvatar && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-violet-400 to-purple-500">
                      <span className="text-[120px]">{selectedAvatarInfo?.avatar}</span>
                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
                        <button
                          onClick={() => setShowAvatarModal(true)}
                          className="px-3 py-1.5 bg-white/20 backdrop-blur-md rounded-lg text-white text-xs hover:bg-white/30 transition-colors flex items-center gap-1"
                        >
                          <Library className="w-3 h-3" />
                          重新选择
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Generation Complete */}
                  {generationComplete && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-violet-500 to-purple-600">
                      <span className="text-7xl mb-4">{selectedAvatarInfo?.avatar || '👩'}</span>
                      <p className="text-white font-medium">数字人视频已生成</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Step 3: Video Generation */}
            {currentStep === 3 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6"
              >
                {/* Generate Button */}
                <motion.button
                  whileHover={{ scale: 1.01, y: -2 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  className={`w-full py-4 rounded-2xl font-semibold flex items-center justify-center gap-3 shadow-lg transition-all mt-6 ${
                    isGenerating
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
                      生成数字人视频
                    </>
                  )}
                </motion.button>

                {/* Generation Progress */}
                {isGenerating && (
                  <div className="mt-4 bg-gray-50 rounded-xl p-4">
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
                    <p className="text-xs text-gray-400 mt-2">AI 正在合成数字人视频...</p>
                  </div>
                )}

                {/* Generation Complete */}
                {generationComplete && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4 bg-emerald-50 rounded-xl p-4 border border-emerald-100"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                        <CheckCircle className="w-5 h-5 text-emerald-600" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-emerald-900">视频生成成功</p>
                        <p className="text-xs text-emerald-600">数字人视频已保存到素材库</p>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <button className="flex-1 py-2.5 rounded-lg bg-gradient-to-r from-violet-500 to-purple-600 text-white text-sm font-medium flex items-center justify-center gap-2">
                        <Play className="w-4 h-4" />
                        预览
                      </button>
                      <button className="flex-1 py-2.5 rounded-lg bg-white border border-gray-200 text-gray-700 text-sm font-medium flex items-center justify-center gap-2">
                        <Download className="w-4 h-4" />
                        下载
                      </button>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}

            {/* Center Navigation - Bottom of center column */}
            <div className="flex gap-3 mt-6">
              {currentStep > 1 && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={goBack}
                  className="flex-1 py-3 rounded-xl bg-gray-100 text-gray-700 font-medium flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                  上一步
                </motion.button>
              )}
              {currentStep < 3 && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={proceedToNextStep}
                  disabled={currentStep === 1 ? !step1Complete : !step2Complete}
                  className={`flex-1 py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition-all ${
                    (currentStep === 1 ? step1Complete : step2Complete)
                      ? 'bg-gradient-to-r from-violet-500 to-purple-600 text-white hover:shadow-lg hover:shadow-violet-500/25'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  下一步
                  <ChevronRight className="w-5 h-5" />
                </motion.button>
              )}
              {currentStep === 3 && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleReset}
                  className="flex-1 py-3 rounded-xl bg-gray-100 text-gray-700 font-medium flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors"
                >
                  <RefreshCw className="w-5 h-5" />
                  重新创建
                </motion.button>
              )}
            </div>
          </motion.div>

          {/* Right - Settings Panel */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="col-span-12 lg:col-span-4 space-y-6"
          >
            {/* Background Settings */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-gray-100">
                <h3 className="font-semibold text-gray-900">背景设置</h3>
              </div>
              <div className="p-5">
                <div className="grid grid-cols-4 gap-2">
                  {backgroundPresets.map((bg) => (
                    <button
                      key={bg.id}
                      onClick={() => setSelectedBackground(bg.id)}
                      className={`p-2 rounded-xl border-2 text-center transition-all ${
                        selectedBackground === bg.id
                          ? 'border-violet-500 bg-violet-50'
                          : 'border-gray-100 hover:border-gray-200'
                      }`}
                    >
                      <div className={`w-7 h-7 rounded-lg mx-auto mb-1 bg-gradient-to-br ${bg.gradient} flex items-center justify-center`}>
                        <bg.icon className="w-3.5 h-3.5 text-white" />
                      </div>
                      <span className="text-[10px] font-medium block">{bg.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Aspect Ratio Settings */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-gray-100">
                <h3 className="font-semibold text-gray-900">画面比例</h3>
              </div>
              <div className="p-5">
                <div className="grid grid-cols-3 gap-2">
                  {aspectRatios.map((ratio) => (
                    <button
                      key={ratio.id}
                      onClick={() => setSelectedAspectRatio(ratio.id)}
                      className={`p-3 rounded-xl border-2 text-center transition-all ${
                        selectedAspectRatio === ratio.id
                          ? 'border-violet-500 bg-violet-50'
                          : 'border-gray-100 hover:border-gray-200'
                      }`}
                    >
                      <ratio.icon className={`w-5 h-5 mx-auto mb-1 ${selectedAspectRatio === ratio.id ? 'text-violet-600' : 'text-gray-400'}`} />
                      <span className="text-xs font-medium block">{ratio.name}</span>
                      <span className="text-[10px] text-gray-400">{ratio.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Motion Settings */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-gray-100">
                <h3 className="font-semibold text-gray-900">运动设置</h3>
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Layers3 className="w-4 h-4 text-violet-600" />
                    <span className="text-sm font-medium">数字人运动</span>
                  </div>
                  <button onClick={() => setEnableMotion(!enableMotion)}>
                    {enableMotion ? (
                      <div className="w-10 h-6 bg-violet-500 rounded-full relative">
                        <div className="w-5 h-5 bg-white rounded-full absolute right-0.5 top-0.5 shadow" />
                      </div>
                    ) : (
                      <div className="w-10 h-6 bg-gray-300 rounded-full relative">
                        <div className="w-5 h-5 bg-white rounded-full absolute left-0.5 top-0.5 shadow" />
                      </div>
                    )}
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  启用后数字人将拥有自然的面部和身体动作
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Avatar Selection Modal */}
      <AnimatePresence>
        {showAvatarModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowAvatarModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden"
            >
              <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                <h3 className="font-semibold text-lg text-gray-900">选择形象</h3>
                <button
                  onClick={() => setShowAvatarModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              <div className="p-5 overflow-y-auto max-h-[60vh]">
                {/* Mode Toggle */}
                <div className="flex gap-2 mb-6">
                  <button
                    onClick={() => setAvatarModalMode('library')}
                    className={`flex-1 py-3 px-4 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-all ${
                      avatarModalMode === 'library'
                        ? 'bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-lg shadow-violet-500/25'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <Library className="w-4 h-4" />
                    形象库
                  </button>
                  <button
                    onClick={() => setAvatarModalMode('upload')}
                    className={`flex-1 py-3 px-4 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-all ${
                      avatarModalMode === 'upload'
                        ? 'bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-lg shadow-violet-500/25'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <ImagePlus className="w-4 h-4" />
                    上传照片
                  </button>
                </div>

                {/* Library Mode */}
                {avatarModalMode === 'library' && (
                  <div>
                    <p className="text-sm text-gray-500 mb-4">从形象库中选择一个预设形象</p>
                    <div className="grid grid-cols-3 gap-4">
                      {avatarLibrary.map((avatar) => (
                        <button
                          key={avatar.id}
                          onClick={() => {
                            setSelectedLibraryAvatar(avatar.id)
                            setUploadedImages([])
                            setImagePreviews([])
                          }}
                          className={`p-5 rounded-xl border-2 text-center transition-all ${
                            selectedLibraryAvatar === avatar.id
                              ? 'border-violet-500 bg-violet-50'
                              : 'border-gray-100 hover:border-violet-300 hover:bg-gray-50'
                          }`}
                        >
                          <div className={`w-20 h-20 rounded-full mx-auto mb-3 bg-gradient-to-br ${avatar.gradient} flex items-center justify-center text-5xl shadow-lg`}>
                            {avatar.avatar}
                          </div>
                          <p className="text-base font-semibold text-gray-900">{avatar.name}</p>
                          <p className="text-sm text-gray-500 mt-1">{avatar.desc}</p>
                          {selectedLibraryAvatar === avatar.id && (
                            <span className="mt-3 px-3 py-1 bg-violet-500 text-white text-xs rounded-full inline-flex items-center gap-1">
                              <Check className="w-3 h-3" />
                              已选择
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Upload Mode */}
                {avatarModalMode === 'upload' && (
                  <div>
                    <p className="text-sm text-gray-500 mb-3">上传3-5张照片，AI将自动识别主体</p>
                    <label className="block border-2 border-dashed border-gray-200 rounded-xl p-8 text-center hover:border-violet-400 hover:bg-violet-50/50 transition-all cursor-pointer">
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleAvatarImageUpload}
                        className="hidden"
                      />
                      <Upload className="w-10 h-10 text-gray-400 mx-auto mb-3" />
                      <p className="text-sm font-medium text-gray-600">点击上传或拖拽照片到这里</p>
                      <p className="text-xs text-gray-400 mt-2">支持 JPG、PNG 格式，最多5张照片</p>
                    </label>

                    {/* Preview Grid */}
                    {imagePreviews.length > 0 && (
                      <div className="mt-4 grid grid-cols-5 gap-2">
                        {imagePreviews.map((preview, index) => (
                          <motion.div
                            key={index}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="relative aspect-square rounded-lg overflow-hidden group"
                          >
                            <img src={preview} alt="" className="w-full h-full object-cover" />
                            <button
                              onClick={() => removeAvatarImage(index)}
                              className="absolute top-1 right-1 p-1 bg-red-500 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X className="w-3 h-3" />
                            </button>
                            {index === 0 && (
                              <span className="absolute bottom-1 left-1 px-1.5 py-0.5 bg-violet-500 text-white text-[10px] rounded">
                                主体
                              </span>
                            )}
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="p-5 border-t border-gray-100 bg-gray-50">
                <button
                  onClick={() => setShowAvatarModal(false)}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white font-medium flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-violet-500/25 transition-all"
                >
                  确定
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Voice Selection Modal */}
      <AnimatePresence>
        {showVoiceModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowVoiceModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden"
            >
              <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                <h3 className="font-semibold text-lg text-gray-900">选择音色</h3>
                <button
                  onClick={() => setShowVoiceModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              <div className="p-5 overflow-y-auto max-h-[60vh]">
                {/* Mode Toggle */}
                <div className="flex gap-2 mb-6">
                  <button
                    onClick={() => setVoiceModalMode('preset')}
                    className={`flex-1 py-3 px-4 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-all ${
                      voiceModalMode === 'preset'
                        ? 'bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-lg shadow-violet-500/25'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <Mic className="w-4 h-4" />
                    内置音色
                  </button>
                  <button
                    onClick={() => setVoiceModalMode('library')}
                    className={`flex-1 py-3 px-4 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-all ${
                      voiceModalMode === 'library'
                        ? 'bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-lg shadow-violet-500/25'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <Music className="w-4 h-4" />
                    音色库
                  </button>
                  <button
                    onClick={() => setVoiceModalMode('upload')}
                    className={`flex-1 py-3 px-4 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-all ${
                      voiceModalMode === 'upload'
                        ? 'bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-lg shadow-violet-500/25'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <Upload className="w-4 h-4" />
                    上传音频
                  </button>
                </div>

                {/* Preset Voices */}
                {voiceModalMode === 'preset' && (
                  <div>
                    <p className="text-sm text-gray-500 mb-4">选择预设音色</p>
                    <div className="grid grid-cols-5 gap-2">
                      {voicePresets.map((voice) => (
                        <button
                          key={voice.id}
                          onClick={() => {
                            setSelectedVoice(voice.id)
                            setSelectedLibraryVoice(null)
                            setUploadedAudio(null)
                            setUploadedVoiceImages([])
                            setUploadedVoicePreviews([])
                          }}
                          className={`p-3 rounded-xl border-2 text-center transition-all ${
                            selectedVoice === voice.id
                              ? 'border-violet-500 bg-violet-50'
                              : 'border-gray-100 hover:border-gray-200'
                          }`}
                        >
                          <div className={`w-10 h-10 rounded-full mx-auto mb-2 bg-gradient-to-br ${voice.gradient} flex items-center justify-center`}>
                            <Mic className="w-5 h-5 text-white" />
                          </div>
                          <span className="text-xs font-medium block truncate">{voice.name}</span>
                          <span className="text-[10px] text-gray-400 block">{voice.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Voice Library */}
                {voiceModalMode === 'library' && (
                  <div>
                    <p className="text-sm text-gray-500 mb-4">从音色库中选择一个音色</p>
                    <div className="grid grid-cols-3 gap-4">
                      {voiceLibraryFull.map((voice) => (
                        <button
                          key={voice.id}
                          onClick={() => {
                            setSelectedLibraryVoice(voice.id)
                            setSelectedVoice(null)
                            setUploadedAudio(null)
                            setUploadedVoiceImages([])
                            setUploadedVoicePreviews([])
                          }}
                          className={`p-5 rounded-xl border-2 text-center transition-all ${
                            selectedLibraryVoice === voice.id
                              ? 'border-violet-500 bg-violet-50'
                              : 'border-gray-100 hover:border-violet-300 hover:bg-gray-50'
                          }`}
                        >
                          <div className={`w-16 h-16 rounded-full mx-auto mb-3 bg-gradient-to-br ${voice.gradient} flex items-center justify-center text-4xl shadow-lg`}>
                            {voice.avatar}
                          </div>
                          <p className="text-base font-semibold text-gray-900">{voice.name}</p>
                          <p className="text-sm text-gray-500 mt-1">{voice.desc}</p>
                          {selectedLibraryVoice === voice.id && (
                            <span className="mt-3 px-3 py-1 bg-violet-500 text-white text-xs rounded-full inline-flex items-center gap-1">
                              <Check className="w-3 h-3" />
                              已选择
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Upload Audio */}
                {voiceModalMode === 'upload' && (
                  <div>
                    <p className="text-sm text-gray-500 mb-3">上传音频样本，AI将克隆你的音色</p>
                    <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center hover:border-violet-400 transition-colors cursor-pointer">
                      <input
                        type="file"
                        accept="audio/*"
                        onChange={handleAudioUpload}
                        className="hidden"
                        id="voice-audio-upload"
                      />
                      <label htmlFor="voice-audio-upload" className="cursor-pointer block">
                        {uploadedAudio ? (
                          <div className="flex items-center justify-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
                              <Check className="w-6 h-6 text-emerald-600" />
                            </div>
                            <div className="text-left">
                              <p className="text-sm font-medium text-gray-900">{uploadedAudio.name}</p>
                              <p className="text-xs text-gray-500">点击更换音频</p>
                            </div>
                          </div>
                        ) : (
                          <>
                            <Upload className="w-10 h-10 text-gray-400 mx-auto mb-3" />
                            <p className="text-sm font-medium text-gray-600">点击上传音频样本</p>
                            <p className="text-xs text-gray-400 mt-2">支持 MP3、WAV，建议30秒以上</p>
                          </>
                        )}
                      </label>
                    </div>
                  </div>
                )}
              </div>
              <div className="p-5 border-t border-gray-100 bg-gray-50">
                <button
                  onClick={() => setShowVoiceModal(false)}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white font-medium flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-violet-500/25 transition-all"
                >
                  确定
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
