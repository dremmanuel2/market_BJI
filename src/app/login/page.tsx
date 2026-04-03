'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Eye, EyeOff, LogIn, User, Lock, ArrowRight, UserPlus } from 'lucide-react'
import { auth, tokenStorage } from '@/lib/api'

export default function LoginPage() {
  const router = useRouter()
  const [isRegister, setIsRegister] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [loginData, setLoginData] = useState({ email: '', password: '', remember: false })
  const [registerData, setRegisterData] = useState({ email: '', name: '', password: '', company_name: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState<string | null>(null)

  const handleLoginChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target
    setLoginData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
    if (errors[name]) setErrors(prev => { const n = { ...prev }; delete n[name]; return n })
  }

  const handleRegisterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setRegisterData(prev => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors(prev => { const n = { ...prev }; delete n[name]; return n })
  }

  const validateLogin = () => {
    const errs: Record<string, string> = {}
    if (!loginData.email) errs.email = '请输入邮箱地址'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginData.email)) errs.email = '请输入有效的邮箱地址'
    if (!loginData.password) errs.password = '请输入密码'
    else if (loginData.password.length < 6) errs.password = '密码长度至少为6位'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const validateRegister = () => {
    const errs: Record<string, string> = {}
    if (!registerData.email) errs.email = '请输入邮箱地址'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(registerData.email)) errs.email = '请输入有效的邮箱地址'
    if (!registerData.name) errs.name = '请输入姓名'
    if (!registerData.password) errs.password = '请输入密码'
    else if (registerData.password.length < 6) errs.password = '密码长度至少为6位'
    if (!registerData.company_name) errs.company_name = '请输入公司名称'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateLogin()) return
    setIsLoading(true)
    setError(null)
    try {
      const data = await auth.login(loginData.email, loginData.password)
      tokenStorage.set(data.access_token)
      router.push('/dashboard')
    } catch (err: any) {
      setError(err?.message || '登录失败，请检查邮箱和密码')
    } finally {
      setIsLoading(false)
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateRegister()) return
    setIsLoading(true)
    setError(null)
    try {
      const data = await auth.register(registerData)
      tokenStorage.set(data.access_token)
      router.push('/dashboard')
    } catch (err: any) {
      setError(err?.message || '注册失败，请稍后重试')
    } finally {
      setIsLoading(false)
    }
  }

  const switchToRegister = () => {
    setError(null)
    setErrors({})
    setIsRegister(true)
  }

  const switchToLogin = () => {
    setError(null)
    setErrors({})
    setIsRegister(false)
  }

  return (
    <div className="min-h-[100dvh] flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-[#667eea] to-[#764ba2]">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSA2MCAwIEwgMCAwIDAgNjAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjEpIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-30" />
        </div>
        <motion.div
          animate={{ y: [-10, 10, -10] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-1/4 left-1/4 w-64 h-64 bg-white/10 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ y: [10, -10, 10] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-white/10 rounded-full blur-3xl"
        />
        <div className="relative z-10 flex flex-col justify-center px-16">
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
            <div className="flex items-center gap-4 mb-12">
              <img src="/hui-logo.png" alt="Logo" className="w-16 h-16 object-contain" />
              <div>
                <h1 className="text-white text-3xl font-bold">汇客</h1>
                <p className="text-white/70">数智汇客智能营销生态系统</p>
              </div>
            </div>
            <h2 className="text-white text-5xl font-bold tracking-tight mb-6 leading-tight">
              开启智能营销<br />新纪元
            </h2>
            <p className="text-white/80 text-xl mb-12 max-w-md leading-relaxed">
              用一套多智能体取代传统人工团队，一键自动化，营销全搞定。
            </p>
            <div className="flex items-center gap-8">
              {[{ value: '6+', label: '核心角色' }, { value: '10x', label: '效率提升' }, { value: '99.9%', label: '稳定运行' }].map((stat) => (
                <div key={stat.label}>
                  <div className="text-white text-4xl font-bold">{stat.value}</div>
                  <div className="text-white/60 text-sm">{stat.label}</div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-[#fafaf9]">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="w-full max-w-md">
          <div className="lg:hidden flex items-center justify-center gap-3 mb-10">
            <img src="/hui-logo.png" alt="Logo" className="w-12 h-12 object-contain" />
            <span className="text-2xl font-bold tracking-tight">汇客</span>
          </div>

          <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 p-10">
            <AnimatePresence mode="wait">
              {isRegister ? (
                <motion.div key="register" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold mb-1">创建账号</h2>
                    <p className="text-gray-500 text-sm">注册后即可开始使用</p>
                  </div>
                  <form onSubmit={handleRegister} className="space-y-5">
                    {[
                      { name: 'email', label: '邮箱地址', type: 'email', placeholder: '请输入邮箱', value: registerData.email, icon: User },
                      { name: 'name', label: '姓名', type: 'text', placeholder: '请输入姓名', value: registerData.name, icon: User },
                      { name: 'company_name', label: '公司名称', type: 'text', placeholder: '请输入公司名称', value: registerData.company_name, icon: User },
                    ].map((field) => (
                      <div key={field.name} className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">{field.label}</label>
                        <div className="relative">
                          <field.icon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <input
                            name={field.name}
                            type={field.type}
                            value={field.value}
                            onChange={handleRegisterChange}
                            placeholder={field.placeholder}
                            className={`w-full pl-12 pr-4 py-3.5 rounded-xl border ${errors[field.name] ? 'border-red-500' : 'border-gray-200'} bg-gray-50 focus:bg-white focus:border-[#667eea] focus:ring-2 focus:ring-[#667eea]/20 outline-none transition-all`}
                          />
                        </div>
                        {errors[field.name] && <p className="text-red-500 text-sm">{errors[field.name]}</p>}
                      </div>
                    ))}

                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">密码</label>
                      <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                          name="password"
                          type={showPassword ? 'text' : 'password'}
                          value={registerData.password}
                          onChange={handleRegisterChange}
                          placeholder="密码长度至少6位"
                          className={`w-full pl-12 pr-12 py-3.5 rounded-xl border ${errors.password ? 'border-red-500' : 'border-gray-200'} bg-gray-50 focus:bg-white focus:border-[#667eea] focus:ring-2 focus:ring-[#667eea]/20 outline-none transition-all`}
                        />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                      {errors.password && <p className="text-red-500 text-sm">{errors.password}</p>}
                    </div>

                    {error && <p className="text-sm text-red-500 text-center">{error}</p>}

                    <button type="submit" disabled={isLoading} className="w-full py-4 rounded-xl bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white font-semibold hover:shadow-lg hover:shadow-purple-500/25 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                      {isLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><UserPlus className="w-5 h-5" />注册</>}
                    </button>
                  </form>

                  <p className="text-center text-gray-600 mt-6">
                    已有账号？
                    <button onClick={switchToLogin} className="text-[#667eea] font-medium hover:underline ml-1">立即登录</button>
                  </p>
                </motion.div>
              ) : (
                <motion.div key="login" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                  <div className="text-center mb-10">
                    <h2 className="text-2xl font-bold mb-2">欢迎回来</h2>
                    <p className="text-gray-500">请登录您的账号继续</p>
                  </div>
                  <form onSubmit={handleLogin} className="space-y-6">
                    <div className="space-y-2">
                      <label htmlFor="login-email" className="block text-sm font-medium text-gray-700">邮箱地址</label>
                      <div className="relative">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input id="login-email" name="email" type="email" value={loginData.email} onChange={handleLoginChange} placeholder="请输入邮箱" className={`w-full pl-12 pr-4 py-3.5 rounded-xl border ${errors.email ? 'border-red-500' : 'border-gray-200'} bg-gray-50 focus:bg-white focus:border-[#667eea] focus:ring-2 focus:ring-[#667eea]/20 outline-none transition-all`} />
                      </div>
                      {errors.email && <p className="text-red-500 text-sm">{errors.email}</p>}
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="login-password" className="block text-sm font-medium text-gray-700">密码</label>
                      <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input id="login-password" name="password" type={showPassword ? 'text' : 'password'} value={loginData.password} onChange={handleLoginChange} placeholder="请输入密码" className={`w-full pl-12 pr-12 py-3.5 rounded-xl border ${errors.password ? 'border-red-500' : 'border-gray-200'} bg-gray-50 focus:bg-white focus:border-[#667eea] focus:ring-2 focus:ring-[#667eea]/20 outline-none transition-all`} />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                      {errors.password && <p className="text-red-500 text-sm">{errors.password}</p>}
                    </div>
                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" name="remember" checked={loginData.remember} onChange={handleLoginChange} className="w-4 h-4 rounded border-gray-300 text-[#667eea] focus:ring-[#667eea]" />
                        <span className="text-sm text-gray-600">记住我</span>
                      </label>
                    </div>
                    {error && <p className="text-sm text-red-500 text-center">{error}</p>}
                    <button type="submit" disabled={isLoading} className="w-full py-4 rounded-xl bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white font-semibold hover:shadow-lg hover:shadow-purple-500/25 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                      {isLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><LogIn className="w-5 h-5" />登录</>}
                    </button>
                  </form>
                  <div className="relative my-8">
                    <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200" /></div>
                    <div className="relative flex justify-center"><span className="px-4 bg-white text-sm text-gray-500">或</span></div>
                  </div>
                  <p className="text-center text-gray-600">
                    还没有账号？
                    <button onClick={switchToRegister} className="text-[#667eea] font-medium hover:underline ml-1">立即注册</button>
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button onClick={() => router.push('/')} className="mt-8 w-full flex items-center justify-center gap-2 text-gray-500 hover:text-gray-700 transition-colors">
            <ArrowRight className="w-4 h-4 rotate-180" />
            返回首页
          </button>
        </motion.div>
      </div>
    </div>
  )
}
