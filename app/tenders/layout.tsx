import { MainLayout } from "@/components/layout/main-layout"

export default function TendersLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <MainLayout>{children}</MainLayout>
}
