"use client"

import { useStore } from "@/lib/store"
import { CEODashboard } from "@/components/dashboard/ceo-dashboard"
import { VendorDashboard } from "@/components/dashboard/vendor-dashboard"
import { OfficerDashboard } from "@/components/dashboard/officer-dashboard"

export default function DashboardPage() {
  const currentRole = useStore((state) => state.currentRole)

  if (currentRole === "ceo") {
    return <CEODashboard />
  }

  if (currentRole === "vendor") {
    return <VendorDashboard />
  }

  return <OfficerDashboard />
}
