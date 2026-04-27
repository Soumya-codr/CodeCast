"use client"

import { useEffect, useRef, useState } from "react"
import { Send, MessageCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { formatTime } from "@/lib/codecast/helpers"
import type { ChatMessage } from "@/lib/codecast/types"

export function ChatPanel({
  messages,
  onSend,
  selfName,
}: {
  messages: ChatMessage[]
  onSend: (text: string) => void
  selfName: string
}) {
  const [text, setText] = useState("")
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    // Scroll to bottom when a new message arrives.
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" })
  }, [messages.length])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!text.trim()) return
    onSend(text)
    setText("")
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <MessageCircle className="h-4 w-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold">Chat</h3>
        </div>
        <span className="text-xs text-muted-foreground">{messages.length}</span>
      </div>

      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
        {messages.length === 0 ? (
          <Empty className="border-none">
            <EmptyHeader>
              <EmptyTitle className="text-sm">No messages yet</EmptyTitle>
              <EmptyDescription className="text-xs">
                Ask a question or send a quick note.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ul className="flex flex-col gap-3">
            {messages.map((m) => {
              const isSelf = m.name === selfName
              const isTeacher = m.role === "teacher"
              return (
                <li key={m.id} className="flex flex-col gap-1">
                  <div className="flex items-baseline gap-2">
                    <span
                      className={
                        isTeacher
                          ? "text-xs font-semibold text-live"
                          : isSelf
                            ? "text-xs font-semibold text-foreground"
                            : "text-xs font-semibold text-foreground"
                      }
                    >
                      {m.name}
                      {isTeacher && (
                        <span className="ml-1 rounded bg-live/10 px-1 py-0.5 text-[10px] font-medium uppercase tracking-wider text-live">
                          Teacher
                        </span>
                      )}
                    </span>
                    <span className="text-[10px] tabular-nums text-muted-foreground">
                      {formatTime(m.ts)}
                    </span>
                  </div>
                  <p className="text-pretty break-words text-sm leading-relaxed text-foreground">
                    {m.message}
                  </p>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-border bg-card px-3 py-3"
      >
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message…"
          className="h-9"
          maxLength={500}
        />
        <Button
          type="submit"
          size="icon"
          variant="default"
          className="h-9 w-9 shrink-0"
          disabled={!text.trim()}
          aria-label="Send message"
        >
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  )
}
