"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { 
  CheckCircle2, 
  XCircle, 
  Clock, 
  AlertTriangle, 
  Search,
  FileText,
  Users,
  DollarSign,
  ArrowRight,
  History,
  MessageSquare
} from "lucide-react";

export default function ApprovalsPage() {
  const { approvals, updateApproval, currentRole } = useStore();
  const [activeTab, setActiveTab] = useState("pending");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedApproval, setSelectedApproval] = useState<string | null>(null);
  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [approvalComment, setApprovalComment] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");

  const getApprovalsByStatus = (status: string) => {
    return approvals.filter(a => {
      if (status === "pending") return a.status === "pending";
      if (status === "approved") return a.status === "approved";
      if (status === "rejected") return a.status === "rejected";
      return true;
    });
  };

  const filteredApprovals = getApprovalsByStatus(activeTab).filter(a =>
    a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.referenceId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const canApprove = (approval: typeof approvals[0]) => {
    if (approval.status !== "pending") return false;
    const currentLevel = approval.approvalLevels[approval.currentLevel];
    if (!currentLevel) return false;
    
    // Map roles for demo purposes
    const roleMapping: Record<string, string[]> = {
      "ceo": ["CEO", "Managing Director"],
      "procurement_manager": ["Procurement Manager", "Procurement Officer"],
      "finance_director": ["Finance Director", "CFO"],
      "department_head": ["Department Head", "Manager"],
    };
    
    const allowedRoles = roleMapping[currentRole] || [];
    return allowedRoles.includes(currentLevel.role);
  };

  const handleApprove = () => {
    if (!selectedApproval) return;
    
    const approval = approvals.find(a => a.id === selectedApproval);
    if (!approval) return;

    const newLevels = [...approval.approvalLevels];
    newLevels[approval.currentLevel] = {
      ...newLevels[approval.currentLevel],
      status: "approved",
      approvedBy: currentRole,
      approvedAt: new Date().toISOString(),
      comments: approvalComment,
    };

    const isFullyApproved = approval.currentLevel >= approval.approvalLevels.length - 1;

    updateApproval(selectedApproval, {
      currentLevel: isFullyApproved ? approval.currentLevel : approval.currentLevel + 1,
      status: isFullyApproved ? "approved" : "pending",
      approvalLevels: newLevels,
    });

    setShowApproveDialog(false);
    setApprovalComment("");
    setSelectedApproval(null);
  };

  const handleReject = () => {
    if (!selectedApproval) return;
    
    const approval = approvals.find(a => a.id === selectedApproval);
    if (!approval) return;

    const newLevels = [...approval.approvalLevels];
    newLevels[approval.currentLevel] = {
      ...newLevels[approval.currentLevel],
      status: "rejected",
      approvedBy: currentRole,
      approvedAt: new Date().toISOString(),
      comments: rejectionReason,
    };

    updateApproval(selectedApproval, {
      status: "rejected",
      approvalLevels: newLevels,
    });

    setShowRejectDialog(false);
    setRejectionReason("");
    setSelectedApproval(null);
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "tender_award":
        return <FileText className="h-5 w-5 text-blue-600" />;
      case "vendor_registration":
        return <Users className="h-5 w-5 text-emerald-600" />;
      case "budget_approval":
        return <DollarSign className="h-5 w-5 text-purple-600" />;
      default:
        return <FileText className="h-5 w-5 text-gray-600" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge className="bg-amber-100 text-amber-700 border-amber-200"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
      case "approved":
        return <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200"><CheckCircle2 className="h-3 w-3 mr-1" />Approved</Badge>;
      case "rejected":
        return <Badge className="bg-red-100 text-red-700 border-red-200"><XCircle className="h-3 w-3 mr-1" />Rejected</Badge>;
      default:
        return null;
    }
  };

  const pendingCount = approvals.filter(a => a.status === "pending").length;
  const approvedCount = approvals.filter(a => a.status === "approved").length;
  const rejectedCount = approvals.filter(a => a.status === "rejected").length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Approval Workflow</h1>
          <p className="text-gray-500">Manage pending approvals and review decisions</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-100 rounded-lg">
                <Clock className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Pending</p>
                <p className="text-2xl font-bold">{pendingCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-100 rounded-lg">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Approved</p>
                <p className="text-2xl font-bold">{approvedCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <XCircle className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Rejected</p>
                <p className="text-2xl font-bold">{rejectedCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Requires Action</p>
                <p className="text-2xl font-bold">
                  {approvals.filter(a => canApprove(a)).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Approval Requests</CardTitle>
              <CardDescription>Review and process approval requests</CardDescription>
            </div>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search approvals..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="pending">
                Pending ({pendingCount})
              </TabsTrigger>
              <TabsTrigger value="approved">
                Approved ({approvedCount})
              </TabsTrigger>
              <TabsTrigger value="rejected">
                Rejected ({rejectedCount})
              </TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab} className="mt-4">
              {filteredApprovals.length === 0 ? (
                <div className="text-center py-12">
                  <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <FileText className="h-6 w-6 text-gray-400" />
                  </div>
                  <p className="text-gray-500">No {activeTab} approvals found</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredApprovals.map(approval => (
                    <div
                      key={approval.id}
                      className="border rounded-lg p-4 hover:border-gray-300 transition-colors"
                    >
                      <div className="flex items-start gap-4">
                        <div className="p-2 bg-gray-100 rounded-lg">
                          {getTypeIcon(approval.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-gray-900 truncate">
                              {approval.title}
                            </h3>
                            {getStatusBadge(approval.status)}
                          </div>
                          <p className="text-sm text-gray-500 mb-2">
                            {approval.description}
                          </p>
                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            <span>Ref: {approval.referenceId}</span>
                            <span>Requested by: {approval.requestedBy}</span>
                            <span>
                              {new Date(approval.requestedAt).toLocaleDateString()}
                            </span>
                          </div>

                          {/* Approval Progress */}
                          <div className="mt-4">
                            <p className="text-xs font-medium text-gray-500 mb-2">Approval Progress</p>
                            <div className="flex items-center gap-2">
                              {approval.approvalLevels.map((level, index) => (
                                <div key={index} className="flex items-center gap-2">
                                  <div className={`flex items-center gap-1 px-2 py-1 rounded text-xs ${
                                    level.status === "approved" 
                                      ? "bg-emerald-100 text-emerald-700"
                                      : level.status === "rejected"
                                      ? "bg-red-100 text-red-700"
                                      : index === approval.currentLevel && approval.status === "pending"
                                      ? "bg-amber-100 text-amber-700"
                                      : "bg-gray-100 text-gray-500"
                                  }`}>
                                    {level.status === "approved" ? (
                                      <CheckCircle2 className="h-3 w-3" />
                                    ) : level.status === "rejected" ? (
                                      <XCircle className="h-3 w-3" />
                                    ) : (
                                      <Clock className="h-3 w-3" />
                                    )}
                                    <span>{level.role}</span>
                                  </div>
                                  {index < approval.approvalLevels.length - 1 && (
                                    <ArrowRight className="h-3 w-3 text-gray-300" />
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                        
                        {canApprove(approval) && (
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                              onClick={() => {
                                setSelectedApproval(approval.id);
                                setShowRejectDialog(true);
                              }}
                            >
                              <XCircle className="h-4 w-4 mr-1" />
                              Reject
                            </Button>
                            <Button
                              size="sm"
                              className="bg-emerald-600 hover:bg-emerald-700"
                              onClick={() => {
                                setSelectedApproval(approval.id);
                                setShowApproveDialog(true);
                              }}
                            >
                              <CheckCircle2 className="h-4 w-4 mr-1" />
                              Approve
                            </Button>
                          </div>
                        )}
                      </div>

                      {/* Show approval history for completed items */}
                      {approval.status !== "pending" && (
                        <div className="mt-4 pt-4 border-t">
                          <p className="text-xs font-medium text-gray-500 mb-2 flex items-center gap-1">
                            <History className="h-3 w-3" />
                            Approval History
                          </p>
                          <div className="space-y-2">
                            {approval.approvalLevels
                              .filter(l => l.status !== "pending")
                              .map((level, index) => (
                                <div key={index} className="flex items-start gap-2 text-xs">
                                  {level.status === "approved" ? (
                                    <CheckCircle2 className="h-3 w-3 text-emerald-600 mt-0.5" />
                                  ) : (
                                    <XCircle className="h-3 w-3 text-red-600 mt-0.5" />
                                  )}
                                  <div>
                                    <span className="font-medium">{level.role}</span>
                                    <span className="text-gray-500"> - {level.status}</span>
                                    {level.approvedAt && (
                                      <span className="text-gray-400">
                                        {" "}on {new Date(level.approvedAt).toLocaleDateString()}
                                      </span>
                                    )}
                                    {level.comments && (
                                      <p className="text-gray-500 mt-1 flex items-start gap-1">
                                        <MessageSquare className="h-3 w-3 mt-0.5" />
                                        {level.comments}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Approve Dialog */}
      <Dialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Approve Request</DialogTitle>
            <DialogDescription>
              Add any comments before approving this request
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label>Comments (Optional)</Label>
            <Textarea
              value={approvalComment}
              onChange={(e) => setApprovalComment(e.target.value)}
              placeholder="Add your approval comments..."
              className="mt-2"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowApproveDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleApprove}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              Confirm Approval
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Request</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejection
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label>Rejection Reason *</Label>
            <Textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Explain why this request is being rejected..."
              className="mt-2"
              rows={4}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRejectDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleReject}
              disabled={!rejectionReason.trim()}
              variant="destructive"
            >
              Confirm Rejection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
