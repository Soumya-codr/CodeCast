"use client"

import { useEffect, useState } from "react"
import { Clock } from "lucide-react"
import { formatDuration } from "@/lib/codecast/helpers"

export function SessionTimer({ startedAt }: { startedAt: number }) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <div className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 font-mono text-xs tabular-nums text-muted-foreground">
      <Clock className="h-3.5 w-3.5" />
      <span aria-label="Session duration">{formatDuration(now - startedAt)}</span>
    </div>
  )
}
