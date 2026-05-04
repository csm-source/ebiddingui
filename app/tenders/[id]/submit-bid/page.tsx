"use client"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { useStore, formatDate, formatCurrency } from "@/lib/store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
  Upload,
  FileText,
  Lock,
  CheckCircle,
  AlertCircle,
  Clock,
  Shield,
} from "lucide-react"
import Link from "next/link"

export default function SubmitBidPage() {
  const params = useParams()
  const router = useRouter()
  const { tenders, updateTender, addNotification, vendors } = useStore()

  const tender = tenders.find((t) => t.id === params.id)
  const currentVendor = vendors[0] // Simulate logged-in vendor

  const [step, setStep] = useState(1)
  const [technicalDoc, setTechnicalDoc] = useState<string | null>(null)
  const [priceDoc, setPriceDoc] = useState<string | null>(null)
  const [priceAmount, setPriceAmount] = useState("")
  const [showOtpDialog, setShowOtpDialog] = useState(false)
  const [otp, setOtp] = useState("")
  const [otpVerified, setOtpVerified] = useState(false)
  const [showConfirmation, setShowConfirmation] = useState(false)

  if (!tender || tender.status !== "published") {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <AlertCircle className="h-16 w-16 text-amber-500" />
        <p className="mt-4 text-lg text-slate-600">
          {!tender ? "Tender not found" : "This tender is not open for bidding"}
        </p>
        <Link href="/tenders">
          <Button variant="outline" className="mt-4">
            Back to Tenders
          </Button>
        </Link>
      </div>
    )
  }

  // Check if deadline has passed
  const deadlinePassed = tender.closingDate && new Date(tender.closingDate) < new Date()

  if (deadlinePassed) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Clock className="h-16 w-16 text-red-500" />
        <p className="mt-4 text-lg text-slate-600">The submission deadline has passed</p>
        <p className="text-sm text-slate-500">
          Closed on {tender.closingDate ? formatDate(tender.closingDate) : "N/A"}
        </p>
        <Link href="/tenders">
          <Button variant="outline" className="mt-4">
            Back to Tenders
          </Button>
        </Link>
      </div>
    )
  }

  const handleFileUpload = (type: "technical" | "price") => {
    // Simulate file upload
    if (type === "technical") {
      setTechnicalDoc(`technical_doc_${Date.now()}.pdf`)
    } else {
      setPriceDoc(`price_doc_${Date.now()}.pdf`)
    }
  }

  const handleSendOtp = () => {
    setShowOtpDialog(true)
    // Simulate OTP sent
    addNotification({
      id: `n${Date.now()}`,
      type: "otp",
      title: "OTP Sent",
      message: "Verification code sent to your registered email",
      read: false,
      createdAt: new Date().toISOString(),
    })
  }

  const handleVerifyOtp = () => {
    // Simulate OTP verification (accept any 6-digit code)
    if (otp.length === 6) {
      setOtpVerified(true)
      setShowOtpDialog(false)
      setStep(3)
    }
  }

  const handleSubmitBid = () => {
    const bid = {
      id: `b${Date.now()}`,
      tenderId: tender.id,
      vendorId: currentVendor.id,
      vendorName: currentVendor.companyName,
      technicalDocument: technicalDoc || undefined,
      priceDocument: priceDoc || undefined,
      priceAmount: parseFloat(priceAmount) || undefined,
      submittedAt: new Date().toISOString(),
      status: "submitted" as const,
      technicalScores: [],
      otpVerified: true,
    }

    const updatedBids = [...tender.bids, bid]
    updateTender(tender.id, { bids: updatedBids })

    addNotification({
      id: `n${Date.now()}`,
      type: "bid",
      title: "Bid Submitted Successfully",
      message: `Your bid for ${tender.title} has been submitted`,
      read: false,
      createdAt: new Date().toISOString(),
    })

    setShowConfirmation(true)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href={`/tenders/${tender.id}`}>
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Submit Bid</h1>
          <p className="text-slate-600">{tender.title}</p>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-center gap-4">
        {[
          { num: 1, label: "Documents" },
          { num: 2, label: "Verification" },
          { num: 3, label: "Submit" },
        ].map((s) => (
          <div key={s.num} className="flex items-center">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-full border-2 ${
                s.num <= step ? "border-blue-600 bg-blue-600 text-white" : "border-slate-200 bg-white"
              }`}
            >
              {s.num < step ? <CheckCircle className="h-5 w-5" /> : s.num}
            </div>
            <span className="ml-2 text-sm font-medium text-slate-600">{s.label}</span>
            {s.num < 3 && <div className={`mx-4 h-0.5 w-16 ${s.num < step ? "bg-blue-600" : "bg-slate-200"}`} />}
          </div>
        ))}
      </div>

      {/* Tender Info Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600">Tender</p>
              <p className="font-medium text-slate-900">{tender.title}</p>
            </div>
            <div>
              <p className="text-sm text-slate-600">Estimated Value</p>
              <p className="font-medium text-slate-900">{formatCurrency(tender.estimatedValue)}</p>
            </div>
            <div>
              <p className="text-sm text-slate-600">Closing Date</p>
              <p className="font-medium text-slate-900">
                {tender.closingDate ? formatDate(tender.closingDate) : "-"}
              </p>
            </div>
            <div>
              <p className="text-sm text-slate-600">Evaluation Weights</p>
              <p className="font-medium text-slate-900">
                Tech: {tender.technicalWeight}% | Price: {tender.priceWeight}%
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Step 1: Document Upload */}
      {step === 1 && (
        <div className="grid grid-cols-2 gap-6">
          {/* Technical Document */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Technical Proposal
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div
                className={`rounded-lg border-2 border-dashed p-8 text-center ${
                  technicalDoc ? "border-emerald-300 bg-emerald-50" : "border-slate-300"
                }`}
              >
                {technicalDoc ? (
                  <div>
                    <CheckCircle className="mx-auto h-12 w-12 text-emerald-500" />
                    <p className="mt-2 font-medium text-emerald-700">{technicalDoc}</p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-4"
                      onClick={() => setTechnicalDoc(null)}
                    >
                      Remove
                    </Button>
                  </div>
                ) : (
                  <div>
                    <Upload className="mx-auto h-12 w-12 text-slate-400" />
                    <p className="mt-2 text-slate-600">
                      Upload your technical proposal document
                    </p>
                    <p className="text-sm text-slate-500">PDF, DOC up to 50MB</p>
                    <Button
                      variant="outline"
                      className="mt-4"
                      onClick={() => handleFileUpload("technical")}
                    >
                      Select File
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Price Document */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-5 w-5" />
                Price Proposal (Encrypted)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div
                className={`rounded-lg border-2 border-dashed p-8 text-center ${
                  priceDoc ? "border-emerald-300 bg-emerald-50" : "border-slate-300"
                }`}
              >
                {priceDoc ? (
                  <div>
                    <CheckCircle className="mx-auto h-12 w-12 text-emerald-500" />
                    <p className="mt-2 font-medium text-emerald-700">{priceDoc}</p>
                    <div className="mt-2 flex items-center justify-center gap-1 text-sm text-emerald-600">
                      <Lock className="h-4 w-4" />
                      Encrypted
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-4"
                      onClick={() => setPriceDoc(null)}
                    >
                      Remove
                    </Button>
                  </div>
                ) : (
                  <div>
                    <Upload className="mx-auto h-12 w-12 text-slate-400" />
                    <p className="mt-2 text-slate-600">
                      Upload your price proposal document
                    </p>
                    <p className="text-sm text-slate-500">PDF, DOC up to 50MB</p>
                    <Button
                      variant="outline"
                      className="mt-4"
                      onClick={() => handleFileUpload("price")}
                    >
                      Select File
                    </Button>
                  </div>
                )}
              </div>
              {priceDoc && (
                <div className="mt-4">
                  <Label htmlFor="priceAmount">Bid Amount (LKR)</Label>
                  <Input
                    id="priceAmount"
                    type="number"
                    value={priceAmount}
                    onChange={(e) => setPriceAmount(e.target.value)}
                    placeholder="Enter your bid amount"
                    className="mt-2"
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Step 2: OTP Verification */}
      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Identity Verification
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
              <p className="text-sm text-blue-700">
                For security purposes, we need to verify your identity using a one-time password
                sent to your registered email address.
              </p>
            </div>

            <div className="flex flex-col items-center justify-center py-8">
              {otpVerified ? (
                <div className="text-center">
                  <CheckCircle className="mx-auto h-16 w-16 text-emerald-500" />
                  <p className="mt-4 text-lg font-medium text-emerald-700">
                    Identity Verified
                  </p>
                </div>
              ) : (
                <div className="text-center">
                  <Shield className="mx-auto h-16 w-16 text-blue-500" />
                  <p className="mt-4 text-slate-600">
                    Click below to receive your verification code
                  </p>
                  <Button className="mt-4" onClick={handleSendOtp}>
                    Send OTP
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Confirmation */}
      {step === 3 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              Confirm Submission
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="rounded-lg bg-slate-50 p-6">
              <h3 className="font-semibold text-slate-900">Submission Summary</h3>
              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Tender</span>
                  <span className="font-medium text-slate-900">{tender.title}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Vendor</span>
                  <span className="font-medium text-slate-900">{currentVendor.companyName}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Technical Document</span>
                  <Badge className="bg-emerald-100 text-emerald-700">
                    <CheckCircle className="mr-1 h-3 w-3" />
                    Uploaded
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Price Document</span>
                  <Badge className="bg-emerald-100 text-emerald-700">
                    <Lock className="mr-1 h-3 w-3" />
                    Encrypted
                  </Badge>
                </div>
                {priceAmount && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Bid Amount</span>
                    <span className="font-medium text-slate-900">
                      {formatCurrency(parseFloat(priceAmount))}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Identity Verified</span>
                  <Badge className="bg-emerald-100 text-emerald-700">
                    <Shield className="mr-1 h-3 w-3" />
                    Verified
                  </Badge>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-amber-600" />
                <div>
                  <p className="font-medium text-amber-800">Important</p>
                  <p className="text-sm text-amber-700">
                    Once submitted, your bid cannot be modified. The price document will remain
                    encrypted until technical evaluation is complete.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={() => (step === 1 ? router.back() : setStep(step - 1))}
        >
          {step === 1 ? "Cancel" : "Back"}
        </Button>
        {step < 3 ? (
          <Button
            onClick={() => (step === 1 ? setStep(2) : setStep(3))}
            disabled={(step === 1 && (!technicalDoc || !priceDoc)) || (step === 2 && !otpVerified)}
          >
            Continue
          </Button>
        ) : (
          <Button onClick={handleSubmitBid}>Submit Bid</Button>
        )}
      </div>

      {/* OTP Dialog */}
      <Dialog open={showOtpDialog} onOpenChange={setShowOtpDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Enter Verification Code</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-slate-600">
              Enter the 6-digit code sent to your registered email address
            </p>
            <Input
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="000000"
              maxLength={6}
              className="text-center text-2xl tracking-widest"
            />
            <p className="text-center text-sm text-slate-500">
              For demo: Enter any 6 digits
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowOtpDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleVerifyOtp} disabled={otp.length !== 6}>
              Verify
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmation} onOpenChange={setShowConfirmation}>
        <DialogContent>
          <div className="flex flex-col items-center py-6">
            <CheckCircle className="h-16 w-16 text-emerald-500" />
            <h2 className="mt-4 text-xl font-bold text-slate-900">Bid Submitted Successfully!</h2>
            <p className="mt-2 text-center text-slate-600">
              Your bid for {tender.title} has been submitted and recorded.
            </p>
            <div className="mt-6 rounded-lg bg-slate-50 p-4 text-center">
              <p className="text-sm text-slate-600">Submission ID</p>
              <p className="font-mono text-lg font-semibold text-slate-900">
                BID-{Date.now().toString().slice(-8)}
              </p>
            </div>
            <Button className="mt-6" onClick={() => router.push("/tenders")}>
              Back to Tenders
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
