"use client"

import { useState } from "react"
import { useStore, formatDate, getStatusColor } from "@/lib/store"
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Plus,
  Search,
  Filter,
  Eye,
  CheckCircle,
  XCircle,
  AlertTriangle,
  MoreHorizontal,
  FileText,
  Ban,
  RotateCcw,
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import Link from "next/link"

export default function VendorsPage() {
  const { vendors, addVendor, updateVendor, addNotification } = useStore()
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [isRegisterOpen, setIsRegisterOpen] = useState(false)
  const [isDebarmentOpen, setIsDebarmentOpen] = useState(false)
  const [selectedVendor, setSelectedVendor] = useState<string | null>(null)
  const [debarmentReason, setDebarmentReason] = useState("")

  // Form state for new vendor
  const [newVendor, setNewVendor] = useState({
    companyName: "",
    registrationNumber: "",
    email: "",
    phone: "",
    address: "",
    category: "",
  })

  const filteredVendors = vendors.filter((vendor) => {
    const matchesSearch =
      vendor.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      vendor.registrationNumber.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === "all" || vendor.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const handleRegisterVendor = () => {
    const vendor = {
      id: `v${Date.now()}`,
      ...newVendor,
      status: "pending" as const,
      documents: [],
      createdAt: new Date().toISOString(),
    }
    addVendor(vendor)
    addNotification({
      id: `n${Date.now()}`,
      type: "vendor",
      title: "New Vendor Registration",
      message: `${newVendor.companyName} has registered and is pending approval`,
      read: false,
      createdAt: new Date().toISOString(),
    })
    setIsRegisterOpen(false)
    setNewVendor({
      companyName: "",
      registrationNumber: "",
      email: "",
      phone: "",
      address: "",
      category: "",
    })
  }

  const handleApproveVendor = (vendorId: string) => {
    updateVendor(vendorId, { status: "active" })
    const vendor = vendors.find((v) => v.id === vendorId)
    addNotification({
      id: `n${Date.now()}`,
      type: "vendor",
      title: "Vendor Approved",
      message: `${vendor?.companyName} has been approved and is now active`,
      read: false,
      createdAt: new Date().toISOString(),
    })
  }

  const handleSuspendVendor = (vendorId: string) => {
    if (!debarmentReason) return
    updateVendor(vendorId, {
      status: "suspended",
      debarmentReason,
      debarmentDate: new Date().toISOString(),
    })
    const vendor = vendors.find((v) => v.id === vendorId)
    addNotification({
      id: `n${Date.now()}`,
      type: "vendor",
      title: "Vendor Suspended",
      message: `${vendor?.companyName} has been suspended`,
      read: false,
      createdAt: new Date().toISOString(),
    })
    setIsDebarmentOpen(false)
    setSelectedVendor(null)
    setDebarmentReason("")
  }

  const handleReinstateVendor = (vendorId: string) => {
    updateVendor(vendorId, {
      status: "active",
      debarmentReason: undefined,
      debarmentDate: undefined,
    })
    const vendor = vendors.find((v) => v.id === vendorId)
    addNotification({
      id: `n${Date.now()}`,
      type: "vendor",
      title: "Vendor Reinstated",
      message: `${vendor?.companyName} has been reinstated`,
      read: false,
      createdAt: new Date().toISOString(),
    })
  }

  const getDocumentStatusIcon = (status: string) => {
    switch (status) {
      case "valid":
        return <CheckCircle className="h-4 w-4 text-emerald-500" />
      case "expiring":
        return <AlertTriangle className="h-4 w-4 text-amber-500" />
      case "expired":
        return <XCircle className="h-4 w-4 text-red-500" />
      default:
        return null
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Vendor Management</h1>
          <p className="text-slate-600">Register, approve, and manage vendor accounts</p>
        </div>
        <Dialog open={isRegisterOpen} onOpenChange={setIsRegisterOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Register Vendor
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Register New Vendor</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="companyName">Company Name</Label>
                  <Input
                    id="companyName"
                    value={newVendor.companyName}
                    onChange={(e) => setNewVendor({ ...newVendor, companyName: e.target.value })}
                    placeholder="Enter company name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="registrationNumber">Registration Number</Label>
                  <Input
                    id="registrationNumber"
                    value={newVendor.registrationNumber}
                    onChange={(e) => setNewVendor({ ...newVendor, registrationNumber: e.target.value })}
                    placeholder="e.g., PV123456"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={newVendor.email}
                    onChange={(e) => setNewVendor({ ...newVendor, email: e.target.value })}
                    placeholder="contact@company.lk"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={newVendor.phone}
                    onChange={(e) => setNewVendor({ ...newVendor, phone: e.target.value })}
                    placeholder="+94 11 1234567"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Textarea
                  id="address"
                  value={newVendor.address}
                  onChange={(e) => setNewVendor({ ...newVendor, address: e.target.value })}
                  placeholder="Enter full address"
                  rows={2}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select
                  value={newVendor.category}
                  onValueChange={(value) => setNewVendor({ ...newVendor, category: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Fuel & Lubricants">Fuel & Lubricants</SelectItem>
                    <SelectItem value="Equipment & Machinery">Equipment & Machinery</SelectItem>
                    <SelectItem value="Transportation & Logistics">Transportation & Logistics</SelectItem>
                    <SelectItem value="IT & Technology">IT & Technology</SelectItem>
                    <SelectItem value="Safety & Compliance">Safety & Compliance</SelectItem>
                    <SelectItem value="Professional Services">Professional Services</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Required Documents</Label>
                <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4">
                  <p className="text-sm text-slate-600">
                    Upload required documents: Business Registration, Tax Clearance, Insurance Certificate
                  </p>
                  <Button variant="outline" size="sm" className="mt-2">
                    <FileText className="mr-2 h-4 w-4" />
                    Upload Documents
                  </Button>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsRegisterOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleRegisterVendor}>Submit Registration</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-slate-900">{vendors.length}</div>
            <p className="text-sm text-slate-600">Total Vendors</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-emerald-600">{vendors.filter((v) => v.status === "active").length}</div>
            <p className="text-sm text-slate-600">Active</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-amber-600">{vendors.filter((v) => v.status === "pending").length}</div>
            <p className="text-sm text-slate-600">Pending Approval</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-red-600">{vendors.filter((v) => v.status === "suspended").length}</div>
            <p className="text-sm text-slate-600">Suspended</p>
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
                placeholder="Search by company name or registration number..."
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
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
                <SelectItem value="debarred">Debarred</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Vendors Table */}
      <Card>
        <CardHeader>
          <CardTitle>Vendors ({filteredVendors.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="pb-3 text-left text-sm font-medium text-slate-600">Company</th>
                  <th className="pb-3 text-left text-sm font-medium text-slate-600">Registration</th>
                  <th className="pb-3 text-left text-sm font-medium text-slate-600">Category</th>
                  <th className="pb-3 text-left text-sm font-medium text-slate-600">Documents</th>
                  <th className="pb-3 text-left text-sm font-medium text-slate-600">Status</th>
                  <th className="pb-3 text-left text-sm font-medium text-slate-600">Registered</th>
                  <th className="pb-3 text-right text-sm font-medium text-slate-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredVendors.map((vendor) => (
                  <tr key={vendor.id} className="border-b border-slate-100">
                    <td className="py-4">
                      <p className="font-medium text-slate-900">{vendor.companyName}</p>
                      <p className="text-sm text-slate-500">{vendor.email}</p>
                    </td>
                    <td className="py-4 text-sm text-slate-600">{vendor.registrationNumber}</td>
                    <td className="py-4 text-sm text-slate-600">{vendor.category}</td>
                    <td className="py-4">
                      <div className="flex items-center gap-1">
                        {vendor.documents.map((doc, index) => (
                          <span key={index} title={`${doc.name}: ${doc.status}`}>
                            {getDocumentStatusIcon(doc.status)}
                          </span>
                        ))}
                        {vendor.documents.length === 0 && (
                          <span className="text-xs text-slate-400">No documents</span>
                        )}
                      </div>
                    </td>
                    <td className="py-4">
                      <Badge className={getStatusColor(vendor.status)}>
                        {vendor.status.charAt(0).toUpperCase() + vendor.status.slice(1)}
                      </Badge>
                    </td>
                    <td className="py-4 text-sm text-slate-600">{formatDate(vendor.createdAt)}</td>
                    <td className="py-4 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link href={`/vendors/${vendor.id}`}>
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </Link>
                          </DropdownMenuItem>
                          {vendor.status === "pending" && (
                            <DropdownMenuItem onClick={() => handleApproveVendor(vendor.id)}>
                              <CheckCircle className="mr-2 h-4 w-4 text-emerald-500" />
                              Approve
                            </DropdownMenuItem>
                          )}
                          {vendor.status === "active" && (
                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedVendor(vendor.id)
                                setIsDebarmentOpen(true)
                              }}
                              className="text-red-600"
                            >
                              <Ban className="mr-2 h-4 w-4" />
                              Suspend
                            </DropdownMenuItem>
                          )}
                          {vendor.status === "suspended" && (
                            <DropdownMenuItem onClick={() => handleReinstateVendor(vendor.id)}>
                              <RotateCcw className="mr-2 h-4 w-4 text-emerald-500" />
                              Reinstate
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem>
                            <FileText className="mr-2 h-4 w-4" />
                            View Documents
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Debarment Dialog */}
      <Dialog open={isDebarmentOpen} onOpenChange={setIsDebarmentOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Suspend Vendor</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-slate-600">
              Please provide a reason for suspending this vendor. This action will be logged in the audit trail.
            </p>
            <div className="space-y-2">
              <Label htmlFor="reason">Suspension Reason</Label>
              <Textarea
                id="reason"
                value={debarmentReason}
                onChange={(e) => setDebarmentReason(e.target.value)}
                placeholder="Enter detailed reason for suspension..."
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDebarmentOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => selectedVendor && handleSuspendVendor(selectedVendor)}
              disabled={!debarmentReason}
            >
              Confirm Suspension
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
