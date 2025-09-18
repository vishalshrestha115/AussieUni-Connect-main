"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"
import { Flag } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface ReportButtonProps {
  contentType: "post" | "job" | "room" | "user"
  contentId: string
}

const reportReasons = {
  post: [
    { value: "spam", label: "Spam or unwanted content" },
    { value: "harassment", label: "Harassment or bullying" },
    { value: "inappropriate", label: "Inappropriate content" },
    { value: "misinformation", label: "False or misleading information" },
    { value: "other", label: "Other" },
  ],
  job: [
    { value: "fake", label: "Fake or fraudulent job" },
    { value: "inappropriate", label: "Inappropriate content" },
    { value: "spam", label: "Spam or duplicate posting" },
    { value: "misleading", label: "Misleading job details" },
    { value: "other", label: "Other" },
  ],
  room: [
    { value: "fake", label: "Fake or fraudulent listing" },
    { value: "inappropriate", label: "Inappropriate content" },
    { value: "spam", label: "Spam or duplicate listing" },
    { value: "misleading", label: "Misleading accommodation details" },
    { value: "other", label: "Other" },
  ],
  user: [
    { value: "harassment", label: "Harassment or bullying" },
    { value: "inappropriate", label: "Inappropriate behavior" },
    { value: "spam", label: "Spam or unwanted messages" },
    { value: "fake", label: "Fake or impersonation account" },
    { value: "other", label: "Other" },
  ],
}

export function ReportButton({ contentType, contentId }: ReportButtonProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedReason, setSelectedReason] = useState("")
  const [additionalInfo, setAdditionalInfo] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async () => {
    if (!selectedReason) return

    setIsSubmitting(true)

    // Simulate report submission
    setTimeout(() => {
      toast({
        title: "Report submitted",
        description: "Thank you for helping keep our community safe. We'll review this report shortly.",
      })
      setIsOpen(false)
      setSelectedReason("")
      setAdditionalInfo("")
      setIsSubmitting(false)
    }, 1000)
  }

  const reasons = reportReasons[contentType]

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="text-muted-foreground">
          <Flag className="h-4 w-4 mr-1" />
          Report
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Report Content</DialogTitle>
          <DialogDescription>
            Help us understand what's wrong with this {contentType}. Your report will be reviewed by our moderation
            team.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-3">
            <Label>Reason for reporting</Label>
            <RadioGroup value={selectedReason} onValueChange={setSelectedReason}>
              {reasons.map((reason) => (
                <div key={reason.value} className="flex items-center space-x-2">
                  <RadioGroupItem value={reason.value} id={reason.value} />
                  <Label htmlFor={reason.value} className="text-sm">
                    {reason.label}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>
          <div className="space-y-2">
            <Label htmlFor="additional-info">Additional information (optional)</Label>
            <Textarea
              id="additional-info"
              placeholder="Provide any additional context that might help us understand the issue..."
              value={additionalInfo}
              onChange={(e) => setAdditionalInfo(e.target.value)}
              rows={3}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!selectedReason || isSubmitting}>
            {isSubmitting ? "Submitting..." : "Submit Report"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
