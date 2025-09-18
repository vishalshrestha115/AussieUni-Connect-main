"use client"
import Link from "next/link"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { University, MapPin, Briefcase, BedDouble, BookOpen, Users } from "lucide-react"
import { getAuthState, initSession } from "@/lib/auth"

export default function HomePage() {
  const router = useRouter()
  const [checked, setChecked] = useState(false)
  const [isAuthed, setIsAuthed] = useState(false)

  useEffect(() => {
    ; (async () => {
      await initSession()
      const authed = getAuthState()
      setIsAuthed(authed)
      setChecked(true)
      if (authed) {
        router.replace("/feed")
      }
    })()
  }, [router])

  if (!checked) {
    return <div className="flex items-center justify-center min-h-[400px] text-muted-foreground text-sm">Loading...</div>
  }

  // If not authenticated show a minimal sign-in first landing (login-first requirement)
  return (
    <div className="space-y-12 max-w-4xl mx-auto">
      {/* Hero Section */}
      <section className="text-center space-y-6 py-12">
        <div className="space-y-4">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Sign in to AU Stuverse</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">Log in or create an account to access the student feed, jobs, rooms, resources and more.</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button size="lg" asChild>
            <Link href="/signin">Sign In</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/signup">Create Account</Link>
          </Button>
        </div>
      </section>
      <section className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <Users className="h-8 w-8 text-primary mb-2" />
            <CardTitle>Why Join?</CardTitle>
            <CardDescription>Access community feed, jobs, rooms and study resources tailored for international students.</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">Create a profile to connect and collaborate.</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <BookOpen className="h-8 w-8 text-primary mb-2" />
            <CardTitle>Need Help?</CardTitle>
            <CardDescription>Visit the FAQ page after signing in or explore public city and university info.</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">We continuously add new guides.</CardContent>
        </Card>
      </section>
    </div>
  )
}
