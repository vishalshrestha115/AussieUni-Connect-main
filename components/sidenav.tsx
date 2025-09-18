"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Briefcase, BedDouble, MessageCircle, University, MapPin, BookOpen, Settings } from "lucide-react"
import { cn } from "@/lib/utils"
import { getAuthState } from "@/lib/auth"

const navigation = [
  { name: "Feed", href: "/feed", icon: Home, protected: true },
  { name: "Jobs", href: "/jobs", icon: Briefcase, protected: true },
  { name: "Rooms", href: "/rooms", icon: BedDouble, protected: true },
  { name: "Chat", href: "/chat", icon: MessageCircle, protected: true },
  { name: "Universities", href: "/universities", icon: University, protected: false },
  { name: "Cities", href: "/cities", icon: MapPin, protected: false },
  { name: "Resources", href: "/resources", icon: BookOpen, protected: false },
  { name: "Settings", href: "/settings", icon: Settings, protected: true },
  { name: "FAQ", href: "/faq", icon: BookOpen, protected: false },
]

export function SideNav() {
  const pathname = usePathname()
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    const updateAuthState = () => {
      setIsAuthenticated(getAuthState())
    }

    updateAuthState()

    // Listen for storage changes to sync across tabs
    const handleStorageChange = () => {
      updateAuthState()
    }

    window.addEventListener("storage", handleStorageChange)
    return () => window.removeEventListener("storage", handleStorageChange)
  }, [])

  return (
    <nav className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 md:pt-14">
      <div className="flex flex-col flex-grow pt-5 bg-background border-r overflow-y-auto">
        <div className="flex flex-col flex-grow px-4">
          <ul className="space-y-1">
            {navigation.map((item) => {
              const isActive = pathname === item.href
              const canAccess = !item.protected || isAuthenticated

              if (!canAccess) return null

              return (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className={cn(
                      "group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground hover:bg-accent",
                    )}
                  >
                    <item.icon
                      className={cn(
                        "mr-3 h-5 w-5 flex-shrink-0",
                        isActive ? "text-primary-foreground" : "text-muted-foreground",
                      )}
                    />
                    {item.name}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </nav>
  )
}
