"use client"

import Link from "next/link"

export default function ExplorePage() {
  const sections = [
    { href: "/universities", title: "Universities", desc: "Browse Australian universities" },
    { href: "/cities", title: "Cities", desc: "Explore student-friendly cities" },
    { href: "/resources", title: "Resources", desc: "Guides & study support" },
    { href: "/faq", title: "FAQ", desc: "Common questions" },
  ]
  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-semibold mb-6">Explore</h1>
      <p className="text-sm text-muted-foreground mb-8">Jump into key knowledge areas and directories.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {sections.map(s => (
          <Link key={s.href} href={s.href} className="group rounded-lg border p-4 hover:border-primary transition-colors">
            <h2 className="font-medium mb-1 group-hover:text-primary">{s.title}</h2>
            <p className="text-xs text-muted-foreground leading-relaxed">{s.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
