import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin, DollarSign } from "lucide-react"
import { formatCurrency } from "@/lib/format"
import type { City } from "@/types"

interface CityCardProps {
  city: City
}

export function CityCard({ city }: CityCardProps) {
  return (
    <Link href={`/cities/${city.id}`}>
      <Card className="h-full hover:shadow-md transition-shadow cursor-pointer">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <CardTitle className="text-lg">{city.name}</CardTitle>
              <div className="flex items-center text-sm text-muted-foreground">
                <MapPin className="h-3 w-3 mr-1" />
                {city.state}
              </div>
            </div>
            {city.avgRentWeekly && (
              <Badge variant="outline" className="flex items-center gap-1">
                <DollarSign className="h-3 w-3" />
                {formatCurrency(city.avgRentWeekly)}/wk
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {city.intlCommunities && city.intlCommunities.length > 0 && (
              <div>
                <p className="text-sm font-medium mb-1">International Communities:</p>
                <div className="flex flex-wrap gap-1">
                  {city.intlCommunities.slice(0, 3).map((community) => (
                    <Badge key={community} variant="secondary" className="text-xs">
                      {community}
                    </Badge>
                  ))}
                  {city.intlCommunities.length > 3 && (
                    <Badge variant="secondary" className="text-xs">
                      +{city.intlCommunities.length - 3} more
                    </Badge>
                  )}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
