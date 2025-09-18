import { Suspense } from "react"
import { getUniversities, getCities, getResources } from "@/lib/api"
import { UniversityCard } from "@/components/cards/university-card"
import { CityCard } from "@/components/cards/city-card"
import { ResourceCard } from "@/components/cards/resource-card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"

interface SearchPageProps {
  searchParams: { q?: string }
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const query = searchParams.q || ""

  const [universities, cities, resources] = await Promise.all([getUniversities(), getCities(), getResources()])

  // Simple client-side filtering for MVP
  const filteredUniversities = universities.filter(
    (uni) =>
      uni.name.toLowerCase().includes(query.toLowerCase()) ||
      uni.city.toLowerCase().includes(query.toLowerCase()) ||
      uni.state.toLowerCase().includes(query.toLowerCase()),
  )

  const filteredCities = cities.filter(
    (city) =>
      city.name.toLowerCase().includes(query.toLowerCase()) || city.state.toLowerCase().includes(query.toLowerCase()),
  )

  const filteredResources = resources.filter(
    (resource) =>
      resource.title.toLowerCase().includes(query.toLowerCase()) ||
      resource.excerpt.toLowerCase().includes(query.toLowerCase()),
  )

  const totalResults = filteredUniversities.length + filteredCities.length + filteredResources.length

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div>
          <h1 className="text-3xl font-bold">Search Results</h1>
          {query && (
            <p className="text-muted-foreground">
              {totalResults} results for "{query}"
            </p>
          )}
        </div>

        {/* Search Input */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search universities, cities, resources..." className="pl-9" defaultValue={query} />
        </div>
      </div>

      {/* Results by Category */}
      <Tabs defaultValue="all" className="space-y-6">
        <TabsList>
          <TabsTrigger value="all">All ({totalResults})</TabsTrigger>
          <TabsTrigger value="universities">Universities ({filteredUniversities.length})</TabsTrigger>
          <TabsTrigger value="cities">Cities ({filteredCities.length})</TabsTrigger>
          <TabsTrigger value="resources">Resources ({filteredResources.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-8">
          {filteredUniversities.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Universities</h2>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredUniversities.slice(0, 6).map((university) => (
                  <UniversityCard key={university.id} university={university} />
                ))}
              </div>
            </div>
          )}

          {filteredCities.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Cities</h2>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredCities.slice(0, 6).map((city) => (
                  <CityCard key={city.id} city={city} />
                ))}
              </div>
            </div>
          )}

          {filteredResources.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Resources</h2>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredResources.slice(0, 6).map((resource) => (
                  <ResourceCard key={resource.id} resource={resource} />
                ))}
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="universities">
          <Suspense fallback={<div>Loading universities...</div>}>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredUniversities.map((university) => (
                <UniversityCard key={university.id} university={university} />
              ))}
            </div>
          </Suspense>
        </TabsContent>

        <TabsContent value="cities">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredCities.map((city) => (
              <CityCard key={city.id} city={city} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="resources">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredResources.map((resource) => (
              <ResourceCard key={resource.id} resource={resource} />
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {totalResults === 0 && query && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No results found for "{query}". Try different keywords.</p>
        </div>
      )}
    </div>
  )
}
