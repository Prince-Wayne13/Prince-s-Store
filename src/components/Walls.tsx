import { useState } from "react"
import { Icon } from "../ui/icons"
import { thumb } from "../lib/img"
import type { Sticker } from "../data/stickers"
import { collectionOf } from "../lib/catalog"

// Related stickers on one sheet each, so a whole set can be seen at once. The order of the list sets the order of the walls.
export function Walls({ list, onOpen }: { list: Sticker[]; onOpen: (s: Sticker) => void }) {
  const [open, setOpen] = useState<string[]>([]), [count, setCount] = useState(6), groups = new Map<string, Sticker[]>()
  list.forEach((s) => groups.set(collectionOf(s), [...(groups.get(collectionOf(s)) ?? []), s]))
  return (<div className="mt-4 space-y-6">{[...groups].slice(0, count).map(([name, all]) => { const more = open.includes(name)
    return (<section key={name} aria-label={name}><h2 className="t-card">{name} ({all.length})</h2>
      <div className="sheet mt-2"><ul className="sheet-grid">{(more ? all : all.slice(0, 6)).map((s) => <li key={s.id}><button data-tour="choose" aria-label={`Open ${s.name}`} className="sticker w-full" onClick={() => onOpen(s)}><img src={thumb(s.src)} alt="" loading="lazy" decoding="async" /></button></li>)}</ul></div>
      {all.length > 6 && <button className="min-h-11 font-semibold text-accent underline" aria-expanded={more} onClick={() => setOpen(more ? open.filter((x) => x !== name) : [...open, name])}>{more ? "Show fewer" : `Show all ${all.length}`}</button>}</section>) })}
    {groups.size > count ? <button className="flex min-h-12 w-full items-center justify-center gap-2 border border-border bg-card font-semibold" onClick={() => setCount(count + 6)}><Icon name="chevDown" />Show more walls ({groups.size - count} left)</button>
      : groups.size > 0 && <p className="border-t border-border pt-4 text-center text-muted-foreground">That is the last wall.</p>}</div>)
}
