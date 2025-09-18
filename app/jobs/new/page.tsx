"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ProtectedRoute } from "@/components/protected-route"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { createJob } from "@/lib/api"
import { getCurrentUser } from "@/lib/auth"
import Link from "next/link"

export default function NewJobPage() {
  const [formData, setFormData] = useState({
    title: "",
    company: "",
    city: "",
    suburb: "",
    payMin: "",
    payMax: "",
    type: "",
    description: "",
    applyUrl: "",
    contact: "",
  })
  const [isLoading, setIsLoading] = useState(false)
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const router = useRouter()
  const { toast } = useToast()

  const requiredFields = ["title", "company", "city", "type", "description", "applyUrl"]
  const isValid = requiredFields.every((f) => formData[f as keyof typeof formData])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    // Mark all required as touched to display messages
    const newTouched: Record<string, boolean> = {}
    requiredFields.forEach((f) => (newTouched[f] = true))
    setTouched((prev) => ({ ...prev, ...newTouched }))
    if (!isValid) return
    setIsLoading(true)

    try {
      const user = getCurrentUser()
      if (!user?.id) throw new Error('Not authenticated')
      if (formData.payMin && formData.payMax && Number(formData.payMin) > Number(formData.payMax)) {
        throw new Error('Min pay cannot exceed max pay')
      }

      await createJob({
        posterId: user.id,
        title: formData.title,
        company: formData.company,
        city: formData.city,
        suburb: formData.suburb || undefined,
        payMin: formData.payMin ? Number(formData.payMin) : undefined,
        payMax: formData.payMax ? Number(formData.payMax) : undefined,
        payCurrency: "AUD",
        type: formData.type as "Casual" | "Part-time",
        description: formData.description,
        applyUrl: formData.applyUrl || undefined,
        contact: formData.contact || undefined,
      })

      toast({
        title: "Job posted successfully!",
        description: "Your job listing is now live and visible to students.",
      })

      router.push("/jobs")
    } catch (error) {
      const message = (error instanceof Error) ? error.message : 'Failed to post job. Please try again.'
      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      })
      console.error('[NewJobPage] submit error', error)
    } finally {
      setIsLoading(false)
    }
  }

  const updateFormData = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const fieldError = (field: string) => {
    if (!touched[field]) return ""
    if (!formData[field as keyof typeof formData]) return "This field is required"
    if (field === "description" && formData.description.trim().length < 10) return "Provide a bit more detail (min 10 chars)"
    if (field === "applyUrl") {
      const val = formData.applyUrl.trim()
      if (!/^https?:\/\//i.test(val)) return "Must start with http:// or https://"
      if (val.length < 12) return "URL seems too short"
    }
    return ""
  }

  return (
    <ProtectedRoute>
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/jobs">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Jobs
            </Link>
          </Button>
        </div>

        <div>
          <h1 className="text-3xl font-bold">Post a Job</h1>
          <p className="text-muted-foreground">Share job opportunities with fellow students</p>
        </div>

        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Job Details</CardTitle>
            <CardDescription>Fill in the information about the job opportunity</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="title">Job Title *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => updateFormData("title", e.target.value)}
                    placeholder="e.g. Barista, Retail Assistant"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="company">Company/Place *</Label>
                  <Input
                    id="company"
                    value={formData.company}
                    onChange={(e) => updateFormData("company", e.target.value)}
                    placeholder="e.g. Cafe Luna, Target"
                    required
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="city">City *</Label>
                  <Select
                    value={formData.city}
                    onValueChange={(value) => {
                      updateFormData("city", value)
                      setTouched((t) => ({ ...t, city: true }))
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select city" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Melbourne">Melbourne</SelectItem>
                      <SelectItem value="Sydney">Sydney</SelectItem>
                      <SelectItem value="Brisbane">Brisbane</SelectItem>
                      <SelectItem value="Perth">Perth</SelectItem>
                      <SelectItem value="Adelaide">Adelaide</SelectItem>
                    </SelectContent>
                  </Select>
                  {fieldError("city") && <p className="text-xs text-destructive mt-1">{fieldError("city")}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="suburb">Suburb</Label>
                  <Input
                    id="suburb"
                    value={formData.suburb}
                    onChange={(e) => updateFormData("suburb", e.target.value)}
                    placeholder="e.g. Carlton, Newtown"
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="payMin">Min Pay (AUD/hr)</Label>
                  <Input
                    id="payMin"
                    type="number"
                    value={formData.payMin}
                    onChange={(e) => updateFormData("payMin", e.target.value)}
                    placeholder="22"
                    min="0"
                    step="0.50"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="payMax">Max Pay (AUD/hr)</Label>
                  <Input
                    id="payMax"
                    type="number"
                    value={formData.payMax}
                    onChange={(e) => updateFormData("payMax", e.target.value)}
                    placeholder="25"
                    min="0"
                    step="0.50"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">Job Type *</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(value) => {
                      updateFormData("type", value)
                      setTouched((t) => ({ ...t, type: true }))
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Casual">Casual</SelectItem>
                      <SelectItem value="Part-time">Part-time</SelectItem>
                    </SelectContent>
                  </Select>
                  {fieldError("type") && <p className="text-xs text-destructive mt-1">{fieldError("type")}</p>}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Job Description *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => {
                    updateFormData("description", e.target.value)
                    setTouched((t) => ({ ...t, description: true }))
                  }}
                  onBlur={() => setTouched((t) => ({ ...t, description: true }))}
                  placeholder="Describe the role, requirements, and what makes it great for students..."
                  rows={4}
                  required
                />
                {fieldError("description") && <p className="text-xs text-destructive mt-1">{fieldError("description")}</p>}
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="applyUrl">Application URL *</Label>
                  <Input
                    id="applyUrl"
                    type="url"
                    required
                    value={formData.applyUrl}
                    onChange={(e) => updateFormData("applyUrl", e.target.value)}
                    onBlur={() => setTouched(t => ({ ...t, applyUrl: true }))}
                    placeholder="https://company.com/apply"
                  />
                  {fieldError("applyUrl") && <p className="text-xs text-destructive mt-1">{fieldError("applyUrl")}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact">Contact Info</Label>
                  <Input
                    id="contact"
                    value={formData.contact}
                    onChange={(e) => updateFormData("contact", e.target.value)}
                    placeholder="email@company.com or +61 400 123 456"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-4">
                <Button type="button" variant="outline" asChild>
                  <Link href="/jobs">Cancel</Link>
                </Button>
                <Button type="submit" disabled={isLoading || !isValid}>
                  {isLoading ? "Posting..." : "Post Job"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  )
}
