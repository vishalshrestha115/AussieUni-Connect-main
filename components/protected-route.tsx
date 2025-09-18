"use client"

import React, { type ReactNode, useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { getAuthState, initSession } from "@/lib/auth"

interface ProtectedRouteProps {
  children: ReactNode
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const [status, setStatus] = useState<'loading' | 'authed' | 'anon'>(() => 'loading')

  React.useEffect(() => {
    let mounted = true
    const init = async () => {
      try {
        await initSession()
      } finally {
        if (!mounted) return
        setStatus(getAuthState() ? 'authed' : 'anon')
      }
    }
    init()
    return () => { mounted = false }
  }, [])

  if (status === 'loading') {
    return (
      <div className="p-6 space-y-4">
        <div className="max-w-2xl space-y-4">
          {/* Skeleton header */}
          <div className="space-y-2">
            <div className="h-7 w-48 bg-muted animate-pulse rounded" />
            <div className="h-4 w-72 bg-muted animate-pulse rounded" />
          </div>
          {/* Skeleton composer */}
          <div className="border rounded-lg p-4 space-y-4">
            <div className="h-4 w-40 bg-muted animate-pulse rounded" />
            <div className="h-20 w-full bg-muted animate-pulse rounded" />
            <div className="flex items-center justify-between">
              <div className="flex space-x-2">
                <div className="h-9 w-20 bg-muted animate-pulse rounded" />
                <div className="h-9 w-28 bg-muted animate-pulse rounded" />
              </div>
              <div className="h-9 w-20 bg-muted animate-pulse rounded" />
            </div>
          </div>
          {/* Skeleton posts */}
          <div className="space-y-4">
            {[0,1,2].map(i => (
              <div key={i} className="border rounded-lg p-4 space-y-3">
                <div className="flex space-x-3">
                  <div className="h-10 w-10 rounded-full bg-muted animate-pulse" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-32 bg-muted animate-pulse rounded" />
                    <div className="h-3 w-24 bg-muted animate-pulse rounded" />
                  </div>
                </div>
                <div className="h-4 w-full bg-muted animate-pulse rounded" />
                <div className="h-4 w-3/4 bg-muted animate-pulse rounded" />
                <div className="flex space-x-4 pt-2">
                  <div className="h-8 w-16 bg-muted animate-pulse rounded" />
                  <div className="h-8 w-20 bg-muted animate-pulse rounded" />
                  <div className="h-8 w-16 bg-muted animate-pulse rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (status === 'anon') {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle>Sign in to continue</CardTitle>
            <CardDescription>You need to be signed in to access this page</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col space-y-4">
            <Button asChild>
              <Link href="/signin">Sign in</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/signup">Create account</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return <>{children}</>
}
