"use client"

import Link from "next/link"
import { useEffect, useMemo, useRef, useState } from "react"
import {
  ArrowLeft,
  Copy,
  Check,
  Highlighter,
  Eraser,
  Share2,
  Radio,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { TeacherCodeEditor } from "./code-editor"
import { LanguageSelect } from "./language-select"
import { ChatPanel } from "./chat-panel"
import { ViewersPanel } from "./viewers-panel"
import { SessionTimer } from "./session-timer"
import { LiveBadge } from "./live-badge"
import { ReactionsOverlay } from "./reactions-overlay"
import { useCodecast } from "@/lib/codecast/use-codecast"
import { getOrCreateClientId, getOrCreateName } from "@/lib/codecast/helpers"
import type { Language } from "@/lib/codecast/types"

const STARTER_BY_LANG: Partial<Record<Language, string>> = {
  javascript: `// Welcome to CodeCast — students will see your edits live.\nfunction greet(name) {\n  return \`Hello, \${name}!\`\n}\n\nconsole.log(greet("class"))\n`,
  typescript: `// Welcome to CodeCast — students will see your edits live.\nfunction greet(name: string): string {\n  return \`Hello, \${name}!\`\n}\n\nconsole.log(greet("class"))\n`,
  python: `# Welcome to CodeCast — students will see your edits live.\ndef greet(name: str) -> str:\n    return f"Hello, {name}!"\n\nprint(greet("class"))\n`,
}

export function TeacherRoom({ room }: { room: string }) {
  const [clientId, setClientId] = useState<string>("")
  const [name, setName] = useState<string>("")
  const [code, setCode] = useState<string>("")
  const [language, setLanguage] = useState<Language>("javascript")
  const [highlightedLines, setHighlightedLines] = useState<number[]>([])
  const [selectedLines, setSelectedLines] = useState<number[]>([])
  const [copied, setCopied] = useState(false)
  const [startedAt] = useState<number>(() => Date.now())
  const [shareLink, setShareLink] = useState<string>("")
  const [linkCopied, setLinkCopied] = useState(false)

  // Initialize client id and name on mount.
  useEffect(() => {
    setClientId(getOrCreateClientId())
    setName(getOrCreateName("teacher") || "Teacher")
    if (typeof window !== "undefined") {
      setShareLink(`${window.location.origin}/watch/${room}`)
    }
  }, [room])

  // Seed with starter code on first language pick.
  useEffect(() => {
    if (code === "" && STARTER_BY_LANG[language]) {
      setCode(STARTER_BY_LANG[language] ?? "")
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const realtime = useCodecast({
    room,
    role: "teacher",
    name: name || "Teacher",
    clientId,
  })

  // Debounce-broadcast code changes.
  const broadcastTimer = useRef<number | null>(null)
  useEffect(() => {
    if (!realtime.connected) return
    if (broadcastTimer.current) window.clearTimeout(broadcastTimer.current)
    broadcastTimer.current = window.setTimeout(() => {
      realtime.broadcastCode(code, language)
    }, 120)
    return () => {
      if (broadcastTimer.current) window.clearTimeout(broadcastTimer.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, language, realtime.connected])

  function handleHighlightSelected() {
    if (selectedLines.length === 0) return
    setHighlightedLines(selectedLines)
    realtime.broadcastHighlight(selectedLines)
  }

  function handleClearHighlight() {
    setHighlightedLines([])
    realtime.broadcastHighlight([])
  }

  function handleLanguageChange(lang: Language) {
    setLanguage(lang)
    // If user hasn't customized the code yet, swap in a starter for the new language.
    const isUntouched =
      code.trim() === "" || Object.values(STARTER_BY_LANG).includes(code)
    const nextStarter = STARTER_BY_LANG[lang]
    if (isUntouched && nextStarter) {
      setCode(nextStarter)
    }
  }

  async function copyRoomCode() {
    await navigator.clipboard.writeText(room)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  async function copyShareLink() {
    await navigator.clipboard.writeText(shareLink)
    setLinkCopied(true)
    setTimeout(() => setLinkCopied(false), 1500)
  }

  const viewerCount = useMemo(
    () => realtime.presences.filter((p) => p.role === "viewer").length,
    [realtime.presences],
  )

  // Don't render the realtime UI until clientId is initialized (client-only).
  if (!clientId) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-background text-muted-foreground">
        Connecting…
      </div>
    )
  }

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
          <LiveBadge live={realtime.connected} label={realtime.connected ? "Live" : "Connecting"} />
          <SessionTimer startedAt={startedAt} />
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={copyRoomCode}
            className="group flex items-center gap-2 rounded-md border border-border bg-card px-2.5 py-1.5 transition-colors hover:bg-accent"
            aria-label="Copy room code"
          >
            <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              Room
            </span>
            <span className="font-mono text-sm font-semibold tracking-widest">{room}</span>
            {copied ? (
              <Check className="h-3.5 w-3.5 text-foreground" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground" />
            )}
          </button>
          <Button onClick={copyShareLink} size="sm" variant="secondary" className="gap-2">
            {linkCopied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
            <span className="hidden sm:inline">
              {linkCopied ? "Copied" : "Share link"}
            </span>
          </Button>
        </div>
      </header>

      {/* Main */}
      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[1fr_320px]">
        {/* Editor column */}
        <section className="relative flex min-h-0 flex-col p-3 lg:p-4">
          {/* Toolbar */}
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <LanguageSelect value={language} onChange={handleLanguageChange} />
            <div className="ml-auto flex items-center gap-2">
              <span className="text-xs text-muted-foreground">
                {selectedLines.length > 0
                  ? `${selectedLines.length} line${selectedLines.length > 1 ? "s" : ""} selected`
                  : "Click or select lines to highlight"}
              </span>
              <Button
                size="sm"
                variant="outline"
                onClick={handleHighlightSelected}
                disabled={selectedLines.length === 0}
                className="gap-1.5"
              >
                <Highlighter className="h-3.5 w-3.5" />
                Highlight
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={handleClearHighlight}
                disabled={highlightedLines.length === 0}
                className="gap-1.5"
              >
                <Eraser className="h-3.5 w-3.5" />
                Clear
              </Button>
            </div>
          </div>

          {/* Editor */}
          <div className="relative min-h-0 flex-1">
            <TeacherCodeEditor
              value={code}
              language={language}
              onChange={setCode}
              highlightedLines={highlightedLines}
              onSelectionChange={setSelectedLines}
            />
            <ReactionsOverlay reactions={realtime.floatingReactions} />
          </div>

          {/* Viewer count + name (mobile-friendly footer) */}
          <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
            <span>
              Broadcasting as{" "}
              <span className="font-medium text-foreground">{name || "Teacher"}</span>
            </span>
            <span>
              <span className="font-medium text-foreground">{viewerCount}</span>{" "}
              {viewerCount === 1 ? "viewer" : "viewers"} connected
            </span>
          </div>
        </section>

        {/* Side column */}
        <aside className="hidden min-h-0 border-l border-border bg-card lg:flex lg:flex-col">
          <Tabs defaultValue="chat" className="flex h-full min-h-0 flex-col gap-0">
            <TabsList className="grid h-auto w-full shrink-0 grid-cols-2 rounded-none bg-card p-0">
              <TabsTrigger
                value="chat"
                className="rounded-none border-b border-border data-[state=active]:border-foreground data-[state=active]:shadow-none"
              >
                Chat
              </TabsTrigger>
              <TabsTrigger
                value="viewers"
                className="rounded-none border-b border-border data-[state=active]:border-foreground data-[state=active]:shadow-none"
              >
                Viewers ({viewerCount})
              </TabsTrigger>
            </TabsList>
            <TabsContent value="chat" className="m-0 min-h-0 flex-1">
              <ChatPanel
                messages={realtime.messages}
                onSend={realtime.sendChat}
                selfName={name}
              />
            </TabsContent>
            <TabsContent value="viewers" className="m-0 min-h-0 flex-1">
              <ViewersPanel presences={realtime.presences} />
            </TabsContent>
          </Tabs>
        </aside>
      </div>

      {/* Mobile chat strip */}
      <div className="shrink-0 border-t border-border bg-card lg:hidden">
        <details className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-2.5 text-sm">
            <span className="font-medium">Chat & Viewers</span>
            <span className="text-xs text-muted-foreground">
              {realtime.messages.length} msgs · {viewerCount} viewers
            </span>
          </summary>
          <div className="h-72">
            <ChatPanel messages={realtime.messages} onSend={realtime.sendChat} selfName={name} />
          </div>
        </details>
      </div>
    </div>
  )
}
