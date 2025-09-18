import { Suspense } from "react"
import { getCities } from "@/lib/api"
import { CityCard } from "@/components/cards/city-card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search } from "lucide-react"

export default async function CitiesPage() {
  const cities = await getCities()

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div>
          <h1 className="text-3xl font-bold">Cities in Australia</h1>
          <p className="text-muted-foreground">
            Explore the best cities for international students with insights on cost of living, transport, and
            communities.
          </p>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search cities..." className="pl-9" />
          </div>
          <Button variant="outline">Filter by State</Button>
          <Button variant="outline">Sort by Rent</Button>
        </div>
      </div>

      {/* Cities Grid */}
      <Suspense fallback={<div>Loading cities...</div>}>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {cities.map((city) => (
            <CityCard key={city.id} city={city} />
          ))}
        </div>
      </Suspense>

      {cities.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No cities found.</p>
        </div>
      )}
    </div>
  )
}
