"use client"
import { useEffect, useRef, useState } from "react"
import { usePathname } from "next/navigation"

export function TopProgress() {
  const pathname = usePathname()
  
  const [visible, setVisible] = useState(false)
  const [pct, setPct] = useState(0)
  const loopRef = useRef<NodeJS.Timeout | null>(null)
  const hideRef = useRef<NodeJS.Timeout | null>(null)

  const startLoop = () => {
    stopLoop()
    loopRef.current = setInterval(() => {
      setPct(p => {
        if (p < 30) return p + 10
        if (p < 60) return p + 4
        if (p < 80) return p + 2
        if (p < 92) return p + 1
        return p
      })
    }, 180)
  }
  const stopLoop = () => { if (loopRef.current) { clearInterval(loopRef.current); loopRef.current = null } }

  const begin = () => {
    if (visible) return
    setVisible(true)
    setPct(0)
    requestAnimationFrame(() => setPct(12))
    startLoop()
  }

  const finish = () => {
    stopLoop()
    setPct(100)
    if (hideRef.current) clearTimeout(hideRef.current)
    hideRef.current = setTimeout(() => { setVisible(false); setPct(0) }, 320)
  }

  // Manual start event from nav clicks (fires before route change completes)
  useEffect(() => {
    const handler = () => begin()
    window.addEventListener('route-progress:start', handler)
    return () => window.removeEventListener('route-progress:start', handler)
  }, [])

  // Finish when path or search changes (navigation committed)
  useEffect(() => {
    if (!visible) return
    const t = setTimeout(() => finish(), 120) 
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  // Cleanup
  useEffect(() => () => { stopLoop(); if (hideRef.current) clearTimeout(hideRef.current) }, [])

  if (!visible) return null

  return (
    <div
      className="fixed top-0 left-0 z-[60] h-[3px] bg-primary transition-[width] duration-300 ease-out"
      style={{ width: `${pct}%`, boxShadow: "0 0 6px var(--primary)" }}
    />
  )
}
