"use client"

import type { FloatingReaction } from "@/lib/codecast/use-codecast"

export function ReactionsOverlay({ reactions }: { reactions: FloatingReaction[] }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {reactions.map((r) => (
        <div
          key={r.id}
          className="absolute bottom-2 select-none text-3xl"
          style={{
            left: `${r.x}%`,
            animation: "codecast-rise 3.4s ease-out forwards",
          }}
        >
          <span aria-label={`${r.name} reacted with ${r.emoji}`}>{r.emoji}</span>
        </div>
      ))}
    </div>
  )
}
