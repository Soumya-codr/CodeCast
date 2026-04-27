"use client"

import { Hand, Users } from "lucide-react"
import type { PresenceState } from "@/lib/codecast/types"

export function ViewersPanel({ presences }: { presences: PresenceState[] }) {
  const viewers = presences.filter((p) => p.role === "viewer")
  const raisedHands = viewers.filter((p) => p.raised)

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold">Viewers</h3>
        </div>
        <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
          {viewers.length}
        </span>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2 py-2">
        {raisedHands.length > 0 && (
          <div className="mb-3 rounded-md border border-live/30 bg-live/5 p-2">
            <div className="mb-1.5 flex items-center gap-1.5 px-1 text-xs font-semibold text-live">
              <Hand className="h-3.5 w-3.5" />
              Raised hands
            </div>
            <ul className="flex flex-col gap-0.5">
              {raisedHands.map((v) => (
                <li
                  key={v.id}
                  className="flex items-center justify-between rounded px-2 py-1.5 text-sm"
                >
                  <span className="truncate">{v.name}</span>
                  <span className="text-base">✋</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {viewers.length === 0 ? (
          <p className="px-3 py-6 text-center text-sm text-muted-foreground">
            Nobody&apos;s here yet.
          </p>
        ) : (
          <ul className="flex flex-col gap-0.5">
            {viewers.map((v) => (
              <li
                key={v.id}
                className="flex items-center justify-between rounded px-2 py-1.5 text-sm"
              >
                <div className="flex items-center gap-2">
                  <span className="flex h-2 w-2 rounded-full bg-foreground/70" />
                  <span className="truncate">{v.name}</span>
                </div>
                {v.raised && <span className="text-base">✋</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
