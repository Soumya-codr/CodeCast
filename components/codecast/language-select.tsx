"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { LANGUAGES, type Language } from "@/lib/codecast/types"

export function LanguageSelect({
  value,
  onChange,
  disabled,
}: {
  value: Language
  onChange: (lang: Language) => void
  disabled?: boolean
}) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v as Language)} disabled={disabled}>
      <SelectTrigger className="h-9 w-[160px] font-mono text-xs">
        <SelectValue placeholder="Language" />
      </SelectTrigger>
      <SelectContent>
        {LANGUAGES.map((l) => (
          <SelectItem key={l.value} value={l.value} className="font-mono text-xs">
            {l.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
