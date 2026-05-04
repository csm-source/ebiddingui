"use client"

import { useStore, formatDate, formatCurrency, getStatusColor } from "@/lib/store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ClipboardCheck, FileText, Clock, CheckCircle, ArrowRight } from "lucide-react"
import Link from "next/link"

export default function EvaluationPage() {
  const { tenders, currentRole } = useStore()

  const pendingEvaluation = tenders.filter(
    (t) => t.status === "under-evaluation" || t.status === "closed"
  )
  const completedEvaluation = tenders.filter((t) => t.status === "award-pending" || t.status === "awarded")

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Technical Evaluation</h1>
        <p className="text-slate-600">Evaluate bids and score technical proposals</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Pending Evaluation</p>
                <p className="text-2xl font-bold text-amber-600">{pendingEvaluation.length}</p>
              </div>
              <Clock className="h-8 w-8 text-amber-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Total Bids to Review</p>
                <p className="text-2xl font-bold text-blue-600">
                  {pendingEvaluation.reduce((acc, t) => acc + t.bids.length, 0)}
                </p>
              </div>
              <FileText className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Completed</p>
                <p className="text-2xl font-bold text-emerald-600">{completedEvaluation.length}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-emerald-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">My Evaluations</p>
                <p className="text-2xl font-bold text-indigo-600">8</p>
              </div>
              <ClipboardCheck className="h-8 w-8 text-indigo-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pending Evaluations */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Pending Evaluations
          </CardTitle>
        </CardHeader>
        <CardContent>
          {pendingEvaluation.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-500">
              <ClipboardCheck className="h-12 w-12 text-slate-300" />
              <p className="mt-2">No pending evaluations</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="pb-3 text-left text-sm font-medium text-slate-600">Tender</th>
                    <th className="pb-3 text-left text-sm font-medium text-slate-600">Category</th>
                    <th className="pb-3 text-left text-sm font-medium text-slate-600">Value</th>
                    <th className="pb-3 text-left text-sm font-medium text-slate-600">Bids</th>
                    <th className="pb-3 text-left text-sm font-medium text-slate-600">Status</th>
                    <th className="pb-3 text-right text-sm font-medium text-slate-600">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingEvaluation.map((tender) => (
                    <tr key={tender.id} className="border-b border-slate-100">
                      <td className="py-4">
                        <p className="font-medium text-slate-900">{tender.title}</p>
                        <p className="text-sm text-slate-500">{tender.id}</p>
                      </td>
                      <td className="py-4 text-sm text-slate-600">{tender.category}</td>
                      <td className="py-4 text-sm font-medium text-slate-900">
                        {formatCurrency(tender.estimatedValue)}
                      </td>
                      <td className="py-4">
                        <div className="flex items-center gap-1">
                          <FileText className="h-4 w-4 text-slate-400" />
                          <span className="text-sm text-slate-900">{tender.bids.length}</span>
                        </div>
                      </td>
                      <td className="py-4">
                        <Badge className={getStatusColor(tender.status)}>
                          {tender.status.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                        </Badge>
                      </td>
                      <td className="py-4 text-right">
                        <Link href={`/evaluation/${tender.id}`}>
                          <Button size="sm" className="gap-1">
                            Evaluate <ArrowRight className="h-4 w-4" />
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Completed Evaluations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5" />
            Completed Evaluations
          </CardTitle>
        </CardHeader>
        <CardContent>
          {completedEvaluation.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-500">
              <ClipboardCheck className="h-12 w-12 text-slate-300" />
              <p className="mt-2">No completed evaluations</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="pb-3 text-left text-sm font-medium text-slate-600">Tender</th>
                    <th className="pb-3 text-left text-sm font-medium text-slate-600">Category</th>
                    <th className="pb-3 text-left text-sm font-medium text-slate-600">Value</th>
                    <th className="pb-3 text-left text-sm font-medium text-slate-600">Winner</th>
                    <th className="pb-3 text-left text-sm font-medium text-slate-600">Status</th>
                    <th className="pb-3 text-right text-sm font-medium text-slate-600">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {completedEvaluation.map((tender) => (
                    <tr key={tender.id} className="border-b border-slate-100">
                      <td className="py-4">
                        <p className="font-medium text-slate-900">{tender.title}</p>
                        <p className="text-sm text-slate-500">{tender.id}</p>
                      </td>
                      <td className="py-4 text-sm text-slate-600">{tender.category}</td>
                      <td className="py-4 text-sm font-medium text-slate-900">
                        {formatCurrency(tender.estimatedValue)}
                      </td>
                      <td className="py-4 text-sm text-slate-600">
                        {tender.awardedVendorId || "Pending"}
                      </td>
                      <td className="py-4">
                        <Badge className={getStatusColor(tender.status)}>
                          {tender.status.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                        </Badge>
                      </td>
                      <td className="py-4 text-right">
                        <Link href={`/evaluation/${tender.id}`}>
                          <Button variant="outline" size="sm">
                            View Results
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
