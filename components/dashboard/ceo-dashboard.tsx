"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useStore, formatCurrency } from "@/lib/store"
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
  Area,
} from "recharts"
import {
  FileText,
  Clock,
  Users,
  AlertTriangle,
  TrendingUp,
  Shield,
  DollarSign,
  AlertCircle,
  Activity,
  Target,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"

const COLORS = ["#2563eb", "#16a34a", "#eab308", "#dc2626", "#8b5cf6", "#06b6d4"]

export function CEODashboard() {
  const { tenders, vendors, approvals } = useStore()

  // Calculate tender status breakdown
  const tenderStatusData = [
    { name: "Draft", value: tenders.filter((t) => t.status === "draft").length, color: "#94a3b8" },
    { name: "Published", value: tenders.filter((t) => t.status === "published").length, color: "#0ea5e9" },
    { name: "Under Evaluation", value: tenders.filter((t) => t.status === "under-evaluation").length, color: "#8b5cf6" },
    { name: "Awarded", value: tenders.filter((t) => t.status === "awarded").length, color: "#16a34a" },
    { name: "Cancelled", value: tenders.filter((t) => t.status === "cancelled").length, color: "#dc2626" },
  ].filter((item) => item.value > 0)

  // Spend by category
  const spendByCategory = [
    { name: "Fuel & Lubricants", value: 320000000 },
    { name: "IT & Technology", value: 45000000 },
    { name: "Equipment", value: 80000000 },
    { name: "Services", value: 25000000 },
    { name: "Logistics", value: 55000000 },
  ]

  // Procurement cycle time trend
  const cycleTimeData = [
    { month: "Jan", actual: 6.2, target: 6 },
    { month: "Feb", actual: 5.8, target: 6 },
    { month: "Mar", actual: 5.5, target: 6 },
    { month: "Apr", actual: 6.1, target: 6 },
    { month: "May", actual: 5.3, target: 6 },
    { month: "Jun", actual: 5.0, target: 6 },
  ]

  // Vendor health data
  const vendorHealth = {
    active: vendors.filter((v) => v.status === "active").length,
    expiring: vendors.filter((v) => 
      v.documents.some((d) => d.status === "expiring")
    ).length,
    suspended: vendors.filter((v) => v.status === "suspended").length,
    pending: vendors.filter((v) => v.status === "pending").length,
  }

  // Refund ageing buckets
  const refundAgeing = [
    { bucket: "0-7 days", count: 12, amount: 2500000 },
    { bucket: "8-14 days", count: 8, amount: 1800000 },
    { bucket: "15-30 days", count: 5, amount: 950000 },
    { bucket: ">30 days", count: 2, amount: 450000 },
  ]

  // Evaluator performance
  const evaluatorPerformance = [
    { name: "Dr. Kamal Perera", completed: 15, onTime: 14, slaRate: 93 },
    { name: "Ms. Nilanthi Fernando", completed: 12, onTime: 12, slaRate: 100 },
    { name: "Mr. Arun Rajapakse", completed: 10, onTime: 8, slaRate: 80 },
    { name: "Mr. Dinesh Kumar", completed: 8, onTime: 7, slaRate: 87 },
  ]

  // Supplier concentration
  const supplierConcentration = [
    { name: "Lanka Petroleum", spend: 45 },
    { name: "Ceylon Energy", spend: 22 },
    { name: "Island Logistics", spend: 15 },
    { name: "Others", spend: 18 },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">CEO Analytics Dashboard</h1>
        <p className="text-slate-600">Real-time procurement intelligence and KPIs</p>
      </div>

      {/* Top Stats Row */}
      <div className="grid grid-cols-5 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Active Tenders</p>
                <p className="text-2xl font-bold text-slate-900">{tenders.filter((t) => ["published", "under-evaluation"].includes(t.status)).length}</p>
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
                <p className="text-sm font-medium text-slate-600">Avg Cycle Time</p>
                <p className="text-2xl font-bold text-slate-900">5.3 <span className="text-sm font-normal text-slate-500">weeks</span></p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-100">
                <Clock className="h-6 w-6 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Active Vendors</p>
                <p className="text-2xl font-bold text-slate-900">{vendorHealth.active}</p>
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
                <p className="text-sm font-medium text-slate-600">Pending Approvals</p>
                <p className="text-2xl font-bold text-slate-900">{approvals.filter((a) => a.status === "pending").length}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-amber-100">
                <AlertTriangle className="h-6 w-6 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Compliance Score</p>
                <p className="text-2xl font-bold text-emerald-600">94%</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-100">
                <Shield className="h-6 w-6 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-3 gap-6">
        {/* Panel 1: Active Tenders Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <FileText className="h-4 w-4" />
              Active Tenders by Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={tenderStatusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {tenderStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {tenderStatusData.map((item) => (
                <div key={item.name} className="flex items-center gap-1.5">
                  <div className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-xs text-slate-600">{item.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Panel 2: Procurement Cycle Time */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Clock className="h-4 w-4" />
              Procurement Cycle Time (Weeks)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={cycleTimeData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis domain={[4, 8]} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="actual"
                    stroke="#2563eb"
                    strokeWidth={2}
                    dot={{ fill: "#2563eb" }}
                    name="Actual"
                  />
                  <Line
                    type="monotone"
                    dataKey="target"
                    stroke="#dc2626"
                    strokeDasharray="5 5"
                    strokeWidth={2}
                    dot={false}
                    name="Target (6 weeks)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 flex items-center justify-center gap-4">
              <Badge variant="secondary" className="bg-emerald-100 text-emerald-700">
                On Track - Below Target
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Panel 3: Spend by Category */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <DollarSign className="h-4 w-4" />
              Spend by Category (LKR)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={spendByCategory} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis type="number" tickFormatter={(value) => `${(value / 1000000).toFixed(0)}M`} />
                  <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                  <Bar dataKey="value" fill="#2563eb" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Second Row */}
      <div className="grid grid-cols-3 gap-6">
        {/* Panel 4: Vendor Health */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="h-4 w-4" />
              Vendor Health Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Active Vendors</span>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-semibold text-emerald-600">{vendorHealth.active}</span>
                  <Badge className="bg-emerald-100 text-emerald-700">Healthy</Badge>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Expiring Documents</span>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-semibold text-amber-600">{vendorHealth.expiring}</span>
                  <Badge className="bg-amber-100 text-amber-700">Warning</Badge>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Suspended</span>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-semibold text-red-600">{vendorHealth.suspended}</span>
                  <Badge className="bg-red-100 text-red-700">Alert</Badge>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Pending Approval</span>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-semibold text-blue-600">{vendorHealth.pending}</span>
                  <Badge className="bg-blue-100 text-blue-700">Review</Badge>
                </div>
              </div>
            </div>
            <div className="mt-6 rounded-lg bg-slate-50 p-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-600">Document Compliance Rate</span>
                <span className="font-semibold text-slate-900">87%</span>
              </div>
              <Progress value={87} className="mt-2 h-2" />
            </div>
          </CardContent>
        </Card>

        {/* Panel 5: Emergency Procurement Tracker */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertTriangle className="h-4 w-4" />
              Emergency Procurement Tracker
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-amber-800">Active Emergencies</span>
                  <span className="text-2xl font-bold text-amber-700">2</span>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-start gap-3 rounded-lg bg-slate-50 p-3">
                  <AlertCircle className="mt-0.5 h-4 w-4 text-amber-600" />
                  <div>
                    <p className="text-sm font-medium text-slate-900">Fuel Pump Repair - Station #45</p>
                    <p className="text-xs text-slate-500">Initiated 12 hours ago</p>
                    <Badge className="mt-1 bg-amber-100 text-amber-700">Awaiting CEO Approval</Badge>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-lg bg-slate-50 p-3">
                  <AlertCircle className="mt-0.5 h-4 w-4 text-emerald-600" />
                  <div>
                    <p className="text-sm font-medium text-slate-900">Generator Replacement - Depot A</p>
                    <p className="text-xs text-slate-500">Initiated 2 days ago</p>
                    <Badge className="mt-1 bg-emerald-100 text-emerald-700">In Progress</Badge>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Panel 6: Appeal Rate */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Activity className="h-4 w-4" />
              Appeal & Grievance Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex h-40 flex-col items-center justify-center">
              <div className="text-5xl font-bold text-blue-600">3.2%</div>
              <p className="mt-2 text-sm text-slate-600">of total tenders appealed</p>
              <Badge className="mt-3 bg-emerald-100 text-emerald-700">
                Below industry average (5%)
              </Badge>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-slate-50 p-2">
                <p className="text-lg font-semibold text-slate-900">8</p>
                <p className="text-xs text-slate-500">Pending</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-2">
                <p className="text-lg font-semibold text-emerald-600">24</p>
                <p className="text-xs text-slate-500">Resolved</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-2">
                <p className="text-lg font-semibold text-red-600">3</p>
                <p className="text-xs text-slate-500">Escalated</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Third Row */}
      <div className="grid grid-cols-3 gap-6">
        {/* Panel 7: Refund Ageing */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <DollarSign className="h-4 w-4" />
              Refund Ageing Buckets
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {refundAgeing.map((bucket, index) => (
                <div key={bucket.bucket} className="flex items-center justify-between rounded-lg bg-slate-50 p-3">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{bucket.bucket}</p>
                    <p className="text-xs text-slate-500">{bucket.count} refunds pending</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-slate-900">{formatCurrency(bucket.amount)}</p>
                    <div className={`mt-1 h-1.5 w-16 rounded-full ${index === 3 ? "bg-red-400" : index === 2 ? "bg-amber-400" : "bg-emerald-400"}`} />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between rounded-lg border border-blue-200 bg-blue-50 p-3">
              <span className="text-sm font-medium text-blue-800">Total Outstanding</span>
              <span className="text-lg font-bold text-blue-700">{formatCurrency(5700000)}</span>
            </div>
          </CardContent>
        </Card>

        {/* Panel 8: Audit Compliance Score */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Shield className="h-4 w-4" />
              Audit Compliance Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-4">
              <div className="relative">
                <svg className="h-32 w-32">
                  <circle
                    className="text-slate-200"
                    strokeWidth="10"
                    stroke="currentColor"
                    fill="transparent"
                    r="56"
                    cx="64"
                    cy="64"
                  />
                  <circle
                    className="text-emerald-500"
                    strokeWidth="10"
                    strokeDasharray={351.86}
                    strokeDashoffset={351.86 * (1 - 0.94)}
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="transparent"
                    r="56"
                    cx="64"
                    cy="64"
                    transform="rotate(-90 64 64)"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-3xl font-bold text-slate-900">94%</span>
                </div>
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-600">Documentation Complete</span>
                <span className="font-medium text-emerald-600">98%</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-600">Process Adherence</span>
                <span className="font-medium text-emerald-600">92%</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-600">Timely Completion</span>
                <span className="font-medium text-amber-600">89%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Panel 9: Evaluator Performance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Target className="h-4 w-4" />
              Evaluator Performance (SLA)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {evaluatorPerformance.map((evaluator) => (
                <div key={evaluator.name} className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-900">{evaluator.name}</p>
                    <p className="text-xs text-slate-500">{evaluator.completed} evaluations completed</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className={`h-full ${evaluator.slaRate >= 90 ? "bg-emerald-500" : evaluator.slaRate >= 80 ? "bg-amber-500" : "bg-red-500"}`}
                        style={{ width: `${evaluator.slaRate}%` }}
                      />
                    </div>
                    <span className="w-10 text-right text-sm font-medium text-slate-900">{evaluator.slaRate}%</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-lg bg-slate-50 p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Team Average SLA</span>
                <span className="font-semibold text-emerald-600">90%</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Panel 10: Supplier Concentration Risk */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <TrendingUp className="h-4 w-4" />
            Supplier Concentration Risk
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-4">
            {supplierConcentration.map((supplier, index) => (
              <div
                key={supplier.name}
                className={`rounded-lg p-4 ${index === 0 ? "border-2 border-amber-300 bg-amber-50" : "bg-slate-50"}`}
              >
                <p className="text-sm font-medium text-slate-900">{supplier.name}</p>
                <div className="mt-2 flex items-end justify-between">
                  <span className="text-2xl font-bold text-slate-900">{supplier.spend}%</span>
                  {index === 0 && (
                    <Badge className="bg-amber-100 text-amber-700">High Risk</Badge>
                  )}
                </div>
                <Progress value={supplier.spend} className="mt-2 h-2" />
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              <div>
                <p className="font-medium text-amber-800">Concentration Alert</p>
                <p className="text-sm text-amber-700">
                  Lanka Petroleum accounts for 45% of total spend. Consider diversifying supplier base to reduce dependency risk.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
