import { useEffect, useState } from "react"

// Visible system state: every like, save, add and removal says so, so the person (and the admin numbers) can be trusted.
type T = { id: number; text: string; tone: "ok" | "info" }
let n = 0
export const toast = (text: string, tone: T["tone"] = "ok") => window.dispatchEvent(new CustomEvent("ps-toast", { detail: { id: ++n, text, tone } }))

export function Toasts() {
  const [list, set] = useState<T[]>([])
  useEffect(() => {
    const f = (e: Event) => {
      const t = (e as CustomEvent<T>).detail
      set((l) => [...l.slice(-1), t])
      setTimeout(() => set((l) => l.filter((x) => x.id !== t.id)), t.text.length > 40 ? 7000 : 2200)
    }
    addEventListener("ps-toast", f); return () => removeEventListener("ps-toast", f)
  }, [])
  return (<div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-[60] mx-auto flex max-w-[360px] flex-col gap-2 lg:bottom-6">
    {list.map((t) => <p key={t.id} className="added bg-primary p-3 text-center font-semibold text-primary-foreground">{t.tone === "ok" ? "✓ " : ""}{t.text}</p>)}</div>)
}
