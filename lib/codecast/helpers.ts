import { LANGUAGES, type Language } from "./types"

export function generateRoomCode(): string {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"
  let s = ""
  for (let i = 0; i < 6; i++) {
    s += alphabet[Math.floor(Math.random() * alphabet.length)]
  }
  return s
}

export function getExtension(lang: Language): string {
  return LANGUAGES.find((l) => l.value === lang)?.ext ?? "txt"
}

export function formatDuration(ms: number): string {
  if (ms < 0) ms = 0
  const totalSec = Math.floor(ms / 1000)
  const h = Math.floor(totalSec / 3600)
  const m = Math.floor((totalSec % 3600) / 60)
  const s = totalSec % 60
  const pad = (n: number) => n.toString().padStart(2, "0")
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`
}

export function formatTime(ts: number): string {
  const d = new Date(ts)
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
}

export function downloadSnapshot(code: string, lang: Language, room: string) {
  const ext = getExtension(lang)
  const filename = `codecast-${room}-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.${ext}`
  const blob = new Blob([code], { type: "text/plain;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function getOrCreateClientId(): string {
  if (typeof window === "undefined") return ""
  const KEY = "codecast:client-id"
  let id = window.sessionStorage.getItem(KEY)
  if (!id) {
    id = crypto.randomUUID()
    window.sessionStorage.setItem(KEY, id)
  }
  return id
}

export function getOrCreateName(role: "teacher" | "viewer"): string {
  if (typeof window === "undefined") return ""
  const KEY = "codecast:display-name"
  let name = window.localStorage.getItem(KEY)
  if (!name) {
    const adjectives = ["Quick", "Bright", "Brave", "Calm", "Sharp", "Witty", "Bold", "Swift"]
    const animals = ["Fox", "Owl", "Otter", "Hawk", "Lynx", "Wolf", "Crane", "Heron"]
    const a = adjectives[Math.floor(Math.random() * adjectives.length)]
    const n = animals[Math.floor(Math.random() * animals.length)]
    name = `${a} ${n}`
  }
  return role === "teacher" ? name : name
}
