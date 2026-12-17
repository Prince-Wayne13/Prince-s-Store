import { useState } from "react"
import { Btn, Page } from "../app/ui"
import { SizeRef } from "../components/SizeRef"
import { ANIME, STICKERS, type Sticker } from "../data/stickers"
import { IN_HAND, mk, SIZES } from "../data/sizes"
import { addSingle, cartCount, useTick } from "../lib/server"
const sel = "h-11 border border-border bg-card px-3"
export default function Shop() {
  useTick()
  const [q, setQ] = useState(""), [anime, setAnime] = useState(""), [hand, setHand] = useState(false), [pick, setPick] = useState<Sticker | null>(null), [z, setZ] = useState(SIZES[0])
  const list = STICKERS.filter((s) => (!anime || s.anime === anime) && (!hand || IN_HAND[s.id]) && s.name.toLowerCase().includes(q.toLowerCase()))
  const open = (s: Sticker) => { setPick(s); setZ(SIZES.find((x) => x.label === IN_HAND[s.id]) ?? SIZES[0]) }
  return (<Page title="Shop">
    <div className="flex flex-wrap items-center gap-2">
      <input aria-label="Search" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} className={sel} />
      <select aria-label="Anime" value={anime} onChange={(e) => setAnime(e.target.value)} className={sel}><option value="">All anime</option>{ANIME.map((a) => <option key={a}>{a}</option>)}</select>
      <Btn variant={hand ? "primary" : "secondary"} aria-pressed={hand} onClick={() => setHand(!hand)}>In hand</Btn>
      <a href="#/cart" className="ml-auto font-semibold text-accent underline">Cart ({cartCount()})</a>
    </div>
    {!list.length && <p className="mt-4">{hand ? "No stickers are marked in hand yet." : "No stickers match."}</p>}
    <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">{list.map((s) => <li key={s.id}><button className="w-full text-left" onClick={() => open(s)}>
      <div className={`r-${s.tier} pcard !h-auto aspect-[3/4]`}><img src={s.src} alt={s.name} loading="lazy" /></div>
      <span className="mt-2 block font-semibold">{s.name}</span>{IN_HAND[s.id] && <span className="inline-block bg-[var(--flame)] px-2 py-0.5 text-[12px] font-semibold text-[var(--deep)]">In hand: {IN_HAND[s.id]}</span>}</button></li>)}</ul>
    {pick && <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 md:items-center" onClick={() => setPick(null)}>
      <div role="dialog" aria-label={pick.name} className="max-h-[90dvh] w-full max-w-[460px] overflow-y-auto bg-background p-5 pb-8" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between"><b className="t-section">{pick.name}</b><button aria-label="Close" className="size-11 text-[24px]" onClick={() => setPick(null)}>×</button></div>
        <SizeRef z={z} />
        <div className="mt-3 grid grid-cols-3 gap-2">{SIZES.map((x) => <Btn key={x.label} variant={x === z ? "primary" : "secondary"} className="!px-2" onClick={() => setZ(x)}>{x.label}</Btn>)}</div>
        <Btn variant="flame" className="mt-4 w-full" onClick={() => { addSingle(pick.id, z.label); setPick(null) }}>Add to cart, {mk(z.price)}</Btn></div></div>}
  </Page>)
}
