"use client"

import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"

const REACTIONS: { emoji: string; label: string }[] = [
  { emoji: "👍", label: "Thumbs up" },
  { emoji: "❤️", label: "Heart" },
  { emoji: "🔥", label: "Fire" },
  { emoji: "😄", label: "Smile" },
  { emoji: "🤔", label: "Thinking" },
  { emoji: "🎉", label: "Celebrate" },
]

export function ReactionsBar({ onReact }: { onReact: (emoji: string) => void }) {
  return (
    <ButtonGroup className="bg-card">
      {REACTIONS.map((r) => (
        <Button
          key={r.emoji}
          variant="outline"
          size="sm"
          aria-label={r.label}
          onClick={() => onReact(r.emoji)}
          className="h-9 w-9 text-base"
        >
          {r.emoji}
        </Button>
      ))}
    </ButtonGroup>
  )
}
