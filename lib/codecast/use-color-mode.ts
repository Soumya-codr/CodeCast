"use client"

import { useEffect, useState } from "react"

/**
 * Detects whether the user prefers dark mode. Falls back to light when SSR.
 * Updates live when the system preference changes.
 */
export function useColorMode(): "light" | "dark" {
  const [mode, setMode] = useState<"light" | "dark">("light")

  useEffect(() => {
    if (typeof window === "undefined") return
    const mq = window.matchMedia("(prefers-color-scheme: dark)")
    const update = () => setMode(mq.matches ? "dark" : "light")
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [])

  return mode
}
