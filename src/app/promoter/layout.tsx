import PromoterLayout from '@/components/promoter/PromoterLayout'

export default function PromoterModuleLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <PromoterLayout>{children}</PromoterLayout>
}
