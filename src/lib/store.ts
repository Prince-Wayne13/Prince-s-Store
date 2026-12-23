import { useSyncExternalStore } from "react"
import { track } from "./track"
// Everything in the demo is saved on the phone. The real version swaps these two functions for server calls.
let ver = 0
// The sticker list is large, so it is only parsed again when the saved text has changed.
const parsed = new Map<string, { raw: string; value: unknown }>()
export const read = <T,>(k: string, d: T): T => {
  try {
    const v = localStorage.getItem("ps." + k)
    if (!v || v === "null") return d
    if (k !== "stickers") return JSON.parse(v)
    let hit = parsed.get(k)
    if (hit?.raw !== v) parsed.set(k, (hit = { raw: v, value: JSON.parse(v) }))
    return hit.value as T
  } catch { return d }
}
export const write = (k: string, v: unknown): boolean => {
  let ok = true
  try { localStorage.setItem("ps." + k, JSON.stringify(v)) } catch { ok = false }
  if (k === "cart" && JSON.stringify(v).length > 20) track("cart")
  ver++; window.dispatchEvent(new Event("ps")); return ok
}
const pad = (n: number) => String(n).padStart(2, "0")
export const day = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` }
export const dayNo = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000)
export const dateOf = (n: number) => new Date(n * 86400000 + new Date().getTimezoneOffset() * 60000).toLocaleDateString("en-GB", { day: "numeric", month: "short" })
export const useTick = () => useSyncExternalStore((cb) => { window.addEventListener("ps", cb); return () => window.removeEventListener("ps", cb) }, () => ver + ":" + day())
export const wipeDevice = () => Object.keys(localStorage).filter((k) => k.startsWith("ps.")).forEach((k) => localStorage.removeItem(k))
