import { Suspense } from "react"
import { getResources } from "@/lib/api"
import { ResourceCard } from "@/components/cards/resource-card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"

export default async function ResourcesPage() {
  const resources = await getResources()

  const studyAbroadResources = resources.filter((r) => r.category === "study-abroad")
  const internshipResources = resources.filter((r) => r.category === "internships")
  const visaResources = resources.filter((r) => r.category === "visa-basics")

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div>
          <h1 className="text-3xl font-bold">Resources & Guides</h1>
          <p className="text-muted-foreground">
            Comprehensive guides and resources to help you succeed as an international student in Australia.
          </p>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search resources..." className="pl-9" />
        </div>
      </div>

      {/* Resources by Category */}
      <Tabs defaultValue="all" className="space-y-6">
        <TabsList>
          <TabsTrigger value="all">All Resources</TabsTrigger>
          <TabsTrigger value="study-abroad">Study Abroad</TabsTrigger>
          <TabsTrigger value="internships">Internships</TabsTrigger>
          <TabsTrigger value="visa-basics">Visa Basics</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-6">
          <Suspense fallback={<div>Loading resources...</div>}>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {resources.map((resource) => (
                <ResourceCard key={resource.id} resource={resource} />
              ))}
            </div>
          </Suspense>
        </TabsContent>

        <TabsContent value="study-abroad" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {studyAbroadResources.map((resource) => (
              <ResourceCard key={resource.id} resource={resource} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="internships" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {internshipResources.map((resource) => (
              <ResourceCard key={resource.id} resource={resource} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="visa-basics" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visaResources.map((resource) => (
              <ResourceCard key={resource.id} resource={resource} />
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {resources.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No resources found.</p>
        </div>
      )}
    </div>
  )
}
