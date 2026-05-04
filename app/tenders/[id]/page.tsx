"use client"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { useStore, formatDate, formatCurrency, getStatusColor, getApprovalTier, type TenderStatus } from "@/lib/store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  ArrowLeft,
  FileText,
  Users,
  Calendar,
  DollarSign,
  CheckCircle,
  Clock,
  Send,
  XCircle,
  AlertCircle,
  Eye,
  Award,
} from "lucide-react"
import Link from "next/link"

const statusTransitions: Record<TenderStatus, TenderStatus[]> = {
  draft: ["under-review", "cancelled"],
  "under-review": ["approved", "draft"],
  approved: ["published", "cancelled"],
  published: ["closed"],
  closed: ["under-evaluation"],
  "under-evaluation": ["award-pending"],
  "award-pending": ["awarded", "cancelled"],
  awarded: ["archived"],
  archived: [],
  cancelled: [],
}

export default function TenderDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { tenders, updateTender, addNotification, addApproval, currentRole } = useStore()
  const [showStatusDialog, setShowStatusDialog] = useState(false)
  const [nextStatus, setNextStatus] = useState<TenderStatus | null>(null)

  const tender = tenders.find((t) => t.id === params.id)

  if (!tender) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-lg text-slate-600">Tender not found</p>
        <Link href="/tenders">
          <Button variant="outline" className="mt-4">
            Back to Tenders
          </Button>
        </Link>
      </div>
    )
  }

  const availableTransitions = statusTransitions[tender.status]
  const checklistComplete = tender.checklist.every((c) => c.completed)

  const handleStatusChange = (newStatus: TenderStatus) => {
    // Check if checklist is complete before publishing
    if (newStatus === "published" && !checklistComplete) {
      return
    }

    setNextStatus(newStatus)
    setShowStatusDialog(true)
  }

  const confirmStatusChange = () => {
    if (!nextStatus) return

    const updates: Partial<typeof tender> = { status: nextStatus }

    if (nextStatus === "published") {
      updates.publishDate = new Date().toISOString()
    }

    updateTender(tender.id, updates)

    // Create approval workflow if moving to award-pending
    if (nextStatus === "award-pending") {
      addApproval({
        id: `a${Date.now()}`,
        tenderId: tender.id,
        tenderTitle: tender.title,
        tier: getApprovalTier(tender.estimatedValue),
        value: tender.estimatedValue,
        status: "pending",
        requiredQuorum: 3,
        currentVotes: [],
        createdAt: new Date().toISOString(),
      })
    }

    addNotification({
      id: `n${Date.now()}`,
      type: "tender",
      title: "Tender Status Updated",
      message: `${tender.title} status changed to ${nextStatus.replace(/-/g, " ")}`,
      read: false,
      createdAt: new Date().toISOString(),
    })

    setShowStatusDialog(false)
    setNextStatus(null)
  }

  const getStatusActionLabel = (status: TenderStatus) => {
    const labels: Record<TenderStatus, string> = {
      draft: "Revert to Draft",
      "under-review": "Submit for Review",
      approved: "Approve",
      published: "Publish Tender",
      closed: "Close Bidding",
      "under-evaluation": "Start Evaluation",
      "award-pending": "Send for Approval",
      awarded: "Award Contract",
      archived: "Archive",
      cancelled: "Cancel Tender",
    }
    return labels[status]
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-slate-900">{tender.title}</h1>
              <Badge className={getStatusColor(tender.status)}>
                {tender.status.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
              </Badge>
            </div>
            <p className="text-slate-600">{tender.id}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {currentRole === "vendor" && tender.status === "published" && (
            <Link href={`/tenders/${tender.id}/submit-bid`}>
              <Button className="gap-2">
                <FileText className="h-4 w-4" />
                Submit Bid
              </Button>
            </Link>
          )}
          {currentRole !== "vendor" && tender.status === "under-evaluation" && (
            <Link href={`/evaluation/${tender.id}`}>
              <Button className="gap-2">
                <CheckCircle className="h-4 w-4" />
                Evaluate Bids
              </Button>
            </Link>
          )}
          {currentRole !== "vendor" && availableTransitions.length > 0 && (
            <div className="flex items-center gap-2">
              {availableTransitions.map((status) => (
                <Button
                  key={status}
                  variant={status === "cancelled" ? "destructive" : "default"}
                  onClick={() => handleStatusChange(status)}
                  disabled={status === "published" && !checklistComplete}
                >
                  {getStatusActionLabel(status)}
                </Button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Warning for incomplete checklist */}
      {tender.status === "approved" && !checklistComplete && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-amber-600" />
            <div>
              <p className="font-medium text-amber-800">Cannot Publish</p>
              <p className="text-sm text-amber-700">
                Complete all checklist items before publishing this tender.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="grid grid-cols-3 gap-6">
        {/* Tender Details */}
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Tender Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium text-slate-600">Description</p>
              <p className="mt-1 text-slate-900">{tender.description}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-slate-600">Category</p>
                <p className="text-slate-900">{tender.category}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-600">Estimated Value</p>
                <p className="text-lg font-semibold text-slate-900">
                  {formatCurrency(tender.estimatedValue)}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-600">Publish Date</p>
                <p className="text-slate-900">
                  {tender.publishDate ? formatDate(tender.publishDate) : "-"}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-600">Closing Date</p>
                <p className="text-slate-900">
                  {tender.closingDate ? formatDate(tender.closingDate) : "-"}
                </p>
              </div>
            </div>
            <div className="border-t border-slate-200 pt-4">
              <p className="text-sm font-medium text-slate-600">Evaluation Weights</p>
              <div className="mt-2 flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-blue-500" />
                  <span className="text-sm">Technical: {tender.technicalWeight}%</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-emerald-500" />
                  <span className="text-sm">Price: {tender.priceWeight}%</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Status & Timeline */}
        <Card>
          <CardHeader>
            <CardTitle>Status & Timeline</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-sm font-medium text-slate-600">Current Status</p>
              <Badge className={`${getStatusColor(tender.status)} mt-2 text-base px-3 py-1`}>
                {tender.status.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
              </Badge>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-sm text-slate-600">Created</p>
                  <p className="text-sm font-medium text-slate-900">
                    {formatDate(tender.createdAt)}
                  </p>
                </div>
              </div>
              {tender.publishDate && (
                <div className="flex items-center gap-3">
                  <Send className="h-4 w-4 text-blue-500" />
                  <div>
                    <p className="text-sm text-slate-600">Published</p>
                    <p className="text-sm font-medium text-slate-900">
                      {formatDate(tender.publishDate)}
                    </p>
                  </div>
                </div>
              )}
              {tender.closingDate && (
                <div className="flex items-center gap-3">
                  <Clock className="h-4 w-4 text-amber-500" />
                  <div>
                    <p className="text-sm text-slate-600">Closes</p>
                    <p className="text-sm font-medium text-slate-900">
                      {formatDate(tender.closingDate)}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Panels */}
      <div className="grid grid-cols-2 gap-6">
        {/* TEC Panel */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Technical Evaluation Committee
            </CardTitle>
          </CardHeader>
          <CardContent>
            {tender.tecPanel.length === 0 ? (
              <p className="text-center text-sm text-slate-500 py-4">No TEC members assigned</p>
            ) : (
              <div className="space-y-2">
                {tender.tecPanel.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between rounded-lg bg-slate-50 p-3"
                  >
                    <span className="font-medium text-slate-900">{member.name}</span>
                    {member.role === "chairperson" && (
                      <Badge className="bg-blue-100 text-blue-700">Chairperson</Badge>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Approval Committee */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Approval Committee
            </CardTitle>
          </CardHeader>
          <CardContent>
            {tender.approvalCommittee.length === 0 ? (
              <p className="text-center text-sm text-slate-500 py-4">
                No approval committee assigned
              </p>
            ) : (
              <div className="space-y-2">
                {tender.approvalCommittee.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between rounded-lg bg-slate-50 p-3"
                  >
                    <span className="font-medium text-slate-900">{member.name}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Checklist */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5" />
            Pre-Procurement Checklist
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            {tender.checklist.map((item, index) => (
              <div
                key={index}
                className={`flex items-center gap-3 rounded-lg border p-3 ${
                  item.completed
                    ? "border-emerald-200 bg-emerald-50"
                    : "border-slate-200 bg-white"
                }`}
              >
                {item.completed ? (
                  <CheckCircle className="h-5 w-5 text-emerald-600" />
                ) : (
                  <XCircle className="h-5 w-5 text-slate-300" />
                )}
                <span
                  className={item.completed ? "text-emerald-700" : "text-slate-600"}
                >
                  {item.item}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Bids */}
      {tender.bids.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Submitted Bids ({tender.bids.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="pb-3 text-left text-sm font-medium text-slate-600">Vendor</th>
                    <th className="pb-3 text-left text-sm font-medium text-slate-600">Submitted</th>
                    <th className="pb-3 text-left text-sm font-medium text-slate-600">Technical Score</th>
                    <th className="pb-3 text-left text-sm font-medium text-slate-600">Status</th>
                    <th className="pb-3 text-right text-sm font-medium text-slate-600">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {tender.bids.map((bid) => (
                    <tr key={bid.id} className="border-b border-slate-100">
                      <td className="py-4">
                        <p className="font-medium text-slate-900">{bid.vendorName}</p>
                        <p className="text-sm text-slate-500">{bid.id}</p>
                      </td>
                      <td className="py-4 text-sm text-slate-600">
                        {formatDate(bid.submittedAt)}
                      </td>
                      <td className="py-4">
                        {bid.finalTechnicalScore ? (
                          <span className="font-medium text-slate-900">
                            {bid.finalTechnicalScore.toFixed(1)}
                          </span>
                        ) : (
                          <span className="text-sm text-slate-500">Pending</span>
                        )}
                      </td>
                      <td className="py-4">
                        <Badge className={getStatusColor(bid.status)}>
                          {bid.status.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                        </Badge>
                      </td>
                      <td className="py-4 text-right">
                        <Button variant="ghost" size="sm">
                          <Eye className="mr-2 h-4 w-4" />
                          View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Status Change Dialog */}
      <Dialog open={showStatusDialog} onOpenChange={setShowStatusDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Status Change</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-slate-600">
              Are you sure you want to change the tender status to{" "}
              <span className="font-semibold">
                {nextStatus?.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
              </span>
              ?
            </p>
            {nextStatus === "published" && (
              <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50 p-4">
                <p className="text-sm text-blue-700">
                  Publishing this tender will make it visible to all registered vendors.
                </p>
              </div>
            )}
            {nextStatus === "cancelled" && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4">
                <p className="text-sm text-red-700">
                  Cancelling this tender is a permanent action and cannot be undone.
                </p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowStatusDialog(false)}>
              Cancel
            </Button>
            <Button
              variant={nextStatus === "cancelled" ? "destructive" : "default"}
              onClick={confirmStatusChange}
            >
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
