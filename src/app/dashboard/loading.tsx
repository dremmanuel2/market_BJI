export default function Loading() {
  return (
    <div className="min-h-[100dvh] bg-[#f5f7fa] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-[#667eea] border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-500">加载中...</p>
      </div>
    </div>
  )
}