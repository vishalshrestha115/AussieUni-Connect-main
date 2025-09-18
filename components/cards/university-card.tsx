import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin, ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { University } from "@/types"

interface UniversityCardProps {
  university: University
}

export function UniversityCard({ university }: UniversityCardProps) {
  const mapQuery = encodeURIComponent(`${university.name} ${university.city} ${university.state}`)
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`
  return (
    <Card className="h-full flex flex-col hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1 flex-1">
            <Link href={`/universities/${university.id}`} className="hover:underline">
              <CardTitle className="text-lg leading-tight">{university.name}</CardTitle>
            </Link>
            <div className="flex items-center text-sm text-muted-foreground">
              <MapPin className="h-3 w-3 mr-1" />
              {university.city}, {university.state}
            </div>
          </div>
          {university.iconUrl && (
            <img
              src={university.iconUrl || "/placeholder.svg"}
              alt={university.name}
              className="h-12 w-12 rounded-lg object-cover"
            />
          )}
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col">
        <CardDescription className="line-clamp-3 mb-3 flex-1">{university.overview}</CardDescription>
        <div className="flex flex-wrap gap-2 mt-auto">
          {university.intlSupportNotes && (
            <Badge variant="secondary">Intl Support</Badge>
          )}
          {university.website && (
            <Button asChild size="sm" variant="outline" className="h-7 px-2 text-xs">
              <a href={university.website} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-3 w-3 mr-1" /> Site
              </a>
            </Button>
          )}
          <Button asChild size="sm" variant="outline" className="h-7 px-2 text-xs">
            <a href={mapUrl} target="_blank" rel="noopener noreferrer">
              <MapPin className="h-3 w-3 mr-1" /> Map
            </a>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
