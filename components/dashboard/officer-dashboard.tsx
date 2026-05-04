"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useStore, formatCurrency, formatDate, getStatusColor, getRoleLabel } from "@/lib/store"
import { FileText, Users, Clock, CheckCircle, AlertTriangle, ArrowRight } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export function OfficerDashboard() {
  const { tenders, vendors, approvals, currentRole } = useStore()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{getRoleLabel(currentRole)} Dashboard</h1>
        <p className="text-slate-600">Overview of procurement activities and pending tasks</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Total Tenders</p>
                <p className="text-2xl font-bold text-slate-900">{tenders.length}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
                <FileText className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Active Vendors</p>
                <p className="text-2xl font-bold text-slate-900">{vendors.filter((v) => v.status === "active").length}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-indigo-100">
                <Users className="h-6 w-6 text-indigo-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Pending Evaluations</p>
                <p className="text-2xl font-bold text-amber-600">{tenders.filter((t) => t.status === "under-evaluation").length}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-amber-100">
                <Clock className="h-6 w-6 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Pending Approvals</p>
                <p className="text-2xl font-bold text-red-600">{approvals.filter((a) => a.status === "pending").length}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-red-100">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Tenders and Pending Tasks */}
      <div className="grid grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Tenders</CardTitle>
            <Link href="/tenders">
              <Button variant="ghost" size="sm" className="gap-1">
                View All <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {tenders.slice(0, 5).map((tender) => (
                <div key={tender.id} className="flex items-center justify-between rounded-lg bg-slate-50 p-3">
                  <div>
                    <p className="font-medium text-slate-900">{tender.title}</p>
                    <p className="text-sm text-slate-500">{formatCurrency(tender.estimatedValue)}</p>
                  </div>
                  <Badge className={getStatusColor(tender.status)}>
                    {tender.status.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Pending Actions</CardTitle>
            <Link href="/approvals">
              <Button variant="ghost" size="sm" className="gap-1">
                View All <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {approvals.filter((a) => a.status === "pending").map((approval) => (
                <div key={approval.id} className="flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50 p-3">
                  <div>
                    <p className="font-medium text-slate-900">{approval.tenderTitle}</p>
                    <p className="text-sm text-slate-500">{formatCurrency(approval.value)} - {approval.tier.toUpperCase()}</p>
                  </div>
                  <Link href={`/approvals/${approval.id}`}>
                    <Button size="sm">Review</Button>
                  </Link>
                </div>
              ))}
              {tenders.filter((t) => t.status === "under-evaluation").map((tender) => (
                <div key={tender.id} className="flex items-center justify-between rounded-lg border border-indigo-200 bg-indigo-50 p-3">
                  <div>
                    <p className="font-medium text-slate-900">{tender.title}</p>
                    <p className="text-sm text-slate-500">Evaluation pending</p>
                  </div>
                  <Link href={`/evaluation/${tender.id}`}>
                    <Button size="sm" variant="outline">Evaluate</Button>
                  </Link>
                </div>
              ))}
              {approvals.filter((a) => a.status === "pending").length === 0 && tenders.filter((t) => t.status === "under-evaluation").length === 0 && (
                <div className="flex items-center justify-center rounded-lg bg-slate-50 p-8 text-slate-500">
                  <CheckCircle className="mr-2 h-5 w-5 text-emerald-500" />
                  No pending actions
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
