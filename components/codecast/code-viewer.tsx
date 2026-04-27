"use client"

import { useColorMode } from "@/lib/codecast/use-color-mode"
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter"
import { oneDark, oneLight } from "react-syntax-highlighter/dist/esm/styles/prism"
import type { Language } from "@/lib/codecast/types"

type Props = {
  code: string
  language: Language
  highlightedLines: number[]
  emptyState?: React.ReactNode
}

// Map our language values to Prism language identifiers.
const LANG_MAP: Record<Language, string> = {
  javascript: "javascript",
  typescript: "typescript",
  python: "python",
  java: "java",
  cpp: "cpp",
  csharp: "csharp",
  go: "go",
  rust: "rust",
  ruby: "ruby",
  php: "php",
  html: "markup",
  css: "css",
  sql: "sql",
  bash: "bash",
  json: "json",
  markdown: "markdown",
}

export function CodeViewer({ code, language, highlightedLines, emptyState }: Props) {
  const colorMode = useColorMode()
  const isDark = colorMode === "dark"

  if (!code) {
    return (
      <div className="flex h-full items-center justify-center rounded-md border border-dashed border-border bg-card p-8 text-center">
        {emptyState}
      </div>
    )
  }

  const highlightedSet = new Set(highlightedLines)

  return (
    <div className="h-full overflow-auto rounded-md border border-border bg-card">
      <SyntaxHighlighter
        language={LANG_MAP[language] ?? "javascript"}
        style={isDark ? oneDark : oneLight}
        showLineNumbers
        wrapLines
        wrapLongLines={false}
        lineNumberStyle={{
          color: "var(--color-muted-foreground)",
          paddingRight: "1em",
          minWidth: "2.5em",
          opacity: 0.6,
          userSelect: "none",
        }}
        lineProps={(lineNumber: number) => {
          const isHl = highlightedSet.has(lineNumber)
          return {
            style: {
              display: "block",
              backgroundColor: isHl ? "var(--color-highlight)" : "transparent",
              borderLeft: isHl
                ? "3px solid var(--color-live)"
                : "3px solid transparent",
              paddingLeft: "0.5rem",
              marginLeft: "-0.5rem",
              transition: "background-color 150ms ease",
            },
          }
        }}
        customStyle={{
          margin: 0,
          padding: "1rem",
          background: "transparent",
          fontSize: 14,
          fontFamily:
            "var(--font-mono), ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
          minHeight: "100%",
        }}
        codeTagProps={{
          style: {
            fontFamily:
              "var(--font-mono), ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
          },
        }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  )
}
