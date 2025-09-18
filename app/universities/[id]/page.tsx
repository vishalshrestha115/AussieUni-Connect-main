import { notFound } from "next/navigation"
import { getUniversity } from "@/lib/api"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MapPin, ExternalLink, Users, GraduationCap } from "lucide-react"

interface UniversityPageProps {
  params: { id: string }
}

export default async function UniversityPage({ params }: UniversityPageProps) {
  const university = await getUniversity(params.id)

  if (!university) {
    notFound()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row gap-6">
        <div className="flex-1 space-y-4">
          <div>
            <h1 className="text-3xl font-bold">{university.name}</h1>
            <div className="flex items-center text-muted-foreground mt-2">
              <MapPin className="h-4 w-4 mr-1" />
              {university.city}, {university.state}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">
              <GraduationCap className="h-3 w-3 mr-1" />
              University
            </Badge>
            <Badge variant="outline">
              <Users className="h-3 w-3 mr-1" />
              International Support
            </Badge>
          </div>
        </div>

        {university.iconUrl && (
          <div className="flex-shrink-0">
            <img
              src={university.iconUrl || "/placeholder.svg"}
              alt={university.name}
              className="h-24 w-24 rounded-lg object-cover"
            />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">{university.overview}</p>
            </CardContent>
          </Card>

          {university.intlSupportNotes && (
            <Card>
              <CardHeader>
                <CardTitle>International Student Support</CardTitle>
                <CardDescription>Services and programs available for international students</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">{university.intlSupportNotes}</p>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {university.website && (
                <Button asChild className="w-full" variant="outline">
                  <a href={university.website} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-4 w-4 mr-2" /> Visit Official Website
                  </a>
                </Button>
              )}
              <Button asChild className="w-full" variant="outline">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    university.name + ' ' + university.city + ' ' + university.state
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MapPin className="h-4 w-4 mr-2" /> View on Map
                </a>
              </Button>
              <Button className="w-full bg-transparent" variant="outline" disabled>
                Find Housing Nearby
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Location Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">City:</span>
                <span className="text-sm font-medium">{university.city}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">State:</span>
                <span className="text-sm font-medium">{university.state}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
