import { useState } from "react"
import { react, reacted } from "../lib/catalog"
import { learn } from "../lib/feed"
import { getTaste, saveTaste } from "../lib/taste"
import type { Sticker } from "../data/stickers"
import { Icon } from "../ui/icons"
import { toast } from "./Toast"

// One heart: likes the sticker and keeps it in Saved.
export function Heart({ s, className = "" }: { s: Sticker; className?: string }) {
  const [want, setWant] = useState<boolean | null>(null)
  const on = want ?? (getTaste().wish.includes(s.id) || reacted(s.id, "like"))
  const toggle = () => {
    const t = getTaste(), rest = t.wish.filter((x) => x !== s.id)
    setWant(!on); saveTaste({ ...t, wish: on ? rest : [...rest, s.id] })
    if (!on) learn(s, "wish")
    toast(on ? "Removed from saved" : "Saved ♥", on ? "info" : "ok")
    react(s.id, "like", !on).catch(() => {}) // saved on the phone even if this fails
  }
  return <button className={"heart " + (className || "relative")} aria-pressed={on} aria-label={`Save ${s.name}`} onClick={toggle}><Icon name="heart" size={22} /></button>
}
