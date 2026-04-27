"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import type { RealtimeChannel } from "@supabase/supabase-js"
import { getSupabaseClient } from "@/lib/supabase/client"
import type {
  ChatMessage,
  CodeUpdate,
  HighlightUpdate,
  Language,
  PresenceState,
  ReactionEvent,
  Role,
} from "./types"

type Options = {
  room: string
  role: Role
  name: string
  /** Stable id for this client (used for presence + dedupe). */
  clientId: string
}

export type FloatingReaction = {
  id: string
  emoji: string
  name: string
  /** Random horizontal offset 0-100 (%) for animation. */
  x: number
}

export type CodecastState = {
  code: string
  language: Language
  highlightedLines: number[]
  messages: ChatMessage[]
  presences: PresenceState[]
  floatingReactions: FloatingReaction[]
  /** Connection status. */
  connected: boolean
  /** Whether the teacher (broadcaster) is currently in the room. */
  teacherPresent: boolean
}

export function useCodecast({ room, role, name, clientId }: Options) {
  const [state, setState] = useState<CodecastState>({
    code: "",
    language: "javascript",
    highlightedLines: [],
    messages: [],
    presences: [],
    floatingReactions: [],
    connected: false,
    teacherPresent: false,
  })

  const channelRef = useRef<RealtimeChannel | null>(null)
  // Mirror code locally so the teacher's typing isn't overwritten by their own broadcast echo.
  const localCodeRef = useRef<string>("")
  const localLangRef = useRef<Language>("javascript")
  const localHighlightRef = useRef<number[]>([])

  // ---- Setup channel ----
  useEffect(() => {
    if (!clientId) return
    const supabase = getSupabaseClient()
    const channel = supabase.channel(`codecast:${room}`, {
      config: {
        broadcast: { self: false, ack: false },
        presence: { key: clientId },
      },
    })

    channel
      .on("broadcast", { event: "code-update" }, ({ payload }) => {
        const p = payload as CodeUpdate
        if (role === "viewer") {
          localCodeRef.current = p.code
          localLangRef.current = p.language
          setState((s) => ({ ...s, code: p.code, language: p.language }))
        }
      })
      .on("broadcast", { event: "highlight-update" }, ({ payload }) => {
        const p = payload as HighlightUpdate
        if (role === "viewer") {
          localHighlightRef.current = p.lines
          setState((s) => ({ ...s, highlightedLines: p.lines }))
        }
      })
      .on("broadcast", { event: "request-state" }, () => {
        // Only the teacher responds to state requests so late joiners catch up.
        if (role === "teacher") {
          channel.send({
            type: "broadcast",
            event: "code-update",
            payload: {
              code: localCodeRef.current,
              language: localLangRef.current,
              ts: Date.now(),
            } satisfies CodeUpdate,
          })
          channel.send({
            type: "broadcast",
            event: "highlight-update",
            payload: { lines: localHighlightRef.current } satisfies HighlightUpdate,
          })
        }
      })
      .on("broadcast", { event: "chat" }, ({ payload }) => {
        const msg = payload as ChatMessage
        setState((s) => ({ ...s, messages: [...s.messages, msg].slice(-200) }))
      })
      .on("broadcast", { event: "reaction" }, ({ payload }) => {
        const r = payload as ReactionEvent
        const fr: FloatingReaction = {
          id: r.id,
          emoji: r.emoji,
          name: r.name,
          x: Math.random() * 80 + 10,
        }
        setState((s) => ({ ...s, floatingReactions: [...s.floatingReactions, fr] }))
        // Auto-remove after animation completes
        setTimeout(() => {
          setState((s) => ({
            ...s,
            floatingReactions: s.floatingReactions.filter((x) => x.id !== fr.id),
          }))
        }, 3500)
      })
      .on("presence", { event: "sync" }, () => {
        const raw = channel.presenceState<PresenceState>()
        const all: PresenceState[] = []
        for (const key of Object.keys(raw)) {
          const entries = raw[key]
          for (const entry of entries) {
            all.push(entry)
          }
        }
        const teacherPresent = all.some((p) => p.role === "teacher")
        setState((s) => ({ ...s, presences: all, teacherPresent }))
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await channel.track({
            id: clientId,
            name,
            role,
            raised: false,
          } satisfies PresenceState)
          setState((s) => ({ ...s, connected: true }))
          // Viewers ask for the current state on join.
          if (role === "viewer") {
            channel.send({
              type: "broadcast",
              event: "request-state",
              payload: {},
            })
          }
        }
      })

    channelRef.current = channel

    return () => {
      channel.unsubscribe()
      channelRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room, role, clientId])

  // ---- Teacher actions ----
  const broadcastCode = useCallback(
    (code: string, language: Language) => {
      localCodeRef.current = code
      localLangRef.current = language
      const ch = channelRef.current
      if (!ch) return
      ch.send({
        type: "broadcast",
        event: "code-update",
        payload: { code, language, ts: Date.now() } satisfies CodeUpdate,
      })
    },
    [],
  )

  const broadcastHighlight = useCallback((lines: number[]) => {
    localHighlightRef.current = lines
    const ch = channelRef.current
    if (!ch) return
    ch.send({
      type: "broadcast",
      event: "highlight-update",
      payload: { lines } satisfies HighlightUpdate,
    })
  }, [])

  // ---- Shared actions ----
  const sendChat = useCallback(
    (message: string) => {
      const ch = channelRef.current
      if (!ch || !message.trim()) return
      const msg: ChatMessage = {
        id: crypto.randomUUID(),
        name,
        role,
        message: message.trim(),
        ts: Date.now(),
      }
      // Echo locally first (broadcast self:false).
      setState((s) => ({ ...s, messages: [...s.messages, msg].slice(-200) }))
      ch.send({ type: "broadcast", event: "chat", payload: msg })
    },
    [name, role],
  )

  const sendReaction = useCallback(
    (emoji: string) => {
      const ch = channelRef.current
      if (!ch) return
      const r: ReactionEvent = {
        id: crypto.randomUUID(),
        name,
        emoji,
        ts: Date.now(),
      }
      // Echo locally.
      const fr: FloatingReaction = {
        id: r.id,
        emoji: r.emoji,
        name: r.name,
        x: Math.random() * 80 + 10,
      }
      setState((s) => ({ ...s, floatingReactions: [...s.floatingReactions, fr] }))
      setTimeout(() => {
        setState((s) => ({
          ...s,
          floatingReactions: s.floatingReactions.filter((x) => x.id !== fr.id),
        }))
      }, 3500)
      ch.send({ type: "broadcast", event: "reaction", payload: r })
    },
    [name],
  )

  const setRaisedHand = useCallback(
    async (raised: boolean) => {
      const ch = channelRef.current
      if (!ch) return
      await ch.track({ id: clientId, name, role, raised } satisfies PresenceState)
    },
    [clientId, name, role],
  )

  return {
    ...state,
    broadcastCode,
    broadcastHighlight,
    sendChat,
    sendReaction,
    setRaisedHand,
  }
}
