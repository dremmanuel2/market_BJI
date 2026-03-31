import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'AI超级员工 - 智能营销生态系统',
  description: '首个实现公域私域全自动转化的智能体，一键自动化，营销全搞定',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">
        {children}
      </body>
    </html>
  )
}
