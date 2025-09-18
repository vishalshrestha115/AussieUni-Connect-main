import { notFound } from "next/navigation"
import { getResource } from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Share2, Bookmark } from "lucide-react"
import { formatDate } from "@/lib/format"
import Link from "next/link"

interface ResourcePageProps {
  params: { slug: string }
}

const categoryLabels = {
  "study-abroad": "Study Abroad",
  internships: "Internships",
  "visa-basics": "Visa Basics",
}

export default async function ResourcePage({ params }: ResourcePageProps) {
  const resource = await getResource(params.slug)

  if (!resource) {
    notFound()
  }

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Button variant="ghost" size="sm" asChild>
        <Link href="/resources">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Resources
        </Link>
      </Button>

      {/* Header */}
      <div className="space-y-4">
        <div className="space-y-2">
          <Badge variant="secondary">{categoryLabels[resource.category]}</Badge>
          <h1 className="text-3xl font-bold leading-tight">{resource.title}</h1>
          <p className="text-muted-foreground">{formatDate(resource.publishedAt)}</p>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Share2 className="h-4 w-4 mr-2" />
            Share
          </Button>
          <Button variant="outline" size="sm">
            <Bookmark className="h-4 w-4 mr-2" />
            Save
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="grid gap-6 lg:grid-cols-4">
        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle>Article Content</CardTitle>
            </CardHeader>
            <CardContent className="prose prose-gray dark:prose-invert max-w-none">
              {/* Simple markdown-like rendering */}
              <div className="space-y-4">
                {resource.body.split("\n").map((paragraph, index) => {
                  if (paragraph.startsWith("# ")) {
                    return (
                      <h1 key={index} className="text-2xl font-bold">
                        {paragraph.replace("# ", "")}
                      </h1>
                    )
                  }
                  if (paragraph.startsWith("## ")) {
                    return (
                      <h2 key={index} className="text-xl font-semibold">
                        {paragraph.replace("## ", "")}
                      </h2>
                    )
                  }
                  if (paragraph.trim()) {
                    return (
                      <p key={index} className="leading-relaxed">
                        {paragraph}
                      </p>
                    )
                  }
                  return null
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Related Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button className="w-full bg-transparent" variant="outline">
                Find Universities
              </Button>
              <Button className="w-full bg-transparent" variant="outline">
                Browse Jobs
              </Button>
              <Button className="w-full bg-transparent" variant="outline">
                Join Community
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Article Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Category:</span>
                <Badge variant="outline">{categoryLabels[resource.category]}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Published:</span>
                <span className="text-sm">{formatDate(resource.publishedAt)}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
