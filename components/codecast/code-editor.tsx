"use client"

import dynamic from "next/dynamic"
import { useColorMode } from "@/lib/codecast/use-color-mode"
import type { Language } from "@/lib/codecast/types"

// `@uiw/react-textarea-code-editor` accesses `window` on import, so we must
// load it client-side only.
const CodeEditor = dynamic(
  // @ts-expect-error - no types for dynamic CSS
  () => import("@uiw/react-textarea-code-editor").then((mod) => mod.default),
  { ssr: false },
)

type Props = {
  value: string
  language: Language
  onChange: (next: string) => void
  /**
   * Lines that should be highlighted (1-indexed). Rendered as an overlay so the
   * teacher can see what's currently emphasized for students.
   */
  highlightedLines: number[]
  /** Called when the cursor selection changes so we can compute lines. */
  onSelectionChange?: (selectedLines: number[]) => void
  placeholder?: string
}

export function TeacherCodeEditor({
  value,
  language,
  onChange,
  highlightedLines,
  onSelectionChange,
  placeholder,
}: Props) {
  const colorMode = useColorMode()

  // Compute selected lines from a textarea selection.
  function handleSelect(e: React.SyntheticEvent<HTMLTextAreaElement>) {
    if (!onSelectionChange) return
    const ta = e.currentTarget
    const start = ta.selectionStart
    const end = ta.selectionEnd
    if (start === end) {
      // Single cursor position — derive the current line.
      const before = value.slice(0, start)
      const line = before.split("\n").length
      onSelectionChange([line])
      return
    }
    const before = value.slice(0, start)
    const startLine = before.split("\n").length
    const within = value.slice(start, end)
    const lineCount = within.split("\n").length
    const lines: number[] = []
    for (let i = 0; i < lineCount; i++) lines.push(startLine + i)
    onSelectionChange(lines)
  }

  return (
    <div className="relative h-full overflow-hidden rounded-md border border-border bg-card font-mono">
      {/* Highlighted-lines overlay */}
      <HighlightOverlay highlightedLines={highlightedLines} value={value} />
      {/* @ts-expect-error - dynamic */}
      <CodeEditor
        value={value}
        language={language}
        placeholder={placeholder ?? "// Start typing — students will see your code in real time"}
        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => onChange(e.target.value)}
        onSelect={handleSelect}
        onKeyUp={handleSelect}
        onClick={handleSelect}
        padding={16}
        data-color-mode={colorMode}
        style={{
          fontSize: 14,
          backgroundColor: "transparent",
          fontFamily:
            "var(--font-mono), ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
          minHeight: "100%",
          height: "100%",
          overflow: "auto",
        }}
        className="h-full w-full"
      />
    </div>
  )
}

function HighlightOverlay({
  highlightedLines,
  value,
}: {
  highlightedLines: number[]
  value: string
}) {
  if (highlightedLines.length === 0) return null
  // Approximate line height for a 14px font in this editor.
  const lineHeight = 21
  const padding = 16
  const totalLines = value.split("\n").length

  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {highlightedLines.map((ln) => {
        if (ln < 1 || ln > totalLines + 1) return null
        const top = padding + (ln - 1) * lineHeight
        return (
          <div
            key={ln}
            className="absolute left-0 right-0 bg-highlight/40"
            style={{ top, height: lineHeight }}
          />
        )
      })}
    </div>
  )
}
