"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { Radio, Eye, Sparkles, ArrowRight, Github } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Field, FieldLabel, FieldGroup, FieldDescription } from "@/components/ui/field"
import { generateRoomCode } from "@/lib/codecast/helpers"

export function HomeHero() {
  const router = useRouter()
  const [name, setName] = useState("")
  const [joinCode, setJoinCode] = useState("")
  const [error, setError] = useState<string | null>(null)

  function startTeaching() {
    if (!name.trim()) {
      setError("Enter your name to continue.")
      return
    }
    const code = generateRoomCode()
    if (typeof window !== "undefined") {
      window.localStorage.setItem("codecast:display-name", name.trim())
    }
    router.push(`/teach/${code}`)
  }

  function joinRoom() {
    if (!name.trim()) {
      setError("Enter your name to continue.")
      return
    }
    const code = joinCode.trim().toUpperCase()
    if (!/^[A-Z0-9]{4,10}$/.test(code)) {
      setError("Enter a valid room code.")
      return
    }
    if (typeof window !== "undefined") {
      window.localStorage.setItem("codecast:display-name", name.trim())
    }
    router.push(`/watch/${code}`)
  }

  return (
    <main className="min-h-svh bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-foreground text-background">
              <Radio className="h-4 w-4" />
            </div>
            <span className="font-mono text-sm font-semibold tracking-tight">CodeCast</span>
          </div>
          <a
            href="https://github.com"
            className="hidden items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground sm:flex"
          >
            <Github className="h-4 w-4" />
            <span>Source</span>
          </a>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <div className="flex flex-col items-center text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
            <span className="relative flex h-2 w-2">
              <span
                className="absolute inline-flex h-full w-full rounded-full bg-live opacity-75"
                style={{ animation: "codecast-pulse 1.5s ease-in-out infinite" }}
              />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-live" />
            </span>
            Live broadcasting, no install required
          </div>
          <h1 className="text-balance text-4xl font-semibold tracking-tight md:text-6xl">
            Teach code in real time.
          </h1>
          <p className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
            CodeCast mirrors what you type to every student instantly. They follow along in a
            beautiful, syntax-highlighted viewer and can download a snapshot whenever they need it.
          </p>
        </div>

        <div className="mx-auto mt-12 grid max-w-4xl gap-4 md:grid-cols-2">
          {/* Teacher card */}
          <Card className="flex flex-col gap-6 border-border bg-card p-6">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-foreground text-background">
                  <Radio className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-lg font-semibold">Start teaching</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Open a room, share the code, start broadcasting.
                </p>
              </div>
              <span className="rounded-full bg-live/10 px-2 py-0.5 text-xs font-medium text-live">
                Broadcaster
              </span>
            </div>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="name-teach">Your name</FieldLabel>
                <Input
                  id="name-teach"
                  placeholder="e.g. Mr. Avery"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    setError(null)
                  }}
                />
                <FieldDescription>Visible to students in the room.</FieldDescription>
              </Field>
            </FieldGroup>
            <Button onClick={startTeaching} className="w-full" size="lg">
              Create a room
              <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </Card>

          {/* Viewer card */}
          <Card className="flex flex-col gap-6 border-border bg-card p-6">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
                  <Eye className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-lg font-semibold">Join a class</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Enter the room code your teacher shared.
                </p>
              </div>
              <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
                Viewer
              </span>
            </div>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="name-watch">Your name</FieldLabel>
                <Input
                  id="name-watch"
                  placeholder="e.g. Sam"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    setError(null)
                  }}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="room-code">Room code</FieldLabel>
                <Input
                  id="room-code"
                  placeholder="e.g. K7M2QX"
                  value={joinCode}
                  onChange={(e) => {
                    setJoinCode(e.target.value.toUpperCase())
                    setError(null)
                  }}
                  className="font-mono uppercase tracking-widest"
                  maxLength={10}
                />
              </Field>
            </FieldGroup>
            <Button onClick={joinRoom} variant="secondary" className="w-full" size="lg">
              Join room
              <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </Card>
        </div>

        {error && (
          <p className="mx-auto mt-4 max-w-md text-center text-sm text-destructive">{error}</p>
        )}

        <div className="mx-auto mt-20 grid max-w-4xl gap-6 sm:grid-cols-3">
          <Feature
            title="Real-time mirror"
            body="Every keystroke streams over Supabase Realtime in milliseconds. No refresh."
          />
          <Feature
            title="Snapshot anytime"
            body="Students download the current code as a file with the right extension."
          />
          <Feature
            title="Built-in chat"
            body="Questions, raised hands and reactions all in one place."
          />
        </div>

        <div className="mt-16 flex justify-center">
          <div className="inline-flex items-center gap-2 text-xs text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5" />
            No accounts. No setup. Just share a link.
          </div>
        </div>
      </section>
    </main>
  )
}

function Feature({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <h3 className="font-medium">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
    </div>
  )
}
