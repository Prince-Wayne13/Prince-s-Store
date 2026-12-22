import { Icon } from "../ui/icons"
import { useState, type ReactNode } from "react"
import { read, write } from "../lib/store"

// Contextual onboarding: one short tip, shown where it becomes useful, gone for good once dismissed.
export function Hint({ id, children }: { id: string; children: ReactNode }) {
  const [gone, setGone] = useState(() => read("hint." + id, false))
  if (gone) return null
  return (<p role="note" className="mt-3 flex items-start gap-2 border border-border bg-muted p-3 text-[13px]"><span className="flex-1">{children}</span>
    <button aria-label="Hide tip" className="-m-2 grid size-11 shrink-0 place-items-center text-[18px]" onClick={() => { write("hint." + id, true); setGone(true) }}><Icon name="x" size={18} /></button></p>)
}
