import { thumb } from "../lib/img"
import { useMemo, useState, type CSSProperties } from "react"
import { badgeOf, collectionOf, lovedIds, shopStickers } from "../lib/catalog"
import { norm } from "../data/anime"
import { Tag } from "./Tag"
import { rank } from "../lib/feed"

// For people who hate scrolling: the stickers sit on one sheet, like a real sticker sheet. One search box, one row of collections.
// Ranked by taste first, then most liked. Tap a sticker to open it in the shop (price, sizes, add to cart). The first screen shows a dozen; the rest is one tap.
const FIRST = 12
// Each sticker is tilted a little, always the same amount, so the sheet looks laid by hand and never jumps around.
const tilt = (id: string) => ((id.split("").reduce((a, c) => a + c.charCodeAt(0), 0) % 7) - 3) * 0.9
export function StickerWall() {
  const all = shopStickers(), [q, setQ] = useState(""), [col, setCol] = useState(""), [more, setMore] = useState(false), loved = lovedIds()
  const cols = useMemo(() => { const m = new Map<string, number>(); for (const s of all) m.set(collectionOf(s), (m.get(collectionOf(s)) ?? 0) + 1); return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([n]) => n) }, [all.length])
  const n = norm(q), found = all.filter((s) => (!col || collectionOf(s) === col) && (!n || norm(s.name).includes(n) || norm(collectionOf(s)).includes(n) || norm(s.anime).includes(n)))
  const list = rank(found, { surprise: !q && !col }) // same ranking as the shop: their taste first, a few surprises
  const shown = more || q || col ? list : list.slice(0, FIRST)
  if (!all.length) return null
  return (<div>
    <input aria-label="Search the sticker wall" placeholder="Search by anime or name" value={q} onChange={(e) => setQ(e.target.value)} className="h-11 w-full border border-border bg-card px-3" />
    <div className="mt-2 flex gap-2 overflow-x-auto pb-1">{["", ...cols].map((c) => <button key={c} aria-pressed={col === c} onClick={() => setCol(c)} className={`h-11 shrink-0 border px-3 font-semibold ${col === c ? "border-transparent bg-primary text-primary-foreground" : "border-border bg-card"}`}>{c || "All"}</button>)}</div>
    {!list.length ? <p role="status" className="mt-3 border border-dashed border-border p-4 text-muted-foreground">No sticker matches that. Clear the search to see the whole sheet.</p> :
      <div className="sheet mt-3"><ul className="sheet-grid">{shown.map((s) => { const b = badgeOf(s, loved), likes = s.likes ?? 0
        return (<li key={s.id} className="relative"><a href={`#/shop?s=${s.id}`} title={s.name} aria-label={`${s.name}. Open details`} className="sticker" style={{ "--tilt": tilt(s.id) + "deg" } as CSSProperties}>
          <img src={thumb(s.src)} alt="" loading="lazy" decoding="async" />{likes >= 3 && !b && <span className="sticker-likes" aria-hidden="true">♥ {likes}</span>}</a><Tag b={b} /></li>) })}</ul></div>}
    {!q && !col && list.length > FIRST && <button className="mt-3 inline-flex min-h-11 items-center font-semibold text-accent underline" aria-expanded={more} onClick={() => setMore(!more)}>{more ? "Show fewer" : `Show all ${list.length} stickers`}</button>}
  </div>)
}
