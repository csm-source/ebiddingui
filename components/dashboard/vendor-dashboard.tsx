"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useStore, formatCurrency, formatDate } from "@/lib/store"
import { FileText, Clock, CheckCircle, AlertTriangle } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export function VendorDashboard() {
  const { tenders } = useStore()
  
  const openTenders = tenders.filter((t) => t.status === "published")

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Vendor Dashboard</h1>
        <p className="text-slate-600">View open tenders and manage your submissions</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Open Tenders</p>
                <p className="text-2xl font-bold text-slate-900">{openTenders.length}</p>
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
                <p className="text-sm font-medium text-slate-600">My Submissions</p>
                <p className="text-2xl font-bold text-slate-900">3</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-indigo-100">
                <Clock className="h-6 w-6 text-indigo-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Awards Won</p>
                <p className="text-2xl font-bold text-emerald-600">1</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-100">
                <CheckCircle className="h-6 w-6 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Pending Refunds</p>
                <p className="text-2xl font-bold text-amber-600">0</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-amber-100">
                <AlertTriangle className="h-6 w-6 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Open Tenders */}
      <Card>
        <CardHeader>
          <CardTitle>Open Tenders</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="pb-3 text-left text-sm font-medium text-slate-600">Tender</th>
                  <th className="pb-3 text-left text-sm font-medium text-slate-600">Category</th>
                  <th className="pb-3 text-left text-sm font-medium text-slate-600">Est. Value</th>
                  <th className="pb-3 text-left text-sm font-medium text-slate-600">Closing Date</th>
                  <th className="pb-3 text-left text-sm font-medium text-slate-600">Status</th>
                  <th className="pb-3 text-right text-sm font-medium text-slate-600">Action</th>
                </tr>
              </thead>
              <tbody>
                {openTenders.map((tender) => (
                  <tr key={tender.id} className="border-b border-slate-100">
                    <td className="py-4">
                      <p className="font-medium text-slate-900">{tender.title}</p>
                      <p className="text-sm text-slate-500">{tender.id}</p>
                    </td>
                    <td className="py-4 text-sm text-slate-600">{tender.category}</td>
                    <td className="py-4 text-sm text-slate-900">{formatCurrency(tender.estimatedValue)}</td>
                    <td className="py-4 text-sm text-slate-600">{tender.closingDate ? formatDate(tender.closingDate) : "-"}</td>
                    <td className="py-4">
                      <Badge className="bg-sky-100 text-sky-700">Open for Bids</Badge>
                    </td>
                    <td className="py-4 text-right">
                      <Link href={`/tenders/${tender.id}/submit-bid`}>
                        <Button size="sm">Submit Bid</Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
