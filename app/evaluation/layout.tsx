import { MainLayout } from "@/components/layout/main-layout"

export default function EvaluationLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <MainLayout>{children}</MainLayout>
}
