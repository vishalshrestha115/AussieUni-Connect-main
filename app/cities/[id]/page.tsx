import { notFound } from "next/navigation"
import { getCity } from "@/lib/api"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MapPin, DollarSign, Bus, Shield, Users } from "lucide-react"
import { formatCurrency } from "@/lib/format"

interface CityPageProps {
  params: { id: string }
}

export default async function CityPage({ params }: CityPageProps) {
  const city = await getCity(params.id)

  if (!city) {
    notFound()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <div>
          <h1 className="text-3xl font-bold">{city.name}</h1>
          <div className="flex items-center text-muted-foreground mt-2">
            <MapPin className="h-4 w-4 mr-1" />
            {city.state}, Australia
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {city.avgRentWeekly && (
            <Badge variant="secondary" className="flex items-center gap-1">
              <DollarSign className="h-3 w-3" />
              Avg Rent: {formatCurrency(city.avgRentWeekly)}/week
            </Badge>
          )}
          <Badge variant="outline">Student Friendly</Badge>
        </div>
      </div>

      {/* Content */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {city.transportNotes && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bus className="h-5 w-5" />
                  Transportation
                </CardTitle>
                <CardDescription>Getting around {city.name}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">{city.transportNotes}</p>
              </CardContent>
            </Card>
          )}

          {city.safetyNotes && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Safety & Security
                </CardTitle>
                <CardDescription>Safety information for international students</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">{city.safetyNotes}</p>
              </CardContent>
            </Card>
          )}

          {city.intlCommunities && city.intlCommunities.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  International Communities
                </CardTitle>
                <CardDescription>Cultural communities you can connect with</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {city.intlCommunities.map((community) => (
                    <Badge key={community} variant="secondary">
                      {community}
                    </Badge>
                  ))}
                </div>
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
              <Button className="w-full bg-transparent" variant="outline">
                Find Housing in {city.name}
              </Button>
              <Button className="w-full bg-transparent" variant="outline">
                Browse Jobs in {city.name}
              </Button>
              <Button className="w-full bg-transparent" variant="outline">
                View Universities
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Cost of Living</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {city.avgRentWeekly && (
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Average Rent:</span>
                  <span className="text-sm font-medium">{formatCurrency(city.avgRentWeekly)}/week</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">State:</span>
                <span className="text-sm font-medium">{city.state}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
