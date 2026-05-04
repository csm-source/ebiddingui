"use client"

import { useState, useEffect, useRef } from "react"
import { useStore } from "@/lib/store"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Shield, CheckCircle, AlertCircle, RefreshCw, Smartphone } from "lucide-react"
import { cn } from "@/lib/utils"

interface OTPVerificationProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  action: "bid-submission" | "tender-publish" | "contract-award" | "debarment" | "emergency-procurement"
  referenceId: string
  onVerified: () => void
  title?: string
  description?: string
}

const actionLabels: Record<string, { title: string; description: string }> = {
  "bid-submission": {
    title: "Verify Bid Submission",
    description: "Enter the OTP sent to your registered mobile number to confirm your bid submission.",
  },
  "tender-publish": {
    title: "Verify Tender Publication",
    description: "Enter the OTP to authorize publishing this tender to vendors.",
  },
  "contract-award": {
    title: "Verify Contract Award",
    description: "Enter the OTP to authorize awarding this contract.",
  },
  "debarment": {
    title: "Verify Debarment Action",
    description: "Enter the OTP to authorize this debarment action.",
  },
  "emergency-procurement": {
    title: "Verify Emergency Procurement",
    description: "CEO authorization required. Enter the OTP sent to CEO's registered mobile.",
  },
}

export function OTPVerification({
  open,
  onOpenChange,
  action,
  referenceId,
  onVerified,
  title,
  description,
}: OTPVerificationProps) {
  const { currentUserId, generateOTP, verifyOTP, addNotification } = useStore()
  const [otp, setOtp] = useState(["", "", "", "", "", ""])
  const [generatedCode, setGeneratedCode] = useState<string | null>(null)
  const [error, setError] = useState("")
  const [verified, setVerified] = useState(false)
  const [timeLeft, setTimeLeft] = useState(300) // 5 minutes
  const [isResending, setIsResending] = useState(false)
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  const labels = actionLabels[action] || { title: "Verify Action", description: "Enter the OTP to proceed." }

  useEffect(() => {
    if (open && !generatedCode) {
      handleGenerateOTP()
    }
  }, [open])

  useEffect(() => {
    if (open && timeLeft > 0 && !verified) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1)
      }, 1000)
      return () => clearInterval(timer)
    }
  }, [open, timeLeft, verified])

  const handleGenerateOTP = () => {
    const code = generateOTP(currentUserId, action, referenceId)
    setGeneratedCode(code)
    setTimeLeft(300)
    setError("")
    setOtp(["", "", "", "", "", ""])
    
    // Simulate sending OTP notification
    addNotification({
      id: `n${Date.now()}`,
      type: "otp",
      title: "OTP Generated",
      message: `Your OTP code is: ${code} (Demo mode - in production this would be sent via SMS)`,
      read: false,
      createdAt: new Date().toISOString(),
    })
  }

  const handleInputChange = (index: number, value: string) => {
    if (value.length > 1) {
      value = value[0]
    }
    
    if (!/^\d*$/.test(value)) return

    const newOtp = [...otp]
    newOtp[index] = value
    setOtp(newOtp)
    setError("")

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }

    // Auto-verify when all digits entered
    if (newOtp.every((d) => d !== "") && value) {
      handleVerify(newOtp.join(""))
    }
  }

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault()
    const pastedData = e.clipboardData.getData("text").slice(0, 6)
    if (!/^\d+$/.test(pastedData)) return

    const newOtp = [...otp]
    pastedData.split("").forEach((char, i) => {
      if (i < 6) newOtp[i] = char
    })
    setOtp(newOtp)

    if (newOtp.every((d) => d !== "")) {
      handleVerify(newOtp.join(""))
    }
  }

  const handleVerify = (code: string) => {
    if (verifyOTP(currentUserId, code)) {
      setVerified(true)
      setTimeout(() => {
        onVerified()
        onOpenChange(false)
        resetState()
      }, 1500)
    } else {
      setError("Invalid OTP code. Please try again.")
      setOtp(["", "", "", "", "", ""])
      inputRefs.current[0]?.focus()
    }
  }

  const handleResend = async () => {
    setIsResending(true)
    await new Promise((resolve) => setTimeout(resolve, 1000))
    handleGenerateOTP()
    setIsResending(false)
    inputRefs.current[0]?.focus()
  }

  const resetState = () => {
    setOtp(["", "", "", "", "", ""])
    setGeneratedCode(null)
    setError("")
    setVerified(false)
    setTimeLeft(300)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  return (
    <Dialog open={open} onOpenChange={(o) => {
      if (!o) resetState()
      onOpenChange(o)
    }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-blue-600" />
            {title || labels.title}
          </DialogTitle>
          <DialogDescription>
            {description || labels.description}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {verified ? (
            <div className="flex flex-col items-center gap-4 py-8">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
                <CheckCircle className="h-8 w-8 text-emerald-600" />
              </div>
              <p className="text-lg font-medium text-emerald-700">Verification Successful</p>
            </div>
          ) : (
            <>
              {/* Demo mode notice */}
              <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
                <div className="flex items-start gap-2">
                  <Smartphone className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-blue-800">Demo Mode</p>
                    <p className="text-sm text-blue-700">
                      OTP Code: <span className="font-mono font-bold">{generatedCode}</span>
                    </p>
                    <p className="text-xs text-blue-600 mt-1">
                      In production, this would be sent via SMS to your registered mobile.
                    </p>
                  </div>
                </div>
              </div>

              {/* OTP Input */}
              <div className="space-y-4">
                <div className="flex justify-center gap-2" onPaste={handlePaste}>
                  {otp.map((digit, index) => (
                    <Input
                      key={index}
                      ref={(el) => { inputRefs.current[index] = el }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleInputChange(index, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      className={cn(
                        "h-12 w-12 text-center text-xl font-bold",
                        error && "border-red-500 focus-visible:ring-red-500"
                      )}
                      autoFocus={index === 0}
                    />
                  ))}
                </div>

                {error && (
                  <div className="flex items-center justify-center gap-2 text-red-600">
                    <AlertCircle className="h-4 w-4" />
                    <span className="text-sm">{error}</span>
                  </div>
                )}

                <div className="flex items-center justify-between text-sm">
                  <span className={cn(
                    "text-slate-600",
                    timeLeft < 60 && "text-amber-600 font-medium"
                  )}>
                    Time remaining: {formatTime(timeLeft)}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleResend}
                    disabled={isResending || timeLeft > 240}
                    className="gap-1"
                  >
                    <RefreshCw className={cn("h-4 w-4", isResending && "animate-spin")} />
                    Resend OTP
                  </Button>
                </div>
              </div>

              {timeLeft <= 0 && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-center">
                  <p className="text-sm text-amber-800">
                    OTP has expired. Please request a new code.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleResend}
                    className="mt-2"
                  >
                    Generate New OTP
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
