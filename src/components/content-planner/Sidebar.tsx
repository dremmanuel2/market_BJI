'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  TrendingUp,
  Compass,
  Target,
  FileText,
  Library,
  BarChart3,
  ChevronDown,
  ChevronRight
} from 'lucide-react'

const navItems = [
  {
    title: '热点追踪',
    icon: TrendingUp,
    href: '/content-planner/hot-trends'
  },
  {
    title: '选题规划',
    icon: Target,
    href: '/content-planner/topics'
  },
  {
    title: '营销策略',
    icon: Compass,
    href: '/content-planner/strategy'
  },
  {
    title: '脚本生成',
    icon: FileText,
    href: '/content-planner/scripts'
  },
  {
    title: '文案库',
    icon: Library,
    href: '/content-planner/copy-library'
  },
  {
    title: '竞品分析',
    icon: BarChart3,
    href: '/content-planner/competitor',
    active: true
  }
]

const contentPlannerNav = {
  title: '内容策划官',
  color: '#FF6B00',
  lightColor: '#FFF7ED',
  items: navItems
}

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <motion.aside
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="w-64 min-h-[100dvh] bg-white border-r border-gray-100 flex flex-col"
    >
      {/* Logo */}
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-[#FF6B00] to-[#FF8C00] rounded-xl flex items-center justify-center">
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
          style={{ backgroundColor: contentPlannerNav.lightColor, color: contentPlannerNav.color }}
        >
          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: contentPlannerNav.color }} />
          {contentPlannerNav.title}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-4 overflow-y-auto">
        <ul className="space-y-1">
          {contentPlannerNav.items.map((item) => {
            const isActive = pathname === item.href || item.active
            const Icon = item.icon

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all
                    ${isActive
                      ? 'bg-[#FFF7ED] text-[#FF6B00]'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }
                  `}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.title}</span>
                  {isActive && (
                    <motion.div
                      layoutId="activeNav"
                      className="ml-auto w-1.5 h-1.5 rounded-full bg-[#FF6B00]"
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
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#667eea] to-[#764ba2] flex items-center justify-center">
            <span className="text-white font-medium text-sm">陈</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">陈运营</p>
            <p className="text-xs text-gray-500 truncate">内容策划官</p>
          </div>
        </div>
      </div>
    </motion.aside>
  )
}
