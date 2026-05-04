"use client"

import { useState } from "react"
import { useStore, formatDate, formatCurrency, getStatusColor } from "@/lib/store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Plus,
  Search,
  Filter,
  Eye,
  FileText,
  Clock,
  CheckCircle,
  MoreHorizontal,
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import Link from "next/link"

// Tender status flow visualization
const statusFlow = [
  "draft",
  "under-review",
  "approved",
  "published",
  "closed",
  "under-evaluation",
  "award-pending",
  "awarded",
  "archived",
]

export default function TendersPage() {
  const { tenders, currentRole } = useStore()
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [categoryFilter, setCategoryFilter] = useState<string>("all")

  const filteredTenders = tenders.filter((tender) => {
    const matchesSearch =
      tender.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tender.id.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === "all" || tender.status === statusFilter
    const matchesCategory = categoryFilter === "all" || tender.category === categoryFilter
    return matchesSearch && matchesStatus && matchesCategory
  })

  const categories = [...new Set(tenders.map((t) => t.category))]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tender Management</h1>
          <p className="text-slate-600">Create, manage, and track tender lifecycle</p>
        </div>
        {currentRole !== "vendor" && (
          <Link href="/tenders/create">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Create Tender
            </Button>
          </Link>
        )}
      </div>

      {/* Tender Lifecycle Flow */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Tender Lifecycle</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            {statusFlow.map((status, index) => (
              <div key={status} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full border-2 ${
                      tenders.some((t) => t.status === status)
                        ? "border-blue-600 bg-blue-50"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <span className="text-xs font-medium">
                      {tenders.filter((t) => t.status === status).length}
                    </span>
                  </div>
                  <span className="mt-2 text-xs text-slate-600 capitalize">
                    {status.replace(/-/g, " ")}
                  </span>
                </div>
                {index < statusFlow.length - 1 && (
                  <div className="mx-2 h-0.5 w-8 bg-slate-200" />
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-5 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-slate-900">{tenders.length}</div>
            <p className="text-sm text-slate-600">Total Tenders</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-blue-600">
              {tenders.filter((t) => t.status === "published").length}
            </div>
            <p className="text-sm text-slate-600">Open for Bids</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-indigo-600">
              {tenders.filter((t) => t.status === "under-evaluation").length}
            </div>
            <p className="text-sm text-slate-600">Under Evaluation</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-amber-600">
              {tenders.filter((t) => t.status === "award-pending").length}
            </div>
            <p className="text-sm text-slate-600">Pending Award</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-emerald-600">
              {tenders.filter((t) => t.status === "awarded").length}
            </div>
            <p className="text-sm text-slate-600">Awarded</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Search by title or tender ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {statusFlow.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                  </SelectItem>
                ))}
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Tenders Table */}
      <Card>
        <CardHeader>
          <CardTitle>Tenders ({filteredTenders.length})</CardTitle>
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
                  <th className="pb-3 text-left text-sm font-medium text-slate-600">Bids</th>
                  <th className="pb-3 text-left text-sm font-medium text-slate-600">Status</th>
                  <th className="pb-3 text-right text-sm font-medium text-slate-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTenders.map((tender) => (
                  <tr key={tender.id} className="border-b border-slate-100">
                    <td className="py-4">
                      <Link href={`/tenders/${tender.id}`} className="hover:underline">
                        <p className="font-medium text-slate-900">{tender.title}</p>
                      </Link>
                      <p className="text-sm text-slate-500">{tender.id}</p>
                    </td>
                    <td className="py-4 text-sm text-slate-600">{tender.category}</td>
                    <td className="py-4 text-sm font-medium text-slate-900">
                      {formatCurrency(tender.estimatedValue)}
                    </td>
                    <td className="py-4 text-sm text-slate-600">
                      {tender.closingDate ? (
                        <div className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {formatDate(tender.closingDate)}
                        </div>
                      ) : (
                        "-"
                      )}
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
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link href={`/tenders/${tender.id}`}>
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </Link>
                          </DropdownMenuItem>
                          {currentRole === "vendor" && tender.status === "published" && (
                            <DropdownMenuItem asChild>
                              <Link href={`/tenders/${tender.id}/submit-bid`}>
                                <FileText className="mr-2 h-4 w-4" />
                                Submit Bid
                              </Link>
                            </DropdownMenuItem>
                          )}
                          {currentRole !== "vendor" && tender.status === "under-evaluation" && (
                            <DropdownMenuItem asChild>
                              <Link href={`/evaluation/${tender.id}`}>
                                <CheckCircle className="mr-2 h-4 w-4" />
                                Evaluate
                              </Link>
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredTenders.length === 0 && (
              <div className="flex flex-col items-center justify-center py-12 text-slate-500">
                <FileText className="h-12 w-12 text-slate-300" />
                <p className="mt-2">No tenders found</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
