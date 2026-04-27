export type Language =
  | "javascript"
  | "typescript"
  | "python"
  | "java"
  | "cpp"
  | "csharp"
  | "go"
  | "rust"
  | "ruby"
  | "php"
  | "html"
  | "css"
  | "sql"
  | "bash"
  | "json"
  | "markdown"

export const LANGUAGES: { value: Language; label: string; ext: string }[] = [
  { value: "javascript", label: "JavaScript", ext: "js" },
  { value: "typescript", label: "TypeScript", ext: "ts" },
  { value: "python", label: "Python", ext: "py" },
  { value: "java", label: "Java", ext: "java" },
  { value: "cpp", label: "C++", ext: "cpp" },
  { value: "csharp", label: "C#", ext: "cs" },
  { value: "go", label: "Go", ext: "go" },
  { value: "rust", label: "Rust", ext: "rs" },
  { value: "ruby", label: "Ruby", ext: "rb" },
  { value: "php", label: "PHP", ext: "php" },
  { value: "html", label: "HTML", ext: "html" },
  { value: "css", label: "CSS", ext: "css" },
  { value: "sql", label: "SQL", ext: "sql" },
  { value: "bash", label: "Bash", ext: "sh" },
  { value: "json", label: "JSON", ext: "json" },
  { value: "markdown", label: "Markdown", ext: "md" },
]

export type Role = "teacher" | "viewer"

export type CodeUpdate = {
  code: string
  language: Language
  ts: number
}

export type HighlightUpdate = {
  lines: number[]
}

export type ChatMessage = {
  id: string
  name: string
  role: Role
  message: string
  ts: number
}

export type ReactionEvent = {
  id: string
  name: string
  emoji: string
  ts: number
}

export type RaiseHandEvent = {
  id: string
  name: string
  raised: boolean
}

export type PresenceState = {
  id: string
  name: string
  role: Role
  raised?: boolean
}
