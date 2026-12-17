import { useState } from "react"
import { useRoute } from "../app/router"
import { Btn, Page } from "../app/ui"
import { SizeRef } from "../components/SizeRef"
import { TOPICS, type Sticker } from "../data/stickers"
import { liveStickers } from "../lib/catalog"
import { allAnime } from "../lib/catalog"
import { norm } from "../data/anime"
import { getTaste, saveTaste, score, weights } from "../lib/taste"
import { IN_HAND, mk, SIZES } from "../data/sizes"
import { addSingle, cartCount, useTick } from "../lib/server"
const sel = "h-11 border border-border bg-card px-3"
export default function Shop() {
  useTick()
  const [q, setQ] = useState(""), [anime, setAnime] = useState(""), [topic, setTopic] = useState(useRoute().query.get("topic") ?? ""), [hand, setHand] = useState(false), [pick, setPick] = useState<Sticker | null>(null), [z, setZ] = useState(SIZES[0])
  const taste = getTaste(), [wish, setWish] = useState(false), all = liveStickers(), w = weights(taste), animes = [...new Set(all.filter((s) => s.topic === "Anime").map((s) => s.anime))]
  const aliases = (a: string) => [a, ...(allAnime().find((x) => x.name === a)?.alias ?? [])].map(norm)
  const hit = (s: Sticker) => { const n = norm(q); return !n || norm(s.name).includes(n) || norm(s.topic).includes(n) || aliases(s.anime).some((x) => x.includes(n)) }
  const list = all.filter((s) => !taste.less.includes(s.id) && (!wish || taste.wish.includes(s.id)) && (!topic || s.topic === topic) && (!anime || s.anime === anime) && (!hand || IN_HAND[s.id]) && hit(s)).sort((a, b) => score(w, b) - score(w, a))
  const open = (s: Sticker) => { setPick(s); setZ(SIZES.find((x) => x.label === IN_HAND[s.id]) ?? SIZES[0]) }
  return (<Page title="Shop" lead="Buy single stickers. Pick a topic, tap a sticker, choose its size and add it to your cart.">
    <div className="mb-3 flex gap-2 overflow-x-auto pb-1">{["", ...TOPICS].map((t) => <Btn key={t} className="shrink-0" variant={topic === t ? "primary" : "secondary"} aria-pressed={topic === t} onClick={() => { setTopic(t); setAnime("") }}>{t || "Everything"}</Btn>)}</div>
    <div className="flex flex-wrap items-center gap-2">
      <input aria-label="Search" placeholder="Search stickers or topics" value={q} onChange={(e) => setQ(e.target.value)} className={sel} />
      {(!topic || topic === "Anime") && <select aria-label="Anime" value={anime} onChange={(e) => setAnime(e.target.value)} className={sel}><option value="">All anime</option>{animes.map((a) => <option key={a}>{a}</option>)}</select>}
      <Btn variant={hand ? "primary" : "secondary"} aria-pressed={hand} onClick={() => setHand(!hand)}>In hand</Btn>
      <Btn variant={wish ? "primary" : "secondary"} aria-pressed={wish} onClick={() => setWish(!wish)}>Wishlist</Btn>
      <a href="#/cart" className="ml-auto font-semibold text-accent underline">Cart ({cartCount()})</a>
    </div>
    {taste.done && Object.keys(w).length > 0 && !anime && !q && <p className="mt-3 text-[13px] text-muted-foreground">Sorted for you. <a href="#/interests" className="underline">Change your interests</a></p>}
    {!list.length && <p className="mt-4">{hand ? "No stickers are marked in hand yet." : "No stickers match."}</p>}
    <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">{list.map((s) => <li key={s.id}><button className="w-full text-left" onClick={() => open(s)}>
      <div className={`r-${s.tier} pcard !h-auto aspect-[3/4]`}><img src={s.src} alt={s.name} loading="lazy" /></div>
      <span className="mt-2 block font-semibold">{s.name}</span>{IN_HAND[s.id] && <span className="inline-block bg-[var(--flame)] px-2 py-0.5 text-[12px] font-semibold text-[var(--deep)]">In hand: {IN_HAND[s.id]}</span>}</button></li>)}</ul>
    {pick && <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 md:items-center" onClick={() => setPick(null)}>
      <div role="dialog" aria-label={pick.name} className="max-h-[90dvh] w-full max-w-[460px] overflow-y-auto bg-background p-5 pb-8" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between"><b className="t-section">{pick.name}</b><button aria-label="Close" className="size-11 text-[24px]" onClick={() => setPick(null)}>×</button></div>
        <div className="my-2 flex gap-2"><Btn variant="secondary" onClick={() => saveTaste({ ...taste, wish: taste.wish.includes(pick.id) ? taste.wish.filter((x) => x !== pick.id) : [...taste.wish, pick.id] })}>{taste.wish.includes(pick.id) ? "Remove from wishlist" : "Add to wishlist"}</Btn><Btn variant="secondary" onClick={() => { saveTaste({ ...taste, less: [...taste.less, pick.id] }); setPick(null) }}>See less</Btn></div>
        <SizeRef z={z} />
        <div className="mt-3 grid grid-cols-3 gap-2">{SIZES.map((x) => <Btn key={x.label} variant={x === z ? "primary" : "secondary"} className="!px-2" onClick={() => setZ(x)}>{x.label}</Btn>)}</div>
        <Btn variant="flame" className="mt-4 w-full" onClick={() => { addSingle(pick.id, z.label); setPick(null) }}>Add to cart, {mk(z.price)}</Btn></div></div>}
  </Page>)
}
