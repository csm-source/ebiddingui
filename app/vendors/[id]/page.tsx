"use client"

import { useParams, useRouter } from "next/navigation"
import { useStore, formatDate, getStatusColor } from "@/lib/store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  ArrowLeft,
  Building,
  Mail,
  Phone,
  MapPin,
  FileText,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Calendar,
  Ban,
  RotateCcw,
} from "lucide-react"
import Link from "next/link"

export default function VendorDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { vendors, updateVendor, addNotification } = useStore()

  const vendor = vendors.find((v) => v.id === params.id)

  if (!vendor) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-lg text-slate-600">Vendor not found</p>
        <Link href="/vendors">
          <Button variant="outline" className="mt-4">
            Back to Vendors
          </Button>
        </Link>
      </div>
    )
  }

  const handleApprove = () => {
    updateVendor(vendor.id, { status: "active" })
    addNotification({
      id: `n${Date.now()}`,
      type: "vendor",
      title: "Vendor Approved",
      message: `${vendor.companyName} has been approved`,
      read: false,
      createdAt: new Date().toISOString(),
    })
  }

  const handleSuspend = () => {
    updateVendor(vendor.id, {
      status: "suspended",
      debarmentDate: new Date().toISOString(),
    })
    addNotification({
      id: `n${Date.now()}`,
      type: "vendor",
      title: "Vendor Suspended",
      message: `${vendor.companyName} has been suspended`,
      read: false,
      createdAt: new Date().toISOString(),
    })
  }

  const handleReinstate = () => {
    updateVendor(vendor.id, {
      status: "active",
      debarmentReason: undefined,
      debarmentDate: undefined,
    })
    addNotification({
      id: `n${Date.now()}`,
      type: "vendor",
      title: "Vendor Reinstated",
      message: `${vendor.companyName} has been reinstated`,
      read: false,
      createdAt: new Date().toISOString(),
    })
  }

  const getDocumentStatusBadge = (status: string) => {
    switch (status) {
      case "valid":
        return (
          <Badge className="bg-emerald-100 text-emerald-700">
            <CheckCircle className="mr-1 h-3 w-3" />
            Valid
          </Badge>
        )
      case "expiring":
        return (
          <Badge className="bg-amber-100 text-amber-700">
            <AlertTriangle className="mr-1 h-3 w-3" />
            Expiring Soon
          </Badge>
        )
      case "expired":
        return (
          <Badge className="bg-red-100 text-red-700">
            <XCircle className="mr-1 h-3 w-3" />
            Expired
          </Badge>
        )
      default:
        return null
    }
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
              <h1 className="text-2xl font-bold text-slate-900">{vendor.companyName}</h1>
              <Badge className={getStatusColor(vendor.status)}>
                {vendor.status.charAt(0).toUpperCase() + vendor.status.slice(1)}
              </Badge>
            </div>
            <p className="text-slate-600">{vendor.registrationNumber}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {vendor.status === "pending" && (
            <Button onClick={handleApprove} className="gap-2">
              <CheckCircle className="h-4 w-4" />
              Approve Vendor
            </Button>
          )}
          {vendor.status === "active" && (
            <Button variant="destructive" onClick={handleSuspend} className="gap-2">
              <Ban className="h-4 w-4" />
              Suspend Vendor
            </Button>
          )}
          {vendor.status === "suspended" && (
            <Button onClick={handleReinstate} className="gap-2">
              <RotateCcw className="h-4 w-4" />
              Reinstate Vendor
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Company Information */}
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="h-5 w-5" />
              Company Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-slate-600">Company Name</p>
                <p className="text-slate-900">{vendor.companyName}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-600">Registration Number</p>
                <p className="text-slate-900">{vendor.registrationNumber}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-600">Category</p>
                <p className="text-slate-900">{vendor.category}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-600">Registration Date</p>
                <p className="text-slate-900">{formatDate(vendor.createdAt)}</p>
              </div>
            </div>
            <div className="border-t border-slate-200 pt-4">
              <div className="flex items-center gap-2 text-slate-600">
                <Mail className="h-4 w-4" />
                <span>{vendor.email}</span>
              </div>
              <div className="mt-2 flex items-center gap-2 text-slate-600">
                <Phone className="h-4 w-4" />
                <span>{vendor.phone}</span>
              </div>
              <div className="mt-2 flex items-start gap-2 text-slate-600">
                <MapPin className="mt-0.5 h-4 w-4" />
                <span>{vendor.address}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Status Card */}
        <Card>
          <CardHeader>
            <CardTitle>Status & Compliance</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-sm font-medium text-slate-600">Current Status</p>
              <div className="mt-2">
                <Badge className={`${getStatusColor(vendor.status)} text-base px-3 py-1`}>
                  {vendor.status.charAt(0).toUpperCase() + vendor.status.slice(1)}
                </Badge>
              </div>
            </div>
            {vendor.debarmentReason && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                <p className="text-sm font-medium text-red-800">Suspension Reason</p>
                <p className="mt-1 text-sm text-red-700">{vendor.debarmentReason}</p>
                {vendor.debarmentDate && (
                  <p className="mt-2 text-xs text-red-600">
                    Suspended on {formatDate(vendor.debarmentDate)}
                  </p>
                )}
              </div>
            )}
            <div>
              <p className="text-sm font-medium text-slate-600">Document Compliance</p>
              <div className="mt-2">
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full ${
                      vendor.documents.filter((d) => d.status === "valid").length === vendor.documents.length
                        ? "bg-emerald-500"
                        : vendor.documents.some((d) => d.status === "expired")
                        ? "bg-red-500"
                        : "bg-amber-500"
                    }`}
                    style={{
                      width: `${
                        vendor.documents.length > 0
                          ? (vendor.documents.filter((d) => d.status === "valid").length /
                              vendor.documents.length) *
                            100
                          : 0
                      }%`,
                    }}
                  />
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {vendor.documents.filter((d) => d.status === "valid").length} of {vendor.documents.length} documents valid
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Documents */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Documents
          </CardTitle>
        </CardHeader>
        <CardContent>
          {vendor.documents.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg bg-slate-50 py-12">
              <FileText className="h-12 w-12 text-slate-300" />
              <p className="mt-2 text-slate-600">No documents uploaded yet</p>
              <Button variant="outline" className="mt-4">
                Upload Documents
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="pb-3 text-left text-sm font-medium text-slate-600">Document</th>
                    <th className="pb-3 text-left text-sm font-medium text-slate-600">Expiry Date</th>
                    <th className="pb-3 text-left text-sm font-medium text-slate-600">Status</th>
                    <th className="pb-3 text-right text-sm font-medium text-slate-600">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {vendor.documents.map((doc, index) => (
                    <tr key={index} className="border-b border-slate-100">
                      <td className="py-4">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-slate-400" />
                          <span className="font-medium text-slate-900">{doc.name}</span>
                        </div>
                      </td>
                      <td className="py-4">
                        <div className="flex items-center gap-2 text-slate-600">
                          <Calendar className="h-4 w-4" />
                          {formatDate(doc.expiryDate)}
                        </div>
                      </td>
                      <td className="py-4">{getDocumentStatusBadge(doc.status)}</td>
                      <td className="py-4 text-right">
                        <Button variant="ghost" size="sm">
                          View
                        </Button>
                        <Button variant="ghost" size="sm">
                          Replace
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Activity Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>Activity Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100">
                  <Building className="h-4 w-4 text-blue-600" />
                </div>
                <div className="h-full w-px bg-slate-200" />
              </div>
              <div className="pb-4">
                <p className="font-medium text-slate-900">Vendor Registered</p>
                <p className="text-sm text-slate-600">{formatDate(vendor.createdAt)}</p>
              </div>
            </div>
            {vendor.status === "active" && (
              <div className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100">
                    <CheckCircle className="h-4 w-4 text-emerald-600" />
                  </div>
                </div>
                <div>
                  <p className="font-medium text-slate-900">Vendor Approved</p>
                  <p className="text-sm text-slate-600">Account activated</p>
                </div>
              </div>
            )}
            {vendor.status === "suspended" && vendor.debarmentDate && (
              <div className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-100">
                    <Ban className="h-4 w-4 text-red-600" />
                  </div>
                </div>
                <div>
                  <p className="font-medium text-slate-900">Vendor Suspended</p>
                  <p className="text-sm text-slate-600">{formatDate(vendor.debarmentDate)}</p>
                  {vendor.debarmentReason && (
                    <p className="text-sm text-red-600">{vendor.debarmentReason}</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
