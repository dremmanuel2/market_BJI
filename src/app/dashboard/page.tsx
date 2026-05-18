'use client'

import { Suspense, useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LogOut, Settings, Bell, Search, Menu,
  X, Home, Send, MessageCircle, Building2, Globe, BarChart3
} from 'lucide-react'

// Business Components
import BusinessModule from '@/components/dashboard/business/BusinessModule'
import B2BLeads from '@/components/dashboard/business/B2BLeads'
import BatchReachModule, { EffectTracking } from '@/components/dashboard/business/BatchReachModule'
import DMAggregation from '@/components/dashboard/sales/DMAggregation'

// Module Data - 4一级菜单项（没有子项）
const modulesData: Record<string, any> = {
  public_leads: { title: '公域流量获客', icon: Globe, color: '#10B981', lightColor: '#ECFDF5', items: [] },
  b2b_leads: { title: 'B2B精准获客', icon: Building2, color: '#10B981', lightColor: '#ECFDF5', items: [] },
  batch_reach: { title: '批量触达', icon: Send, color: '#10B981', lightColor: '#ECFDF5', items: [] },
  effect_tracking: { title: '效果追踪', icon: BarChart3, color: '#8B5CF6', lightColor: '#F3E8FF', items: [] },
  dm_aggregation: { title: '私信聚合', icon: MessageCircle, color: '#F59E0B', lightColor: '#FFFBEB', items: [] }
}

type ModuleId = keyof typeof modulesData

function DashboardContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [activeItem, setActiveItem] = useState<string>('public_leads')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    const module = searchParams.get('module')
    if (module && modulesData[module]) {
      setActiveItem(module)
    }
  }, [searchParams])

  // Get current module data
  const currentModule = modulesData[activeItem as ModuleId]
  const CurrentModuleIcon = currentModule?.icon || Globe

  // Logout handler
  const handleLogout = () => {
    router.push('/login')
  }

  return (
    <div className="min-h-[100dvh] bg-[#f5f7fa] flex">
      {/* Mobile Overlay */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setMobileSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={{ x: -280 }}
        animate={{ x: mobileSidebarOpen ? 0 : sidebarOpen ? 0 : -280 }}
        className="fixed lg:absolute inset-y-0 left-0 z-50 w-[280px] bg-white border-r border-gray-200 flex flex-col lg:translate-x-0"
      >
        {/* Logo */}
        <div className="h-16 px-6 flex items-center justify-between border-b border-gray-100">
          <div className="flex items-center gap-3">
            <img src="/hui-logo.png" alt="Logo" className="w-10 h-10 object-contain" />
            <span className="text-lg font-bold tracking-tight">汇客</span>
          </div>
          <button
            onClick={() => setMobileSidebarOpen(false)}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          {/* Module Navigation - 一级菜单没有子项 */}
          <div className="space-y-1">
            {Object.entries(modulesData).map(([moduleId, module]) => {
              const Icon = module.icon
              const isActive = activeItem === moduleId

              return (
                <button
                  key={moduleId}
                  onClick={() => {
                    setActiveItem(moduleId)
                    router.replace('/dashboard?module=' + moduleId, { scroll: false })
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                    isActive ? 'text-white' : 'hover:bg-gray-50'
                  }`}
                  style={{
                    backgroundColor: isActive ? module.color : undefined
                  }}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium flex-1 text-left">{module.title}</span>
                </button>
              )
            })}
          </div>
        </nav>

        {/* Logout Button */}
        <div className="p-4 border-t border-gray-100">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-50 transition-colors text-red-600"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">退出登录</span>
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${sidebarOpen ? 'lg:ml-[280px]' : ''}`}>
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-gray-200 px-4 lg:px-6 flex items-center justify-between gap-4">
          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Sidebar Toggle */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="hidden lg:block p-2 rounded-lg hover:bg-gray-100"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Search */}
          <div className="flex-1 max-w-xl">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索功能、内容、数据..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-[#667eea] focus:ring-2 focus:ring-[#667eea]/20 outline-none transition-all"
              />
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => router.push('/')}
              className="px-4 py-2 rounded-xl hover:bg-gray-100 text-gray-700 font-medium transition-colors flex items-center gap-2"
            >
              <Home className="w-5 h-5" />
            </button>
            <button className="p-2.5 rounded-xl hover:bg-gray-100 relative">
              <Bell className="w-5 h-5 text-gray-600" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
            </button>
            <button className="p-2.5 rounded-xl hover:bg-gray-100">
              <Settings className="w-5 h-5 text-gray-600" />
            </button>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#667eea] to-[#764ba2] flex items-center justify-center ml-2">
              <span className="text-white font-medium text-sm">李</span>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-auto p-4 lg:p-6">
          {/* Module Header */}
          <motion.div
            key={activeItem}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center"
                  style={{ backgroundColor: `${currentModule?.color}20` }}
                >
                  <CurrentModuleIcon className="w-6 h-6" style={{ color: currentModule?.color }} />
                </div>
                <div>
                  <h1 className="text-2xl font-bold">
                    {currentModule?.title}
                  </h1>
                  <p className="text-gray-500 text-sm">
                    {currentModule?.title}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Content Rendering based on activeItem */}
          {activeItem === 'public_leads' && (
            <BusinessModule />
          )}

          {activeItem === 'b2b_leads' && (
            <B2BLeads />
          )}

          <div className={activeItem === 'batch_reach' ? 'block' : 'hidden'}>
            <BatchReachModule />
          </div>

          {activeItem === 'effect_tracking' && (
            <EffectTracking />
          )}

          {activeItem === 'dm_aggregation' && (
            <DMAggregation />
          )}
        </main>

        {/* Footer */}
        <footer className="h-12 px-6 flex items-center justify-between border-t border-gray-200 bg-white">
          <span className="text-sm text-gray-500">数智汇客 v1.0</span>
          <div className="flex items-center gap-4">
            <button className="text-sm text-gray-500 hover:text-gray-700">帮助中心</button>
            <button className="text-sm text-gray-500 hover:text-gray-700">绑定教程</button>
          </div>
        </footer>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  return (
    <Suspense fallback={
      <div className="min-h-[100dvh] bg-[#f5f7fa] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-[#667eea] border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-500">加载中...</p>
        </div>
      </div>
    }>
      <DashboardContent />
    </Suspense>
  )
}