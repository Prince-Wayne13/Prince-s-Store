import { useState } from "react"
import { Btn, Page } from "../app/ui"
import { ANIME, SIZES, STICKERS, TIERS } from "../data/stickers"
import { addSingle, cartCount, useTick } from "../lib/server"
const sel = "h-11 border border-border bg-card px-3"
export default function Shop() {
  useTick()
  const [q, setQ] = useState(""), [anime, setAnime] = useState(""), [tier, setTier] = useState(""), [size, setSize] = useState(SIZES[0])
  const list = STICKERS.filter((s) => (!anime || s.anime === anime) && (!tier || s.tier === tier) && s.name.toLowerCase().includes(q.toLowerCase()))
  return (<Page title="Shop">
    <div className="flex flex-wrap gap-2">
      <input aria-label="Search" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} className={sel} />
      <select aria-label="Anime" value={anime} onChange={(e) => setAnime(e.target.value)} className={sel}><option value="">All anime</option>{ANIME.map((a) => <option key={a}>{a}</option>)}</select>
      <select aria-label="Rarity" value={tier} onChange={(e) => setTier(e.target.value)} className={sel}><option value="">All rarities</option>{TIERS.map((t) => <option key={t.tier} value={t.tier}>{t.label}</option>)}</select>
      <select aria-label="Size" value={size} onChange={(e) => setSize(e.target.value)} className={sel}>{SIZES.map((x) => <option key={x}>{x}</option>)}</select>
      <a href="#/cart" className="ml-auto self-center font-semibold text-accent underline">Cart ({cartCount()})</a>
    </div>
    <p className="mt-3 text-muted-foreground">{list.length ? `${list.length} stickers` : "No stickers match. Change a filter."}</p>
    <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">{list.map((s) => <li key={s.id} className={`r-${s.tier}`}>
      <div className="pcard !h-auto aspect-[3/4]"><img src={s.src} alt={s.name} loading="lazy" /><span className="badge">{s.tier}</span></div>
      <p className="mt-2 text-[13px] font-semibold">{s.name}</p><Btn variant="secondary" className="mt-1 w-full" onClick={() => addSingle(s.id, size)}>Add {size}</Btn></li>)}</ul>
  </Page>)
}
