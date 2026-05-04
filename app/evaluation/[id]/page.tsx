"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ArrowLeft, FileText, Download, CheckCircle2, XCircle, AlertTriangle, Star, Award, Scale, Calculator, Send } from "lucide-react";

export default function EvaluationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { tenders, bids, vendors, currentRole, addApproval } = useStore();
  
  const tender = tenders.find(t => t.id === params.id);
  const tenderBids = bids.filter(b => b.tenderId === params.id);
  
  const [activeTab, setActiveTab] = useState("technical");
  const [technicalScores, setTechnicalScores] = useState<Record<string, Record<string, number>>>({});
  const [financialScores, setFinancialScores] = useState<Record<string, number>>({});
  const [comments, setComments] = useState<Record<string, string>>({});
  const [selectedWinner, setSelectedWinner] = useState<string | null>(null);
  const [showRecommendDialog, setShowRecommendDialog] = useState(false);
  const [recommendation, setRecommendation] = useState("");

  if (!tender) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-gray-500">Tender not found</p>
      </div>
    );
  }

  const technicalCriteria = [
    { id: "experience", name: "Relevant Experience", weight: 25 },
    { id: "methodology", name: "Technical Methodology", weight: 20 },
    { id: "team", name: "Team Qualifications", weight: 20 },
    { id: "timeline", name: "Proposed Timeline", weight: 15 },
    { id: "quality", name: "Quality Assurance Plan", weight: 20 },
  ];

  const calculateTechnicalScore = (bidId: string) => {
    const scores = technicalScores[bidId] || {};
    let totalScore = 0;
    let totalWeight = 0;
    
    technicalCriteria.forEach(criterion => {
      if (scores[criterion.id] !== undefined) {
        totalScore += (scores[criterion.id] / 10) * criterion.weight;
        totalWeight += criterion.weight;
      }
    });
    
    return totalWeight > 0 ? Math.round(totalScore) : 0;
  };

  const calculateFinancialScore = (bidId: string) => {
    const lowestBid = Math.min(...tenderBids.map(b => b.amount));
    const bid = tenderBids.find(b => b.id === bidId);
    if (!bid) return 0;
    
    return Math.round((lowestBid / bid.amount) * 100);
  };

  const calculateOverallScore = (bidId: string) => {
    const techScore = calculateTechnicalScore(bidId);
    const finScore = calculateFinancialScore(bidId);
    const techWeight = tender.evaluationCriteria?.technicalWeight || 70;
    const finWeight = tender.evaluationCriteria?.financialWeight || 30;
    
    return Math.round((techScore * techWeight + finScore * finWeight) / 100);
  };

  const handleScoreChange = (bidId: string, criterionId: string, score: number) => {
    setTechnicalScores(prev => ({
      ...prev,
      [bidId]: {
        ...(prev[bidId] || {}),
        [criterionId]: Math.min(10, Math.max(0, score))
      }
    }));
  };

  const handleSubmitRecommendation = () => {
    if (!selectedWinner) return;
    
    addApproval({
      id: `APR-${Date.now()}`,
      type: "tender_award",
      referenceId: tender.id,
      title: `Award Recommendation: ${tender.title}`,
      description: recommendation,
      requestedBy: "Procurement Officer",
      requestedAt: new Date().toISOString(),
      status: "pending",
      currentLevel: 0,
      approvalLevels: [
        { level: 1, role: "Procurement Manager", status: "pending" },
        { level: 2, role: "Finance Director", status: "pending" },
        { level: 3, role: "CEO", status: "pending" },
      ],
      metadata: {
        tenderId: tender.id,
        recommendedVendorId: selectedWinner,
        technicalScores,
        financialScores,
      }
    });
    
    setShowRecommendDialog(false);
    router.push("/approvals");
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-600";
    if (score >= 60) return "text-amber-600";
    return "text-red-600";
  };

  const getScoreBadge = (score: number) => {
    if (score >= 80) return <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">Excellent</Badge>;
    if (score >= 60) return <Badge className="bg-amber-100 text-amber-700 border-amber-200">Good</Badge>;
    return <Badge className="bg-red-100 text-red-700 border-red-200">Below Average</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">Bid Evaluation</h1>
          <p className="text-gray-500">{tender.title}</p>
        </div>
        <Button
          onClick={() => setShowRecommendDialog(true)}
          disabled={!selectedWinner}
          className="bg-emerald-600 hover:bg-emerald-700"
        >
          <Send className="h-4 w-4 mr-2" />
          Submit Recommendation
        </Button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <FileText className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Bids</p>
                <p className="text-2xl font-bold">{tenderBids.length}</p>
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
                <p className="text-sm text-gray-500">Qualified</p>
                <p className="text-2xl font-bold">{tenderBids.filter(b => b.status !== "rejected").length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-100 rounded-lg">
                <Scale className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Technical Weight</p>
                <p className="text-2xl font-bold">{tender.evaluationCriteria?.technicalWeight || 70}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Calculator className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Financial Weight</p>
                <p className="text-2xl font-bold">{tender.evaluationCriteria?.financialWeight || 30}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="technical">Technical Evaluation</TabsTrigger>
          <TabsTrigger value="financial">Financial Evaluation</TabsTrigger>
          <TabsTrigger value="comparison">Comparative Analysis</TabsTrigger>
          <TabsTrigger value="ranking">Final Ranking</TabsTrigger>
        </TabsList>

        <TabsContent value="technical" className="space-y-6">
          {tenderBids.map(bid => {
            const vendor = vendors.find(v => v.id === bid.vendorId);
            const techScore = calculateTechnicalScore(bid.id);
            
            return (
              <Card key={bid.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{vendor?.companyName || "Unknown Vendor"}</CardTitle>
                      <CardDescription>Bid Reference: {bid.id}</CardDescription>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">Technical Score</p>
                      <p className={`text-3xl font-bold ${getScoreColor(techScore)}`}>{techScore}%</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {technicalCriteria.map(criterion => (
                      <div key={criterion.id} className="flex items-center gap-4">
                        <div className="w-48">
                          <p className="font-medium text-sm">{criterion.name}</p>
                          <p className="text-xs text-gray-500">Weight: {criterion.weight}%</p>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-4">
                            <Input
                              type="number"
                              min="0"
                              max="10"
                              value={technicalScores[bid.id]?.[criterion.id] || ""}
                              onChange={(e) => handleScoreChange(bid.id, criterion.id, Number(e.target.value))}
                              placeholder="0-10"
                              className="w-20"
                            />
                            <Progress 
                              value={(technicalScores[bid.id]?.[criterion.id] || 0) * 10} 
                              className="flex-1 h-2"
                            />
                            <span className="text-sm text-gray-500 w-12">
                              {technicalScores[bid.id]?.[criterion.id] || 0}/10
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                    <div className="pt-4 border-t">
                      <Label>Evaluation Comments</Label>
                      <Textarea
                        value={comments[bid.id] || ""}
                        onChange={(e) => setComments(prev => ({ ...prev, [bid.id]: e.target.value }))}
                        placeholder="Add your evaluation comments..."
                        className="mt-2"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </TabsContent>

        <TabsContent value="financial" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Financial Comparison</CardTitle>
              <CardDescription>Bid amounts and financial scoring based on lowest price methodology</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Vendor</TableHead>
                    <TableHead className="text-right">Bid Amount</TableHead>
                    <TableHead className="text-right">Variance from Lowest</TableHead>
                    <TableHead className="text-right">Financial Score</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tenderBids
                    .sort((a, b) => a.amount - b.amount)
                    .map((bid, index) => {
                      const vendor = vendors.find(v => v.id === bid.vendorId);
                      const lowestBid = Math.min(...tenderBids.map(b => b.amount));
                      const variance = ((bid.amount - lowestBid) / lowestBid) * 100;
                      const finScore = calculateFinancialScore(bid.id);
                      
                      return (
                        <TableRow key={bid.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {index === 0 && <Award className="h-4 w-4 text-amber-500" />}
                              <span className="font-medium">{vendor?.companyName}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right font-mono">
                            LKR {bid.amount.toLocaleString()}
                          </TableCell>
                          <TableCell className="text-right">
                            {index === 0 ? (
                              <Badge className="bg-emerald-100 text-emerald-700">Lowest</Badge>
                            ) : (
                              <span className="text-red-600">+{variance.toFixed(1)}%</span>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <span className={`font-bold ${getScoreColor(finScore)}`}>{finScore}%</span>
                          </TableCell>
                          <TableCell>{getScoreBadge(finScore)}</TableCell>
                        </TableRow>
                      );
                    })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Budget Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-6">
                <div>
                  <p className="text-sm text-gray-500">Estimated Budget</p>
                  <p className="text-2xl font-bold">LKR {tender.estimatedValue?.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Lowest Bid</p>
                  <p className="text-2xl font-bold text-emerald-600">
                    LKR {Math.min(...tenderBids.map(b => b.amount)).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Potential Savings</p>
                  <p className="text-2xl font-bold text-blue-600">
                    LKR {((tender.estimatedValue || 0) - Math.min(...tenderBids.map(b => b.amount))).toLocaleString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="comparison">
          <Card>
            <CardHeader>
              <CardTitle>Side-by-Side Comparison</CardTitle>
              <CardDescription>Compare all bids across evaluation criteria</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-48">Criteria</TableHead>
                      {tenderBids.map(bid => {
                        const vendor = vendors.find(v => v.id === bid.vendorId);
                        return (
                          <TableHead key={bid.id} className="text-center min-w-32">
                            {vendor?.companyName}
                          </TableHead>
                        );
                      })}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {technicalCriteria.map(criterion => (
                      <TableRow key={criterion.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{criterion.name}</p>
                            <p className="text-xs text-gray-500">Weight: {criterion.weight}%</p>
                          </div>
                        </TableCell>
                        {tenderBids.map(bid => {
                          const score = technicalScores[bid.id]?.[criterion.id] || 0;
                          return (
                            <TableCell key={bid.id} className="text-center">
                              <div className="flex flex-col items-center gap-1">
                                <span className={`font-bold ${getScoreColor(score * 10)}`}>{score}/10</span>
                                <Progress value={score * 10} className="w-16 h-1" />
                              </div>
                            </TableCell>
                          );
                        })}
                      </TableRow>
                    ))}
                    <TableRow className="bg-gray-50">
                      <TableCell className="font-bold">Technical Score</TableCell>
                      {tenderBids.map(bid => {
                        const score = calculateTechnicalScore(bid.id);
                        return (
                          <TableCell key={bid.id} className="text-center">
                            <span className={`text-lg font-bold ${getScoreColor(score)}`}>{score}%</span>
                          </TableCell>
                        );
                      })}
                    </TableRow>
                    <TableRow className="bg-gray-50">
                      <TableCell className="font-bold">Financial Score</TableCell>
                      {tenderBids.map(bid => {
                        const score = calculateFinancialScore(bid.id);
                        return (
                          <TableCell key={bid.id} className="text-center">
                            <span className={`text-lg font-bold ${getScoreColor(score)}`}>{score}%</span>
                          </TableCell>
                        );
                      })}
                    </TableRow>
                    <TableRow className="bg-emerald-50">
                      <TableCell className="font-bold text-emerald-700">Overall Score</TableCell>
                      {tenderBids.map(bid => {
                        const score = calculateOverallScore(bid.id);
                        return (
                          <TableCell key={bid.id} className="text-center">
                            <span className={`text-xl font-bold ${getScoreColor(score)}`}>{score}%</span>
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ranking">
          <Card>
            <CardHeader>
              <CardTitle>Final Ranking & Recommendation</CardTitle>
              <CardDescription>Select the winning bid based on overall evaluation scores</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {tenderBids
                  .map(bid => ({
                    ...bid,
                    overallScore: calculateOverallScore(bid.id),
                    technicalScore: calculateTechnicalScore(bid.id),
                    financialScore: calculateFinancialScore(bid.id),
                    vendor: vendors.find(v => v.id === bid.vendorId),
                  }))
                  .sort((a, b) => b.overallScore - a.overallScore)
                  .map((bid, index) => (
                    <div
                      key={bid.id}
                      onClick={() => setSelectedWinner(bid.vendorId)}
                      className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                        selectedWinner === bid.vendorId
                          ? "border-emerald-500 bg-emerald-50"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg ${
                          index === 0 ? "bg-amber-100 text-amber-700" :
                          index === 1 ? "bg-gray-200 text-gray-700" :
                          index === 2 ? "bg-orange-100 text-orange-700" :
                          "bg-gray-100 text-gray-600"
                        }`}>
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-lg">{bid.vendor?.companyName}</h3>
                            {index === 0 && (
                              <Badge className="bg-amber-100 text-amber-700 border-amber-200">
                                <Star className="h-3 w-3 mr-1" />
                                Top Ranked
                              </Badge>
                            )}
                            {selectedWinner === bid.vendorId && (
                              <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">
                                <CheckCircle2 className="h-3 w-3 mr-1" />
                                Selected
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-gray-500">Bid Amount: LKR {bid.amount.toLocaleString()}</p>
                        </div>
                        <div className="grid grid-cols-3 gap-6 text-center">
                          <div>
                            <p className="text-xs text-gray-500">Technical</p>
                            <p className={`font-bold ${getScoreColor(bid.technicalScore)}`}>{bid.technicalScore}%</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Financial</p>
                            <p className={`font-bold ${getScoreColor(bid.financialScore)}`}>{bid.financialScore}%</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Overall</p>
                            <p className={`text-xl font-bold ${getScoreColor(bid.overallScore)}`}>{bid.overallScore}%</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={showRecommendDialog} onOpenChange={setShowRecommendDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Submit Award Recommendation</DialogTitle>
            <DialogDescription>
              This recommendation will be sent for multi-level approval
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Recommended Vendor</Label>
              <p className="font-semibold mt-1">
                {vendors.find(v => v.id === selectedWinner)?.companyName}
              </p>
            </div>
            <div>
              <Label>Recommendation Justification</Label>
              <Textarea
                value={recommendation}
                onChange={(e) => setRecommendation(e.target.value)}
                placeholder="Provide detailed justification for this recommendation..."
                rows={4}
                className="mt-2"
              />
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm font-medium text-gray-700 mb-2">Approval Chain</p>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold">1</div>
                  <span>Procurement Manager</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold">2</div>
                  <span>Finance Director</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold">3</div>
                  <span>CEO</span>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRecommendDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmitRecommendation}
              disabled={!recommendation.trim()}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              Submit for Approval
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
