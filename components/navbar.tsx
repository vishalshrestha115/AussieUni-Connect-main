"use client"

import type React from "react"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter, usePathname } from "next/navigation"
import { Search, Home, Briefcase, Bed, MessageCircle, Compass } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ThemeToggle } from "@/components/theme-toggle"
import { getAuthState, signOut, getCurrentUser, initSession, subscribeAuth } from "@/lib/auth"

export function NavBar() {
  const [searchQuery, setSearchQuery] = useState("")
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [currentUser, setCurrentUser] = useState(getCurrentUser())
  const router = useRouter()

  useEffect(() => {
    const updateAuthState = () => {
      const authState = getAuthState()
      setIsAuthenticated(authState)
      setCurrentUser(getCurrentUser())
    }

    initSession().finally(updateAuthState)
    const unsubscribe = subscribeAuth(updateAuthState)
    return () => {
      unsubscribe()
    }
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  const handleSignOut = async () => {
    await signOut()
    setIsAuthenticated(false)
    setCurrentUser(null)
    router.push("/")
    router.refresh()
  }

  // Simplified nav icon set similar to LinkedIn when authenticated
  const pathname = usePathname()

  // Primary nav items (now includes a single Explore link instead of a dropdown)
  const primaryNav = [
    { href: "/feed", label: "Feed", icon: Home },
    { href: "/jobs", label: "Jobs", icon: Briefcase },
    { href: "/rooms", label: "Rooms", icon: Bed },
    { href: "/chat", label: "Chat", icon: MessageCircle },
    { href: "/explore", label: "Explore", icon: Compass },
  ] as const

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="relative flex h-14 items-center px-4">
        {/* Left: brand + search */}
        <div className="flex items-center gap-4 flex-shrink-0">
          <Link href={isAuthenticated ? "/feed" : "/"} className="flex items-center space-x-2 font-bold">
            <span>AU Stuverse</span>
          </Link>
          <div className="hidden sm:block">
            <form onSubmit={handleSearch} className="relative w-56 lg:w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search..."
                className="pl-8"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </form>
          </div>
        </div>

        {/* Center: nav items (absolute for consistent centering) */}
        {isAuthenticated && (
          <nav className="absolute left-1/2 -translate-x-1/2 hidden md:flex items-stretch gap-4 text-sm font-medium">
    {primaryNav.map((item) => {
              const Icon = item.icon
              const active = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
      onClick={() => { if (typeof window !== 'undefined') window.dispatchEvent(new Event('route-progress:start')) }}
                  aria-label={item.label}
                  className={`group flex flex-col items-center justify-center px-3 pb-0.5 pt-1 rounded-md transition-colors border-b-2 border-transparent hover:text-foreground ${active ? "text-foreground rounded-none border-b-primary" : "text-muted-foreground"}`}
                >
                  <Icon className={`h-5 w-5 mb-0.5 ${active ? "" : "group-hover:text-foreground"}`} />
                  <span className="text-[11px] tracking-wide leading-none">{item.label}</span>
                </Link>
              )
            })}
          </nav>
        )}

        {/* Right: utilities */}
        <div className="flex items-center gap-2 ml-auto">
          <ThemeToggle />
          {isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full cursor-pointer">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={currentUser?.avatarUrl || "/placeholder.svg"} alt="User" />
                    <AvatarFallback>{currentUser?.name?.charAt(0) || "U"}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuItem asChild>
                  <Link href="/profile">Profile</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/settings">Settings</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/faq">FAQ</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut}>Sign out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/signin">Sign in</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/signup">Sign up</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
