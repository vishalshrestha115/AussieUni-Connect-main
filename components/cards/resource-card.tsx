import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatDate } from "@/lib/format"
import type { Resource } from "@/types"

interface ResourceCardProps {
  resource: Resource
}

const categoryLabels = {
  "study-abroad": "Study Abroad",
  internships: "Internships",
  "visa-basics": "Visa Basics",
}

const categoryColors = {
  "study-abroad": "default",
  internships: "secondary",
  "visa-basics": "outline",
} as const

export function ResourceCard({ resource }: ResourceCardProps) {
  return (
    <Link href={`/resources/${resource.slug}`}>
      <Card className="h-full hover:shadow-md transition-shadow cursor-pointer">
        <CardHeader className="pb-3">
          <div className="space-y-2">
            <Badge variant={categoryColors[resource.category]} className="w-fit">
              {categoryLabels[resource.category]}
            </Badge>
            <CardTitle className="text-lg leading-tight">{resource.title}</CardTitle>
            <p className="text-xs text-muted-foreground">{formatDate(resource.publishedAt)}</p>
          </div>
        </CardHeader>
        <CardContent>
          <CardDescription className="line-clamp-3">{resource.excerpt}</CardDescription>
        </CardContent>
      </Card>
    </Link>
  )
}
