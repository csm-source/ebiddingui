"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useStore, type TECMember, type ApprovalMember } from "@/lib/store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import {
  ArrowLeft,
  Plus,
  Trash2,
  AlertCircle,
  CheckCircle,
  Users,
  FileText,
  Calendar,
} from "lucide-react"
import Link from "next/link"

const categories = [
  "Fuel & Lubricants",
  "Equipment & Machinery",
  "Transportation & Logistics",
  "IT & Technology",
  "Safety & Compliance",
  "Professional Services",
]

const defaultChecklist = [
  "Budget approval obtained",
  "Technical specifications finalized",
  "Legal review completed",
  "Risk assessment done",
  "Market analysis conducted",
]

const availableTECMembers = [
  { id: "tec1", name: "Dr. Kamal Perera" },
  { id: "tec2", name: "Ms. Nilanthi Fernando" },
  { id: "tec3", name: "Mr. Arun Rajapakse" },
  { id: "tec4", name: "Mr. Dinesh Kumar" },
  { id: "tec5", name: "Ms. Rashmi Gunawardena" },
  { id: "tec6", name: "Mr. Prasad Liyanage" },
]

const availableApprovalMembers = [
  { id: "ac1", name: "Mr. Sunil Jayawardena" },
  { id: "ac2", name: "Mrs. Priya Wickramasinghe" },
  { id: "ac3", name: "Mr. Rohan de Silva" },
  { id: "ac4", name: "Mr. Nimal Bandara" },
  { id: "ac5", name: "Mrs. Chamari Senanayake" },
  { id: "ac6", name: "Mr. Lalith Weerasinghe" },
]

export default function CreateTenderPage() {
  const router = useRouter()
  const { addTender, addNotification } = useStore()

  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    estimatedValue: "",
    closingDate: "",
    technicalWeight: 70,
    priceWeight: 30,
  })

  const [tecPanel, setTecPanel] = useState<TECMember[]>([])
  const [tecChairperson, setTecChairperson] = useState<string>("")
  const [approvalCommittee, setApprovalCommittee] = useState<ApprovalMember[]>([])
  const [checklist, setChecklist] = useState(
    defaultChecklist.map((item) => ({ item, completed: false }))
  )

  const [errors, setErrors] = useState<string[]>([])

  // Validation: TEC and Approval committee must not overlap
  const validatePanels = () => {
    const tecIds = new Set(tecPanel.map((m) => m.id))
    const overlapping = approvalCommittee.filter((m) => tecIds.has(m.id))
    if (overlapping.length > 0) {
      return `TEC and Approval Committee cannot have overlapping members: ${overlapping.map((m) => m.name).join(", ")}`
    }
    return null
  }

  const validateStep1 = () => {
    const newErrors: string[] = []
    if (!formData.title) newErrors.push("Title is required")
    if (!formData.description) newErrors.push("Description is required")
    if (!formData.category) newErrors.push("Category is required")
    if (!formData.estimatedValue || parseFloat(formData.estimatedValue) <= 0) {
      newErrors.push("Valid estimated value is required")
    }
    if (!formData.closingDate) newErrors.push("Closing date is required")
    setErrors(newErrors)
    return newErrors.length === 0
  }

  const validateStep2 = () => {
    const newErrors: string[] = []
    if (tecPanel.length < 3) newErrors.push("Minimum 3 TEC members required")
    if (!tecChairperson) newErrors.push("TEC Chairperson must be selected")
    if (approvalCommittee.length < 3) newErrors.push("Minimum 3 Approval Committee members required")
    const panelError = validatePanels()
    if (panelError) newErrors.push(panelError)
    setErrors(newErrors)
    return newErrors.length === 0
  }

  const handleNext = () => {
    if (step === 1 && validateStep1()) {
      setStep(2)
    } else if (step === 2 && validateStep2()) {
      setStep(3)
    }
  }

  const handleBack = () => {
    setStep(step - 1)
    setErrors([])
  }

  const handleAddTECMember = (memberId: string) => {
    const member = availableTECMembers.find((m) => m.id === memberId)
    if (member && !tecPanel.find((m) => m.id === memberId)) {
      setTecPanel([...tecPanel, { ...member, role: "member" }])
    }
  }

  const handleRemoveTECMember = (memberId: string) => {
    setTecPanel(tecPanel.filter((m) => m.id !== memberId))
    if (tecChairperson === memberId) {
      setTecChairperson("")
    }
  }

  const handleSetChairperson = (memberId: string) => {
    setTecChairperson(memberId)
    setTecPanel(
      tecPanel.map((m) => ({
        ...m,
        role: m.id === memberId ? "chairperson" : "member",
      }))
    )
  }

  const handleAddApprovalMember = (memberId: string) => {
    const member = availableApprovalMembers.find((m) => m.id === memberId)
    if (member && !approvalCommittee.find((m) => m.id === memberId)) {
      setApprovalCommittee([...approvalCommittee, member])
    }
  }

  const handleRemoveApprovalMember = (memberId: string) => {
    setApprovalCommittee(approvalCommittee.filter((m) => m.id !== memberId))
  }

  const handleChecklistChange = (index: number, checked: boolean) => {
    const newChecklist = [...checklist]
    newChecklist[index].completed = checked
    setChecklist(newChecklist)
  }

  const handleSaveDraft = () => {
    const tender = {
      id: `t${Date.now()}`,
      title: formData.title,
      description: formData.description,
      category: formData.category,
      estimatedValue: parseFloat(formData.estimatedValue) || 0,
      status: "draft" as const,
      closingDate: formData.closingDate ? new Date(formData.closingDate).toISOString() : undefined,
      tecPanel,
      approvalCommittee,
      checklist,
      createdAt: new Date().toISOString(),
      createdBy: "procurement-officer",
      bids: [],
      technicalWeight: formData.technicalWeight,
      priceWeight: formData.priceWeight,
    }
    addTender(tender)
    addNotification({
      id: `n${Date.now()}`,
      type: "tender",
      title: "Tender Draft Created",
      message: `${formData.title} has been saved as draft`,
      read: false,
      createdAt: new Date().toISOString(),
    })
    router.push("/tenders")
  }

  const handleSubmitForReview = () => {
    // Check if all checklist items are completed
    const incompleteItems = checklist.filter((item) => !item.completed)
    if (incompleteItems.length > 0) {
      setErrors([
        "Cannot submit for review. Please complete all checklist items first.",
        ...incompleteItems.map((item) => `- ${item.item}`),
      ])
      return
    }

    const tender = {
      id: `t${Date.now()}`,
      title: formData.title,
      description: formData.description,
      category: formData.category,
      estimatedValue: parseFloat(formData.estimatedValue) || 0,
      status: "under-review" as const,
      closingDate: formData.closingDate ? new Date(formData.closingDate).toISOString() : undefined,
      tecPanel,
      approvalCommittee,
      checklist,
      createdAt: new Date().toISOString(),
      createdBy: "procurement-officer",
      bids: [],
      technicalWeight: formData.technicalWeight,
      priceWeight: formData.priceWeight,
    }
    addTender(tender)
    addNotification({
      id: `n${Date.now()}`,
      type: "tender",
      title: "Tender Submitted for Review",
      message: `${formData.title} has been submitted for review`,
      read: false,
      createdAt: new Date().toISOString(),
    })
    router.push("/tenders")
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/tenders">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Create New Tender</h1>
          <p className="text-slate-600">Step {step} of 3</p>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-center gap-4">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-full border-2 ${
                s <= step ? "border-blue-600 bg-blue-600 text-white" : "border-slate-200 bg-white"
              }`}
            >
              {s < step ? <CheckCircle className="h-5 w-5" /> : s}
            </div>
            <span className="ml-2 text-sm font-medium text-slate-600">
              {s === 1 ? "Basic Info" : s === 2 ? "Panels" : "Checklist"}
            </span>
            {s < 3 && <div className={`mx-4 h-0.5 w-16 ${s < step ? "bg-blue-600" : "bg-slate-200"}`} />}
          </div>
        ))}
      </div>

      {/* Error Messages */}
      {errors.length > 0 && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-red-600" />
            <div>
              <p className="font-medium text-red-800">Please fix the following errors:</p>
              <ul className="mt-2 list-inside list-disc text-sm text-red-700">
                {errors.map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Step 1: Basic Information */}
      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Basic Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Tender Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Enter tender title"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Enter detailed tender description"
                rows={4}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => setFormData({ ...formData, category: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="estimatedValue">Estimated Value (LKR) *</Label>
                <Input
                  id="estimatedValue"
                  type="number"
                  value={formData.estimatedValue}
                  onChange={(e) => setFormData({ ...formData, estimatedValue: e.target.value })}
                  placeholder="0"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="closingDate">Closing Date *</Label>
                <Input
                  id="closingDate"
                  type="datetime-local"
                  value={formData.closingDate}
                  onChange={(e) => setFormData({ ...formData, closingDate: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Evaluation Weights</Label>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="techWeight" className="text-sm text-slate-600">
                      Technical:
                    </Label>
                    <Input
                      id="techWeight"
                      type="number"
                      value={formData.technicalWeight}
                      onChange={(e) => {
                        const tech = parseInt(e.target.value) || 0
                        setFormData({
                          ...formData,
                          technicalWeight: tech,
                          priceWeight: 100 - tech,
                        })
                      }}
                      className="w-20"
                      max={100}
                      min={0}
                    />
                    <span className="text-sm text-slate-500">%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Label className="text-sm text-slate-600">Price:</Label>
                    <span className="text-sm font-medium">{formData.priceWeight}%</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Panel Assignment */}
      {step === 2 && (
        <div className="grid grid-cols-2 gap-6">
          {/* TEC Panel */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Technical Evaluation Committee (Min 3)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Select onValueChange={handleAddTECMember}>
                <SelectTrigger>
                  <SelectValue placeholder="Add TEC member..." />
                </SelectTrigger>
                <SelectContent>
                  {availableTECMembers
                    .filter((m) => !tecPanel.find((p) => p.id === m.id))
                    .map((member) => (
                      <SelectItem key={member.id} value={member.id}>
                        {member.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>

              <div className="space-y-2">
                {tecPanel.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-3"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-slate-900">{member.name}</span>
                      {member.role === "chairperson" && (
                        <Badge className="bg-blue-100 text-blue-700">Chairperson</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {member.role !== "chairperson" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleSetChairperson(member.id)}
                        >
                          Set as Chair
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveTECMember(member.id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                ))}
                {tecPanel.length === 0 && (
                  <p className="text-center text-sm text-slate-500 py-4">
                    No TEC members assigned yet
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Approval Committee */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Approval Committee (Min 3)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Select onValueChange={handleAddApprovalMember}>
                <SelectTrigger>
                  <SelectValue placeholder="Add committee member..." />
                </SelectTrigger>
                <SelectContent>
                  {availableApprovalMembers
                    .filter((m) => !approvalCommittee.find((p) => p.id === m.id))
                    .map((member) => (
                      <SelectItem key={member.id} value={member.id}>
                        {member.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>

              <div className="space-y-2">
                {approvalCommittee.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-3"
                  >
                    <span className="font-medium text-slate-900">{member.name}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveApprovalMember(member.id)}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                ))}
                {approvalCommittee.length === 0 && (
                  <p className="text-center text-sm text-slate-500 py-4">
                    No committee members assigned yet
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Step 3: Pre-Procurement Checklist */}
      {step === 3 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              Pre-Procurement Checklist
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 mb-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-amber-600" />
                <div>
                  <p className="font-medium text-amber-800">Important</p>
                  <p className="text-sm text-amber-700">
                    All checklist items must be completed before the tender can be published.
                    You can save as draft and complete later.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {checklist.map((item, index) => (
                <div
                  key={index}
                  className={`flex items-center gap-3 rounded-lg border p-4 ${
                    item.completed
                      ? "border-emerald-200 bg-emerald-50"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <Checkbox
                    id={`checklist-${index}`}
                    checked={item.completed}
                    onCheckedChange={(checked) =>
                      handleChecklistChange(index, checked as boolean)
                    }
                  />
                  <Label
                    htmlFor={`checklist-${index}`}
                    className={`flex-1 cursor-pointer ${
                      item.completed ? "text-emerald-700" : "text-slate-900"
                    }`}
                  >
                    {item.item}
                  </Label>
                  {item.completed && (
                    <CheckCircle className="h-5 w-5 text-emerald-600" />
                  )}
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-lg bg-slate-50 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-600">Completion Status</span>
                <span className="font-semibold text-slate-900">
                  {checklist.filter((c) => c.completed).length} / {checklist.length}
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className={`h-full transition-all ${
                    checklist.every((c) => c.completed)
                      ? "bg-emerald-500"
                      : "bg-blue-500"
                  }`}
                  style={{
                    width: `${(checklist.filter((c) => c.completed).length / checklist.length) * 100}%`,
                  }}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between">
        <Button variant="outline" onClick={step === 1 ? () => router.back() : handleBack}>
          {step === 1 ? "Cancel" : "Back"}
        </Button>
        <div className="flex items-center gap-2">
          {step === 3 && (
            <Button variant="outline" onClick={handleSaveDraft}>
              Save as Draft
            </Button>
          )}
          {step < 3 ? (
            <Button onClick={handleNext}>Continue</Button>
          ) : (
            <Button onClick={handleSubmitForReview}>Submit for Review</Button>
          )}
        </div>
      </div>
    </div>
  )
}
