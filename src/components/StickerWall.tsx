import { useMemo, useState } from "react"
import { collectionOf, shopStickers } from "../lib/catalog"
import { norm } from "../data/anime"

// For people who hate scrolling: every sticker on one wall, names under the pictures, one search box.
// Tap a picture to open it in the shop (price, sizes, add to cart). The first screen shows a dozen; the rest is one tap.
const FIRST = 12
export function StickerWall() {
  const all = shopStickers(), [q, setQ] = useState(""), [col, setCol] = useState(""), [more, setMore] = useState(false)
  const cols = useMemo(() => { const m = new Map<string, number>(); for (const s of all) m.set(collectionOf(s), (m.get(collectionOf(s)) ?? 0) + 1); return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([n]) => n) }, [all.length])
  const n = norm(q), list = all.filter((s) => (!col || collectionOf(s) === col) && (!n || norm(s.name).includes(n) || norm(collectionOf(s)).includes(n) || norm(s.anime).includes(n)))
    .sort((a, b) => (b.likes ?? 0) - (a.likes ?? 0) || (b.hot ?? 0) - (a.hot ?? 0))
  const shown = more || q || col ? list : list.slice(0, FIRST)
  if (!all.length) return null
  return (<div>
    <input aria-label="Search the sticker wall" placeholder="Search by anime or name" value={q} onChange={(e) => setQ(e.target.value)} className="h-11 w-full border border-border bg-card px-3" />
    <div className="mt-2 flex gap-2 overflow-x-auto pb-1">{["", ...cols].map((c) => <button key={c} aria-pressed={col === c} onClick={() => setCol(c)} className={`h-11 shrink-0 border px-3 font-semibold ${col === c ? "border-transparent bg-primary text-primary-foreground" : "border-border bg-card"}`}>{c || "All"}</button>)}</div>
    {!list.length ? <p role="status" className="mt-3 border border-dashed border-border p-4 text-muted-foreground">No sticker matches that. Clear the search to see the whole wall.</p> :
      <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">{shown.map((s) => <li key={s.id}><a href={`#/shop?s=${s.id}`} className="scard !p-1"><span className="scard-img"><img src={s.src} alt={s.name} loading="lazy" /></span>
        <span className="mt-1 block truncate px-0.5 text-[12px] font-semibold">{s.name}</span></a></li>)}</ul>}
    {!q && !col && list.length > FIRST && <button className="mt-3 inline-flex min-h-11 items-center font-semibold text-accent underline" aria-expanded={more} onClick={() => setMore(!more)}>{more ? "Show fewer" : `Show all ${list.length} stickers`}</button>}
  </div>)
}
