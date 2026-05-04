"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Users,
  FileText,
  ClipboardCheck,
  CheckCircle,
  CreditCard,
  Shield,
  BarChart3,
  AlertTriangle,
  Layers,
  Settings,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useStore } from "@/lib/store"

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Vendors", href: "/vendors", icon: Users },
  { name: "Tenders", href: "/tenders", icon: FileText },
  { name: "Evaluation", href: "/evaluation", icon: ClipboardCheck },
  { name: "Approvals", href: "/approvals", icon: CheckCircle },
  { name: "Payments", href: "/payments", icon: CreditCard },
  { name: "Audit", href: "/audit", icon: Shield },
  { name: "Reports", href: "/reports", icon: BarChart3 },
  { name: "Emergency", href: "/emergency", icon: AlertTriangle },
  { name: "Frameworks", href: "/frameworks", icon: Layers },
  { name: "Settings", href: "/settings", icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()
  const currentRole = useStore((state) => state.currentRole)

  // Filter navigation based on role
  const getVisibleNavigation = () => {
    if (currentRole === "vendor") {
      return navigation.filter((item) =>
        ["Dashboard", "Tenders", "Payments"].includes(item.name)
      )
    }
    if (currentRole === "tec-member" || currentRole === "tec-chairperson") {
      return navigation.filter((item) =>
        ["Dashboard", "Tenders", "Evaluation"].includes(item.name)
      )
    }
    if (currentRole === "approval-committee") {
      return navigation.filter((item) =>
        ["Dashboard", "Tenders", "Approvals"].includes(item.name)
      )
    }
    if (currentRole === "finance") {
      return navigation.filter((item) =>
        ["Dashboard", "Payments", "Reports"].includes(item.name)
      )
    }
    return navigation
  }

  const visibleNavigation = getVisibleNavigation()

  return (
    <div className="flex h-full w-64 flex-col border-r border-slate-200 bg-white">
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 border-b border-slate-200 px-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600">
          <span className="text-sm font-bold text-white">IOC</span>
        </div>
        <div>
          <h1 className="text-sm font-semibold text-slate-900">Lanka IOC</h1>
          <p className="text-xs text-slate-500">E-Procurement</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        {visibleNavigation.map((item) => {
          const isActive = pathname.startsWith(item.href)
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <item.icon className={cn("h-5 w-5", isActive ? "text-blue-600" : "text-slate-400")} />
              {item.name}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-slate-200 p-4">
        <div className="rounded-lg bg-slate-50 p-3">
          <p className="text-xs font-medium text-slate-600">System Version</p>
          <p className="text-sm font-semibold text-slate-900">v2.4.1</p>
        </div>
      </div>
    </div>
  )
}
