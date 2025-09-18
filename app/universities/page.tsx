import { Suspense } from "react"
import { getUniversities } from "@/lib/api"
import { UniversityCard } from "@/components/cards/university-card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search } from "lucide-react"

export default async function UniversitiesPage() {
  const universities = await getUniversities()

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div>
          <h1 className="text-3xl font-bold">Universities in Australia</h1>
          <p className="text-muted-foreground">
            Discover top universities across Australia with comprehensive international student support.
          </p>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search universities..." className="pl-9" />
          </div>
          <Button variant="outline">Filter by State</Button>
          <Button variant="outline">Filter by City</Button>
        </div>
      </div>

      {/* Universities Grid */}
      <Suspense fallback={<div>Loading universities...</div>}>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {universities.map((university) => (
            <UniversityCard key={university.id} university={university} />
          ))}
        </div>
      </Suspense>

      {universities.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No universities found.</p>
        </div>
      )}
    </div>
  )
}
