'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Share2,
  Link2,
  Send,
  Clock,
  MapPin,
  BarChart3
} from 'lucide-react'

const promoterNav = {
  title: '推广专员',
  color: '#3B82F6',
  lightColor: '#EFF6FF',
  items: [
    {
      title: '账号绑定',
      icon: Link2,
      href: '/promoter/account-binding',
      description: '多平台账号管理'
    },
    {
      title: '智能发布',
      icon: Send,
      href: '/promoter/publish',
      description: '一键多平台发布'
    },
    {
      title: '定时任务',
      icon: Clock,
      href: '/promoter/scheduled-tasks',
      description: '自动化定时发布'
    },
    {
      title: 'POI管理',
      icon: MapPin,
      href: '/promoter/poi',
      description: '门店地址挂载'
    },
    {
      title: '投放分析',
      icon: BarChart3,
      href: '/promoter/analytics',
      description: '数据效果追踪'
    }
  ]
}

export default function PromoterLayout({
  children
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()

  return (
    <div className="flex min-h-[100dvh]">
      {/* Sidebar */}
      <motion.aside
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="w-64 min-h-[100dvh] bg-white border-r border-gray-100 flex flex-col flex-shrink-0"
      >
        {/* Logo */}
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-[#3B82F6] to-[#60A5FA] rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-sm">超AI</span>
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight">超级员工</span>
              <p className="text-xs text-gray-500">智能营销生态系统</p>
            </div>
          </div>
        </div>

        {/* Role Label */}
        <div className="px-4 pt-6">
          <div
            className="px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2"
            style={{ backgroundColor: promoterNav.lightColor, color: promoterNav.color }}
          >
            <Share2 className="w-4 h-4" />
            {promoterNav.title}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-4 overflow-y-auto">
          <ul className="space-y-1">
            {promoterNav.items.map((item) => {
              const isActive = pathname === item.href
              const Icon = item.icon

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`
                      flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all
                      ${isActive
                        ? 'bg-[#EFF6FF] text-[#3B82F6]'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                      }
                    `}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.title}</span>
                    {isActive && (
                      <motion.div
                        layoutId="activeNavPromoter"
                        className="ml-auto w-1.5 h-1.5 rounded-full bg-[#3B82F6]"
                      />
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        {/* User Info */}
        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-50">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#3B82F6] to-[#764ba2] flex items-center justify-center">
              <span className="text-white font-medium text-sm">陈</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">陈运营</p>
              <p className="text-xs text-gray-500 truncate">推广专员</p>
            </div>
          </div>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 bg-[#F5F7FA] min-h-[100dvh]">
        {children}
      </main>
    </div>
  )
}