import { useState } from "react"
import type { Sticker } from "../data/stickers"
import { collectionOf } from "../lib/catalog"

// Related stickers on one sheet each, so a whole set can be seen at once. The order of the list sets the order of the walls.
export function Walls({ list, onOpen }: { list: Sticker[]; onOpen: (s: Sticker) => void }) {
  const [open, setOpen] = useState<string[]>([]), groups = new Map<string, Sticker[]>()
  list.forEach((s) => groups.set(collectionOf(s), [...(groups.get(collectionOf(s)) ?? []), s]))
  return (<div className="mt-4 space-y-6">{[...groups].map(([name, all]) => { const more = open.includes(name)
    return (<section key={name} aria-label={name}><h2 className="t-card">{name} ({all.length})</h2>
      <div className="sheet mt-2"><ul className="sheet-grid">{(more ? all : all.slice(0, 6)).map((s) => <li key={s.id}><button data-tour="choose" aria-label={`Open ${s.name}`} className="sticker w-full" onClick={() => onOpen(s)}><img src={s.src} alt="" loading="lazy" /></button></li>)}</ul></div>
      {all.length > 6 && <button className="min-h-11 font-semibold text-accent underline" aria-expanded={more} onClick={() => setOpen(more ? open.filter((x) => x !== name) : [...open, name])}>{more ? "Show fewer" : `Show all ${all.length}`}</button>}</section>) })}</div>)
}
