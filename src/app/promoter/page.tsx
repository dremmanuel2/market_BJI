'use client'

import { motion } from 'framer-motion'
import {
  Eye,
  Send,
  Users,
  TrendingUp,
  Share2,
  Link2,
  Clock,
  MapPin,
  ArrowUpRight,
  Play
} from 'lucide-react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts'

const statsData = [
  {
    title: '曝光总量',
    value: '2,847,392',
    change: '+12.5%',
    trend: 'up',
    icon: Eye,
    color: '#3B82F6',
    bgColor: '#EFF6FF'
  },
  {
    title: '内容发布',
    value: '1,284',
    change: '+8.2%',
    trend: 'up',
    icon: Send,
    color: '#10B981',
    bgColor: '#ECFDF5'
  },
  {
    title: '新增获客',
    value: '3,847',
    change: '+23.1%',
    trend: 'up',
    icon: Users,
    color: '#F59E0B',
    bgColor: '#FFFBEB'
  },
  {
    title: '转化率',
    value: '4.8%',
    change: '+1.2%',
    trend: 'up',
    icon: TrendingUp,
    color: '#8B5CF6',
    bgColor: '#F5F3FF'
  }
]

const exposureData = [
  { date: '周一', value: 280000 },
  { date: '周二', value: 320000 },
  { date: '周三', value: 290000 },
  { date: '周四', value: 380000 },
  { date: '周五', value: 420000 },
  { date: '周六', value: 510000 },
  { date: '周日', value: 647392 }
]

const platformData = [
  { name: '抖音', value: 45, color: '#3B82F6' },
  { name: '快手', value: 25, color: '#10B981' },
  { name: '小红书', value: 18, color: '#F43F5E' },
  { name: '视频号', value: 12, color: '#06B6D4' }
]

const recentActivity = [
  {
    type: 'publish',
    title: '新品上市宣传视频',
    platform: '抖音',
    time: '10分钟前',
    status: 'success'
  },
  {
    type: 'scheduled',
    title: '周末促销活动',
    platform: '快手',
    time: '2小时后',
    status: 'pending'
  },
  {
    type: 'publish',
    title: '产品使用教程',
    platform: '小红书',
    time: '30分钟前',
    status: 'success'
  },
  {
    type: 'poi',
    title: '门店打卡活动',
    platform: '抖音',
    time: '1小时前',
    status: 'success'
  }
]

const quickActions = [
  { title: '账号绑定', icon: Link2, href: '/promoter/account-binding', color: '#3B82F6' },
  { title: '智能发布', icon: Send, href: '/promoter/publish', color: '#10B981' },
  { title: '定时任务', icon: Clock, href: '/promoter/scheduled-tasks', color: '#F59E0B' },
  { title: 'POI管理', icon: MapPin, href: '/promoter/poi', color: '#8B5CF6' }
]

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
}

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
}

export default function PromoterOverview() {
  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="p-8 max-w-[1400px] mx-auto"
    >
      {/* Header */}
      <motion.div variants={item} className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">推广专员工作台</h1>
        <p className="text-gray-500 mt-1">全面掌控内容分发与推广效果</p>
      </motion.div>

      {/* Stats Cards */}
      <motion.div variants={item} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statsData.map((stat) => {
          const Icon = stat.icon
          return (
            <div
              key={stat.title}
              className="bento-card p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: stat.bgColor }}
                >
                  <Icon className="w-6 h-6" style={{ color: stat.color }} />
                </div>
                <div className="flex items-center gap-1 text-sm font-medium text-green-600">
                  <ArrowUpRight className="w-4 h-4" />
                  {stat.change}
                </div>
              </div>
              <div className="text-3xl font-bold tracking-tight mb-1">{stat.value}</div>
              <div className="text-sm text-gray-500">{stat.title}</div>
            </div>
          )
        })}
      </motion.div>

      {/* Charts Section */}
      <motion.div variants={item} className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Exposure Trend Chart */}
        <div className="lg:col-span-2 bento-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold">曝光趋势</h2>
            <select className="text-sm border-0 bg-gray-50 rounded-lg px-3 py-2 text-gray-600">
              <option>近7天</option>
              <option>近30天</option>
              <option>近90天</option>
            </select>
          </div>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={exposureData}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  fill="url(#colorValue)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Platform Distribution */}
        <div className="bento-card p-6">
          <h2 className="text-lg font-semibold mb-6">平台分布</h2>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={platformData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {platformData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-3 mt-4">
            {platformData.map((platform) => (
              <div key={platform.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: platform.color }} />
                  <span className="text-sm text-gray-600">{platform.name}</span>
                </div>
                <span className="text-sm font-medium">{platform.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Quick Actions & Recent Activity */}
      <motion.div variants={item} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Actions */}
        <div className="bento-card p-6">
          <h2 className="text-lg font-semibold mb-6">快捷操作</h2>
          <div className="grid grid-cols-2 gap-4">
            {quickActions.map((action) => {
              const Icon = action.icon
              return (
                <a
                  key={action.title}
                  href={action.href}
                  className="flex items-center gap-3 p-4 rounded-xl border border-gray-100 hover:border-gray-200 hover:bg-gray-50 transition-all group"
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${action.color}15` }}
                  >
                    <Icon className="w-5 h-5" style={{ color: action.color }} />
                  </div>
                  <span className="text-sm font-medium group-hover:text-[#3B82F6] transition-colors">
                    {action.title}
                  </span>
                </a>
              )
            })}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bento-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold">最近动态</h2>
            <button className="text-sm text-[#3B82F6] hover:underline">查看全部</button>
          </div>
          <div className="space-y-4">
            {recentActivity.map((activity, index) => (
              <div key={index} className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  activity.status === 'success' ? 'bg-green-50' : 'bg-yellow-50'
                }`}>
                  {activity.status === 'success' ? (
                    <Share2 className="w-5 h-5 text-green-600" />
                  ) : (
                    <Clock className="w-5 h-5 text-yellow-600" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{activity.title}</p>
                  <p className="text-xs text-gray-500">{activity.platform} · {activity.time}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  activity.status === 'success'
                    ? 'bg-green-50 text-green-600'
                    : 'bg-yellow-50 text-yellow-600'
                }`}>
                  {activity.status === 'success' ? '已发布' : '待发布'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Data Table Preview */}
      <motion.div variants={item} className="bento-card p-6 mt-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold">账号概览</h2>
          <a href="/promoter/account-binding" className="text-sm text-[#3B82F6] hover:underline flex items-center gap-1">
            管理账号 <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">平台</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">账号名称</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">粉丝数</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">状态</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">今日发布</th>
              </tr>
            </thead>
            <tbody>
              {[
                { platform: '抖音', name: '品牌官方旗舰店', fans: '128.5w', status: 'online', today: 5 },
                { platform: '快手', name: '品牌官方直播间', fans: '86.3w', status: 'online', today: 3 },
                { platform: '小红书', name: '品牌种草官', fans: '45.2w', status: 'online', today: 4 },
                { platform: '视频号', name: '官方视频号', fans: '32.8w', status: 'offline', today: 0 }
              ].map((row, index) => (
                <tr key={index} className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                  <td className="py-4 px-4">
                    <span className="text-sm font-medium">{row.platform}</span>
                  </td>
                  <td className="py-4 px-4 text-sm text-gray-600">{row.name}</td>
                  <td className="py-4 px-4 text-sm text-gray-600">{row.fans}</td>
                  <td className="py-4 px-4">
                    <span className={`inline-flex items-center gap-1.5 text-xs px-2 py-1 rounded-full ${
                      row.status === 'online'
                        ? 'bg-green-50 text-green-600'
                        : 'bg-gray-100 text-gray-500'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${row.status === 'online' ? 'bg-green-500' : 'bg-gray-400'}`} />
                      {row.status === 'online' ? '在线' : '离线'}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-sm text-gray-600">{row.today}条</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </motion.div>
  )
}
