"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
  AreaChart,
  Area
} from "recharts";
import { 
  Download, 
  FileText, 
  TrendingUp, 
  TrendingDown,
  Calendar,
  Filter,
  Printer,
  Share2
} from "lucide-react";

const COLORS = ["#059669", "#0284c7", "#7c3aed", "#dc2626", "#d97706"];

export default function ReportsPage() {
  const { tenders, bids, vendors, approvals } = useStore();
  const [activeTab, setActiveTab] = useState("procurement");
  const [dateRange, setDateRange] = useState("thisYear");
  const [category, setCategory] = useState("all");

  // Procurement Summary Data
  const procurementByCategory = [
    { name: "Fuel Supply", value: 45, amount: 125000000 },
    { name: "Equipment", value: 25, amount: 65000000 },
    { name: "Services", value: 20, amount: 48000000 },
    { name: "Maintenance", value: 10, amount: 22000000 },
  ];

  const monthlyTrend = [
    { month: "Jan", tenders: 12, bids: 45, value: 25 },
    { month: "Feb", tenders: 15, bids: 52, value: 32 },
    { month: "Mar", tenders: 18, bids: 68, value: 45 },
    { month: "Apr", tenders: 14, bids: 48, value: 38 },
    { month: "May", tenders: 22, bids: 85, value: 58 },
    { month: "Jun", tenders: 19, bids: 72, value: 48 },
  ];

  const vendorPerformance = [
    { name: "Ceylon Petroleum", score: 92, contracts: 8, value: 45000000 },
    { name: "Lanka Fuel Corp", score: 88, contracts: 6, value: 32000000 },
    { name: "Island Lubricants", score: 85, contracts: 5, value: 28000000 },
    { name: "Petro Services", score: 82, contracts: 4, value: 22000000 },
    { name: "Quality Fuels", score: 78, contracts: 3, value: 18000000 },
  ];

  const savingsAnalysis = [
    { month: "Jan", budget: 30, actual: 25, savings: 5 },
    { month: "Feb", budget: 35, actual: 32, savings: 3 },
    { month: "Mar", budget: 50, actual: 45, savings: 5 },
    { month: "Apr", budget: 42, actual: 38, savings: 4 },
    { month: "May", budget: 65, actual: 58, savings: 7 },
    { month: "Jun", budget: 55, actual: 48, savings: 7 },
  ];

  const tenderStatusData = [
    { name: "Completed", value: tenders.filter(t => t.status === "completed").length || 15 },
    { name: "Active", value: tenders.filter(t => t.status === "active").length || 8 },
    { name: "Pending", value: tenders.filter(t => t.status === "draft").length || 5 },
    { name: "Cancelled", value: 2 },
  ];

  const complianceData = [
    { metric: "On-time Delivery", target: 95, actual: 92, status: "warning" },
    { metric: "Budget Compliance", target: 100, actual: 98, status: "success" },
    { metric: "Documentation Complete", target: 100, actual: 100, status: "success" },
    { metric: "Vendor Qualification", target: 90, actual: 95, status: "success" },
    { metric: "Approval Timeline", target: 85, actual: 78, status: "danger" },
  ];

  const totalProcurementValue = procurementByCategory.reduce((sum, cat) => sum + cat.amount, 0);
  const totalSavings = savingsAnalysis.reduce((sum, month) => sum + month.savings, 0) * 1000000;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
          <p className="text-gray-500">Comprehensive procurement insights and reporting</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-40">
              <Calendar className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="thisMonth">This Month</SelectItem>
              <SelectItem value="lastMonth">Last Month</SelectItem>
              <SelectItem value="thisQuarter">This Quarter</SelectItem>
              <SelectItem value="thisYear">This Year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">
            <Printer className="h-4 w-4 mr-2" />
            Print
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Procurement</p>
                <p className="text-2xl font-bold">LKR {(totalProcurementValue / 1000000).toFixed(0)}M</p>
              </div>
              <div className="flex items-center text-emerald-600 text-sm">
                <TrendingUp className="h-4 w-4 mr-1" />
                +12.5%
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Cost Savings</p>
                <p className="text-2xl font-bold">LKR {(totalSavings / 1000000).toFixed(0)}M</p>
              </div>
              <div className="flex items-center text-emerald-600 text-sm">
                <TrendingUp className="h-4 w-4 mr-1" />
                +8.2%
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Active Vendors</p>
                <p className="text-2xl font-bold">{vendors.length || 24}</p>
              </div>
              <div className="flex items-center text-emerald-600 text-sm">
                <TrendingUp className="h-4 w-4 mr-1" />
                +4
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Avg. Cycle Time</p>
                <p className="text-2xl font-bold">18 days</p>
              </div>
              <div className="flex items-center text-emerald-600 text-sm">
                <TrendingDown className="h-4 w-4 mr-1" />
                -3 days
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="procurement">Procurement Analysis</TabsTrigger>
          <TabsTrigger value="vendor">Vendor Performance</TabsTrigger>
          <TabsTrigger value="financial">Financial Reports</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
        </TabsList>

        <TabsContent value="procurement" className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Procurement by Category</CardTitle>
                <CardDescription>Distribution of procurement value by category</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={procurementByCategory}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={2}
                        dataKey="value"
                        label={({ name, value }) => `${name}: ${value}%`}
                      >
                        {procurementByCategory.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => `${value}%`} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Tender Status Distribution</CardTitle>
                <CardDescription>Current status of all tenders</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={tenderStatusData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                      <XAxis type="number" />
                      <YAxis dataKey="name" type="category" width={80} />
                      <Tooltip />
                      <Bar dataKey="value" fill="#0284c7" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Monthly Procurement Trend</CardTitle>
              <CardDescription>Tender and bid activity over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlyTrend}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="month" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Legend />
                    <Line 
                      yAxisId="left"
                      type="monotone" 
                      dataKey="tenders" 
                      stroke="#0284c7" 
                      strokeWidth={2}
                      name="Tenders"
                    />
                    <Line 
                      yAxisId="left"
                      type="monotone" 
                      dataKey="bids" 
                      stroke="#059669" 
                      strokeWidth={2}
                      name="Bids"
                    />
                    <Line 
                      yAxisId="right"
                      type="monotone" 
                      dataKey="value" 
                      stroke="#7c3aed" 
                      strokeWidth={2}
                      name="Value (M)"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="vendor" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Top Performing Vendors</CardTitle>
              <CardDescription>Vendor rankings based on performance scores</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Rank</TableHead>
                    <TableHead>Vendor Name</TableHead>
                    <TableHead className="text-center">Performance Score</TableHead>
                    <TableHead className="text-center">Contracts</TableHead>
                    <TableHead className="text-right">Total Value</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {vendorPerformance.map((vendor, index) => (
                    <TableRow key={vendor.name}>
                      <TableCell>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                          index === 0 ? "bg-amber-100 text-amber-700" :
                          index === 1 ? "bg-gray-200 text-gray-700" :
                          index === 2 ? "bg-orange-100 text-orange-700" :
                          "bg-gray-100 text-gray-500"
                        }`}>
                          {index + 1}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{vendor.name}</TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full ${
                                vendor.score >= 90 ? "bg-emerald-500" :
                                vendor.score >= 80 ? "bg-blue-500" :
                                "bg-amber-500"
                              }`}
                              style={{ width: `${vendor.score}%` }}
                            />
                          </div>
                          <span className="font-medium">{vendor.score}%</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">{vendor.contracts}</TableCell>
                      <TableCell className="text-right font-mono">
                        LKR {(vendor.value / 1000000).toFixed(1)}M
                      </TableCell>
                      <TableCell>
                        <Badge className={
                          vendor.score >= 90 ? "bg-emerald-100 text-emerald-700" :
                          vendor.score >= 80 ? "bg-blue-100 text-blue-700" :
                          "bg-amber-100 text-amber-700"
                        }>
                          {vendor.score >= 90 ? "Excellent" : vendor.score >= 80 ? "Good" : "Average"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Vendor Distribution by Category</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { category: "Fuel Supply", count: 12, percentage: 40 },
                    { category: "Equipment", count: 8, percentage: 27 },
                    { category: "Services", count: 6, percentage: 20 },
                    { category: "Maintenance", count: 4, percentage: 13 },
                  ].map(cat => (
                    <div key={cat.category}>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span>{cat.category}</span>
                        <span className="font-medium">{cat.count} vendors</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${cat.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Vendor Response Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">Average Bid Response Time</p>
                      <p className="text-2xl font-bold">4.2 days</p>
                    </div>
                    <Badge className="bg-emerald-100 text-emerald-700">Improving</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">Bid Participation Rate</p>
                      <p className="text-2xl font-bold">78%</p>
                    </div>
                    <Badge className="bg-blue-100 text-blue-700">Good</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">Document Compliance Rate</p>
                      <p className="text-2xl font-bold">92%</p>
                    </div>
                    <Badge className="bg-emerald-100 text-emerald-700">Excellent</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="financial" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Budget vs Actual Spending</CardTitle>
              <CardDescription>Monthly comparison of budgeted and actual procurement spending</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={savingsAnalysis}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => `LKR ${value}M`} />
                    <Legend />
                    <Area 
                      type="monotone" 
                      dataKey="budget" 
                      stackId="1"
                      stroke="#0284c7" 
                      fill="#0284c7"
                      fillOpacity={0.3}
                      name="Budget"
                    />
                    <Area 
                      type="monotone" 
                      dataKey="actual" 
                      stackId="2"
                      stroke="#059669" 
                      fill="#059669"
                      fillOpacity={0.3}
                      name="Actual"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Cost Savings Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-500">Total Budget</p>
                    <p className="text-2xl font-bold">LKR 277M</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Total Spent</p>
                    <p className="text-2xl font-bold text-blue-600">LKR 246M</p>
                  </div>
                  <div className="pt-4 border-t">
                    <p className="text-sm text-gray-500">Total Savings</p>
                    <p className="text-3xl font-bold text-emerald-600">LKR 31M</p>
                    <p className="text-sm text-emerald-600">11.2% under budget</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Payment Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { status: "Paid", amount: 180, color: "bg-emerald-500" },
                    { status: "Processing", amount: 45, color: "bg-blue-500" },
                    { status: "Pending", amount: 21, color: "bg-amber-500" },
                  ].map(item => (
                    <div key={item.status} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${item.color}`} />
                        <span>{item.status}</span>
                      </div>
                      <span className="font-medium">LKR {item.amount}M</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Financial Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Avg. Contract Value</span>
                    <span className="font-medium">LKR 8.2M</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Largest Contract</span>
                    <span className="font-medium">LKR 45M</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Payment Terms</span>
                    <span className="font-medium">Net 30</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">On-time Payment</span>
                    <span className="font-medium text-emerald-600">96%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="compliance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Compliance Scorecard</CardTitle>
              <CardDescription>Key compliance metrics against targets</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Metric</TableHead>
                    <TableHead className="text-center">Target</TableHead>
                    <TableHead className="text-center">Actual</TableHead>
                    <TableHead className="text-center">Variance</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {complianceData.map(item => (
                    <TableRow key={item.metric}>
                      <TableCell className="font-medium">{item.metric}</TableCell>
                      <TableCell className="text-center">{item.target}%</TableCell>
                      <TableCell className="text-center font-medium">{item.actual}%</TableCell>
                      <TableCell className="text-center">
                        <span className={item.actual >= item.target ? "text-emerald-600" : "text-red-600"}>
                          {item.actual >= item.target ? "+" : ""}{item.actual - item.target}%
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge className={
                          item.status === "success" ? "bg-emerald-100 text-emerald-700" :
                          item.status === "warning" ? "bg-amber-100 text-amber-700" :
                          "bg-red-100 text-red-700"
                        }>
                          {item.status === "success" ? "On Track" :
                           item.status === "warning" ? "Monitor" : "Action Required"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Audit Trail Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { action: "Tender Publications", count: 30, compliant: 30 },
                    { action: "Bid Evaluations", count: 28, compliant: 27 },
                    { action: "Award Decisions", count: 25, compliant: 25 },
                    { action: "Contract Amendments", count: 12, compliant: 11 },
                  ].map(item => (
                    <div key={item.action} className="flex items-center justify-between">
                      <span>{item.action}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-500">
                          {item.compliant}/{item.count}
                        </span>
                        <Badge className={
                          item.compliant === item.count 
                            ? "bg-emerald-100 text-emerald-700" 
                            : "bg-amber-100 text-amber-700"
                        }>
                          {Math.round((item.compliant / item.count) * 100)}%
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Compliance Issues</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { issue: "Late document submission", severity: "low", date: "2024-01-15" },
                    { issue: "Missing vendor certification", severity: "medium", date: "2024-01-12" },
                    { issue: "Approval timeline exceeded", severity: "high", date: "2024-01-10" },
                  ].map((item, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                      <div className={`w-2 h-2 rounded-full mt-2 ${
                        item.severity === "high" ? "bg-red-500" :
                        item.severity === "medium" ? "bg-amber-500" :
                        "bg-blue-500"
                      }`} />
                      <div>
                        <p className="font-medium text-sm">{item.issue}</p>
                        <p className="text-xs text-gray-500">{item.date}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
