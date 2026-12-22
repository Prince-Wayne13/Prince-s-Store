import { thumb } from "../lib/img"
import { useMemo } from "react"
import type { Sticker } from "../data/stickers"
import { collectionOf, shopStickers } from "../lib/catalog"
import { rank } from "../lib/feed"
import { Icon } from "../ui/icons"

// Overview first, details on demand: many stickers at a glance, grouped by anime or collection.
// A thumbnail opens that sticker's detail (price, sizes, add to cart) in the shop.
const SHOW = 4, THUMBS = 4
const link = (s: Sticker) => `#/shop?s=${s.id}`
const seeAll = (name: string, list: Sticker[]) => `#/shop?topic=${list[0].topic}${list[0].topic === "Anime" && name !== "More anime" ? "&anime=" + encodeURIComponent(name) : ""}`
export function StickerBoard({ first = SHOW }: { first?: number }) {
  const groups = useMemo(() => {
    const m = new Map<string, Sticker[]>()
    for (const s of rank(shopStickers())) { const k = collectionOf(s); m.set(k, [...(m.get(k) ?? []), s]) }
    return [...m.entries()] // collections follow the ranked order, so they change from visit to visit
  }, [shopStickers().length])
  if (!groups.length) return null
  const row = ([name, list]: [string, Sticker[]]) => (<li key={name} className="border border-border p-3">
    <div className="flex items-center justify-between"><h3 className="t-card">{name} <span className="font-normal text-muted-foreground">· {list.length}</span></h3>
      <a href={seeAll(name, list)} className="inline-flex min-h-11 items-center gap-1 font-semibold text-accent underline">See all<Icon name="arrowRight" size={16} /></a></div>
    <ul className="mt-1 grid grid-cols-4 gap-2">{list.slice(0, THUMBS).map((s) => <li key={s.id}><a href={link(s)} aria-label={`${s.name}. Open details`} className="scard !p-1"><span className="scard-img"><img src={thumb(s.src)} alt="" loading="lazy" decoding="async" /></span></a></li>)}</ul></li>)
  return (<>
    <ul className="grid gap-3 md:grid-cols-2">{groups.slice(0, first).map(row)}</ul>
    {groups.length > first && <details className="mt-3"><summary className="hit inline-flex min-h-11 cursor-pointer items-center font-semibold text-accent underline">More collections ({groups.length - first})</summary>
      <ul className="mt-3 grid gap-3 md:grid-cols-2">{groups.slice(first).map(row)}</ul></details>}
  </>)
}
