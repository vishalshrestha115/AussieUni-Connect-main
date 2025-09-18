"use client"

import { useState, useEffect, useCallback } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, MapPin, DollarSign, Clock, Plus, Briefcase, Share2 } from "lucide-react"
import { getJobs } from "@/lib/api"
import { formatCurrency, formatRelativeTime } from "@/lib/format"
import { JobSkeleton } from "@/components/skeletons"
import { EmptyState } from "@/components/empty-state"
import { ReportButton } from "@/components/report-button"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"

export default function JobsPage() {
  const { toast } = useToast()
  const [jobs, setJobs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState("")
  const [city, setCity] = useState("")
  const [jobType, setJobType] = useState("")
  const [payRange, setPayRange] = useState<string>("")
  const [refreshIndex, setRefreshIndex] = useState(0)

  const derivePayRange = (val: string) => {
    if (!val) return undefined
    if (val === "30+") return { min: 30 }
    const [lo, hi] = val.split("-")
    return { min: Number(lo), max: Number(hi) }
  }

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getJobs({
        q: q || undefined,
        city: city || undefined,
        type: jobType ? (jobType === 'part-time' ? 'Part-time' : jobType === 'casual' ? 'Casual' : jobType) : undefined,
        payRange: derivePayRange(payRange),
      })
      setJobs(data)
    } catch (e) {
      console.error('[JobsPage] load error', e)
      toast({ title: 'Failed to load jobs', description: 'Please try again later', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }, [q, city, jobType, payRange, toast])

  useEffect(() => { load() }, [load, refreshIndex])

  const resetFilters = () => {
    setQ(""); setCity(""); setJobType(""); setPayRange(""); setRefreshIndex(i => i + 1)
  }

  return (
    <ProtectedRoute>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Student Jobs</h1>
            <p className="text-muted-foreground">Find part-time and casual work opportunities</p>
          </div>
          <Button asChild>
            <Link href="/jobs/new">
              <Plus className="h-4 w-4 mr-2" />
              Post a Job
            </Link>
          </Button>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="grid gap-4 md:grid-cols-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search jobs..."
                  className="pl-9"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') load() }}
                />
              </div>
              <Select value={city} onValueChange={(v) => setCity(v)}>
                <SelectTrigger>
                  <SelectValue placeholder="City" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Melbourne">Melbourne</SelectItem>
                  <SelectItem value="Sydney">Sydney</SelectItem>
                  <SelectItem value="Brisbane">Brisbane</SelectItem>
                  <SelectItem value="Perth">Perth</SelectItem>
                  <SelectItem value="Adelaide">Adelaide</SelectItem>
                </SelectContent>
              </Select>
              <Select value={jobType} onValueChange={(v) => setJobType(v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Job Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="casual">Casual</SelectItem>
                  <SelectItem value="part-time">Part-time</SelectItem>
                </SelectContent>
              </Select>
              <Select value={payRange} onValueChange={(v) => setPayRange(v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Pay Range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="20-25">$20-25/hr</SelectItem>
                  <SelectItem value="25-30">$25-30/hr</SelectItem>
                  <SelectItem value="30+">$30+/hr</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={resetFilters} className="w-full md:w-auto">Reset</Button>
                <Button type="button" onClick={load} className="w-full md:w-auto">Search</Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Jobs List */}
        {loading ? (
          <div className="space-y-4">
            <JobSkeleton />
            <JobSkeleton />
            <JobSkeleton />
          </div>
        ) : jobs.length > 0 ? (
          <div className="space-y-4">
            {jobs.map((job) => (
                <Card key={job.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <CardTitle className="text-lg">{job.title}</CardTitle>
                        <CardDescription className="font-medium">{job.company}</CardDescription>
                      </div>
                      <Badge variant={job.type === "Part-time" ? "default" : "secondary"}>{job.type}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-muted-foreground line-clamp-2">{job.description}</p>

                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center">
                        <MapPin className="h-4 w-4 mr-1" />
                        {job.city}
                        {job.suburb && `, ${job.suburb}`}
                      </div>
                      {job.payMin && job.payMax && (
                        <div className="flex items-center">
                          <DollarSign className="h-4 w-4 mr-1" />
                          {formatCurrency(job.payMin)} - {formatCurrency(job.payMax)}/hr
                        </div>
                      )}
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        {formatRelativeTime(job.createdAt)}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="flex gap-2">
                        {job.applyUrl && <Button size="sm">Apply Now</Button>}
                        {job.contact && (
                          <Button variant="outline" size="sm">
                            Contact
                          </Button>
                        )}
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button variant="ghost" size="sm">
                          Save
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="text-muted-foreground">
                              <Share2 className="h-4 w-4 mr-1" />
                              Share
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => {
                              const url = `${window.location.origin}/jobs?job=${job.id}`
                              const details = `Job: ${job.title}\nCompany: ${job.company}\nLocation: ${job.city}${job.suburb ? ', ' + job.suburb : ''}\nType: ${job.type}\nPay: ${job.payMin && job.payMax ? `$${job.payMin}-$${job.payMax}/hr` : ''}\nDescription: ${job.description}\nApply: ${url}`
                              navigator.clipboard.writeText(details)
                              toast({ title: "Copied!", description: "Job details copied. Paste in Facebook post." })
                              window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank')
                            }}>
                              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="mr-2"><path d="M22.675 0h-21.35c-.733 0-1.325.592-1.325 1.326v21.348c0 .733.592 1.326 1.325 1.326h11.495v-9.294h-3.128v-3.622h3.128v-2.672c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.797.143v3.24l-1.918.001c-1.504 0-1.797.715-1.797 1.763v2.313h3.587l-.467 3.622h-3.12v9.294h6.116c.733 0 1.325-.593 1.325-1.326v-21.349c0-.734-.592-1.326-1.325-1.326z"/></svg>
                              Facebook
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => {
                              const url = `${window.location.origin}/jobs?job=${job.id}`
                              const details = `Job: ${job.title}\nCompany: ${job.company}\nLocation: ${job.city}${job.suburb ? ', ' + job.suburb : ''}\nType: ${job.type}\nPay: ${job.payMin && job.payMax ? `$${job.payMin}-$${job.payMax}/hr` : ''}\nDescription: ${job.description}\nApply: ${url}`
                              navigator.clipboard.writeText(details)
                              toast({ title: "Copied!", description: "Job details copied. Paste in Instagram story or bio." })
                            }}>
                              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="mr-2"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 1.366.062 2.633.334 3.608 1.308.974.974 1.246 2.241 1.308 3.608.058 1.266.07 1.646.07 4.85s-.012 3.584-.07 4.85c-.062 1.366-.334 2.633-1.308 3.608-.974.974-2.241 1.246-3.608 1.308-1.266.058-1.646.07-4.85.07s-3.584-.012-4.85-.07c-1.366-.062-2.633-.334-3.608-1.308-.974-.974-1.246-2.241-1.308-3.608-.058-1.266-.07-1.646-.07-4.85s.012-3.584.07-4.85c.062-1.366.334-2.633 1.308-3.608.974-.974 2.241-1.246 3.608-1.308 1.266-.058 1.646-.07 4.85-.07zm0-2.163c-3.259 0-3.667.012-4.947.072-1.276.06-2.687.334-3.678 1.325-.991.991-1.265 2.402-1.325 3.678-.06 1.28-.072 1.688-.072 4.947s.012 3.667.072 4.947c.06 1.276.334 2.687 1.325 3.678.991.991 2.402 1.265 3.678 1.325 1.28.06 1.688.072 4.947.072s3.667-.012 4.947-.072c1.276-.06 2.687-.334 3.678-1.325.991-.991 1.265-2.402 1.325-3.678.06-1.28.072-1.688.072-4.947s-.012-3.667-.072-4.947c-.06-1.276-.334-2.687-1.325-3.678-.991-.991-2.402-1.265-3.678-1.325-1.28-.06-1.688-.072-4.947-.072zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zm0 10.162a3.999 3.999 0 1 1 0-7.998 3.999 3.999 0 0 1 0 7.998zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/></svg>
                              Instagram
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => {
                              const url = `${window.location.origin}/jobs?job=${job.id}`
                              const details = `Job: ${job.title}\nCompany: ${job.company}\nLocation: ${job.city}${job.suburb ? ', ' + job.suburb : ''}\nType: ${job.type}\nPay: ${job.payMin && job.payMax ? `$${job.payMin}-$${job.payMax}/hr` : ''}\nDescription: ${job.description}\nApply: ${url}`
                              navigator.clipboard.writeText(details)
                              toast({ title: "Copied!", description: "Job details copied. Paste in LinkedIn post." })
                              window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank')
                            }}>
                              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="mr-2"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.761 0 5-2.239 5-5v-14c0-2.761-2.239-5-5-5zm-11 19h-3v-10h3v10zm-1.5-11.268c-.966 0-1.75-.784-1.75-1.75s.784-1.75 1.75-1.75 1.75.784 1.75 1.75-.784 1.75-1.75 1.75zm13.5 11.268h-3v-5.604c0-1.337-.026-3.063-1.868-3.063-1.868 0-2.156 1.459-2.156 2.968v5.699h-3v-10h2.881v1.367h.041c.401-.761 1.381-1.563 2.841-1.563 3.039 0 3.601 2.002 3.601 4.604v5.592z"/></svg>
                              LinkedIn
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                        <ReportButton contentType="job" contentId={job.id} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Briefcase className="h-12 w-12" />}
            title="No jobs found"
            description="Try adjusting your filters or search terms."
            action={{ label: 'Post a Job', href: '/jobs/new' }}
          />
        )}
      </div>
    </ProtectedRoute>
  )
}
