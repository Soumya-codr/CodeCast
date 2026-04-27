"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { ArrowLeft, Download, Hand, Radio, Users, MessageCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { CodeViewer } from "./code-viewer"
import { ChatPanel } from "./chat-panel"
import { ReactionsBar } from "./reactions-bar"
import { ReactionsOverlay } from "./reactions-overlay"
import { LiveBadge } from "./live-badge"
import { useCodecast } from "@/lib/codecast/use-codecast"
import {
  downloadSnapshot,
  getOrCreateClientId,
  getOrCreateName,
} from "@/lib/codecast/helpers"

export function ViewerRoom({ room }: { room: string }) {
  const [clientId, setClientId] = useState<string>("")
  const [name, setName] = useState<string>("")
  const [handRaised, setHandRaised] = useState(false)

  useEffect(() => {
    setClientId(getOrCreateClientId())
    setName(getOrCreateName("viewer") || "Viewer")
  }, [])

  const realtime = useCodecast({
    room,
    role: "viewer",
    name: name || "Viewer",
    clientId,
  })

  const teacher = useMemo(
    () => realtime.presences.find((p) => p.role === "teacher"),
    [realtime.presences],
  )
  const viewerCount = useMemo(
    () => realtime.presences.filter((p) => p.role === "viewer").length,
    [realtime.presences],
  )

  function handleSnapshot() {
    if (!realtime.code) return
    downloadSnapshot(realtime.code, realtime.language, room)
  }

  function toggleHand() {
    const next = !handRaised
    setHandRaised(next)
    realtime.setRaisedHand(next)
  }

  if (!clientId) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-background text-muted-foreground">
        Connecting…
      </div>
    )
  }

  const teacherLive = realtime.teacherPresent

  return (
    <div className="flex h-svh flex-col bg-background text-foreground">
      {/* Top bar */}
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-4 py-3">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            aria-label="Back to home"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-foreground text-background">
              <Radio className="h-3.5 w-3.5" />
            </div>
            <span className="hidden font-mono text-sm font-semibold sm:inline">CodeCast</span>
          </div>
          <LiveBadge
            live={teacherLive}
            label={teacherLive ? "Live" : "Waiting for teacher"}
          />
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs sm:flex">
            <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              Room
            </span>
            <span className="font-mono text-sm font-semibold tracking-widest">{room}</span>
          </div>
          <div className="hidden items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs text-muted-foreground sm:flex">
            <Users className="h-3.5 w-3.5" />
            <span className="tabular-nums">{viewerCount}</span>
          </div>
          <Button
            onClick={handleSnapshot}
            size="sm"
            variant="default"
            className="gap-2"
            disabled={!realtime.code}
          >
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Snapshot</span>
          </Button>
        </div>
      </header>

      {/* Main */}
      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[1fr_320px]">
        {/* Viewer column */}
        <section className="relative flex min-h-0 flex-col p-3 lg:p-4">
          {/* Toolbar */}
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              {teacher ? (
                <>
                  <span className="flex h-2 w-2 rounded-full bg-live" />
                  <span>
                    Watching{" "}
                    <span className="font-medium text-foreground">{teacher.name}</span> —{" "}
                    <span className="font-mono uppercase">{realtime.language}</span>
                  </span>
                </>
              ) : (
                <span>Connecting to the room…</span>
              )}
            </div>
            <div className="ml-auto flex items-center gap-2">
              <ReactionsBar onReact={realtime.sendReaction} />
              <Button
                onClick={toggleHand}
                size="sm"
                variant={handRaised ? "default" : "outline"}
                className="gap-1.5"
                aria-pressed={handRaised}
              >
                <Hand className={handRaised ? "h-4 w-4" : "h-4 w-4"} />
                {handRaised ? "Lower hand" : "Raise hand"}
              </Button>
            </div>
          </div>

          {/* Code viewer */}
          <div className="relative min-h-0 flex-1">
            <CodeViewer
              code={realtime.code}
              language={realtime.language}
              highlightedLines={realtime.highlightedLines}
              emptyState={
                teacherLive ? (
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <div className="h-8 w-8 animate-pulse rounded-full bg-muted" />
                    <p className="text-sm">Waiting for the teacher to start typing…</p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <Radio className="h-6 w-6" />
                    <p className="text-sm font-medium text-foreground">
                      The teacher hasn&apos;t joined yet
                    </p>
                    <p className="text-xs">
                      You&apos;ll see code appear here as soon as they start broadcasting.
                    </p>
                  </div>
                )
              }
            />
            <ReactionsOverlay reactions={realtime.floatingReactions} />
          </div>

          {/* Footer */}
          <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
            <span>
              Watching as{" "}
              <span className="font-medium text-foreground">{name || "Viewer"}</span>
            </span>
            {realtime.highlightedLines.length > 0 && (
              <span>
                Highlighted:{" "}
                <span className="font-mono text-foreground">
                  {realtime.highlightedLines.length === 1
                    ? `line ${realtime.highlightedLines[0]}`
                    : `${realtime.highlightedLines.length} lines`}
                </span>
              </span>
            )}
          </div>
        </section>

        {/* Side column */}
        <aside className="hidden min-h-0 border-l border-border bg-card lg:flex lg:flex-col">
          <Tabs defaultValue="chat" className="flex h-full min-h-0 flex-col gap-0">
            <TabsList className="grid h-auto w-full shrink-0 grid-cols-1 rounded-none bg-card p-0">
              <TabsTrigger
                value="chat"
                className="rounded-none border-b border-border data-[state=active]:border-foreground data-[state=active]:shadow-none"
              >
                <MessageCircle className="mr-2 h-4 w-4" />
                Chat
              </TabsTrigger>
            </TabsList>
            <TabsContent value="chat" className="m-0 min-h-0 flex-1">
              <ChatPanel
                messages={realtime.messages}
                onSend={realtime.sendChat}
                selfName={name}
              />
            </TabsContent>
          </Tabs>
        </aside>
      </div>

      {/* Mobile chat strip */}
      <div className="shrink-0 border-t border-border bg-card lg:hidden">
        <details className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-2.5 text-sm">
            <span className="font-medium">Chat</span>
            <span className="text-xs text-muted-foreground">
              {realtime.messages.length} messages
            </span>
          </summary>
          <div className="h-72">
            <ChatPanel
              messages={realtime.messages}
              onSend={realtime.sendChat}
              selfName={name}
            />
          </div>
        </details>
      </div>
    </div>
  )
}
