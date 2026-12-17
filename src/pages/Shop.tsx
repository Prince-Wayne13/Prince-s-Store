import { useEffect, useState } from "react"
import { useRoute } from "../app/router"
import { Btn, Page } from "../app/ui"
import { Feed, share } from "../components/Feed"
import { learn } from "../lib/feed"
import { SizeRef } from "../components/SizeRef"
import { TOPICS, type Sticker } from "../data/stickers"
import { react, reacted, shopStickers, soldOut, stockLabel } from "../lib/catalog"
import { read, write } from "../lib/store"
import { savedNumber } from "../lib/server"
import { allAnime } from "../lib/catalog"
import { norm } from "../data/anime"
import { getTaste, saveTaste, score, weights } from "../lib/taste"
import { IN_HAND, mk, SIZES } from "../data/sizes"
import { addSingle, cartCount, useTick } from "../lib/server"
const sel = "h-11 border border-border bg-card px-3"
export default function Shop() {
  useTick()
  const [q, setQ] = useState(""), [anime, setAnime] = useState(""), [topic, setTopic] = useState(useRoute().query.get("topic") ?? ""), [hand, setHand] = useState(false), [pick, setPick] = useState<Sticker | null>(null), [z, setZ] = useState(SIZES[0]), [num, setNum] = useState(savedNumber()), [msg, setMsg] = useState(""), [grid, setGrid] = useState(false), [more, setMore] = useState(false), [added, setAdded] = useState(""), [hits, setHits] = useState<Record<string, number>>(() => read("topicHits", {}))
  useEffect(() => { if (!added) return; const t = setTimeout(() => setAdded(""), 2000); return () => clearTimeout(t) }, [added])
  const taste = getTaste(), [wish, setWish] = useState(false), all = shopStickers(), w = weights(taste), animes = [...new Set(all.filter((s) => s.topic === "Anime").map((s) => s.anime))]
  const aliases = (a: string) => [a, ...(allAnime().find((x) => x.name === a)?.alias ?? [])].map(norm)
  const hit = (s: Sticker) => { const n = norm(q); return !n || norm(s.name).includes(n) || norm(s.topic).includes(n) || aliases(s.anime).some((x) => x.includes(n)) }
  const list = all.filter((s) => !taste.less.includes(s.id) && (!wish || taste.wish.includes(s.id)) && (!topic || s.topic === topic) && (!anime || s.anime === anime) && (!hand || !!s.stock) && hit(s)).sort((a, b) => score(w, b) - score(w, a) || (b.hot ?? 0) - (a.hot ?? 0))
  const act = (f: Promise<void>) => { setMsg(""); f.catch((x) => setMsg((x as Error).message)) }
  const shared = useRoute().query.get("s")
  // A shared link opens that sticker once the list has it.
  useEffect(() => { const s = all.find((x) => x.id === shared); if (s) open(s) }, [shared, all.length])
  const open = (s: Sticker) => { setMsg(""); setPick(s); setZ(SIZES.find((x) => x.label === IN_HAND[s.id]) ?? SIZES[0]) }
  return (<Page title="Shop" lead="Pick a sticker, choose its size, add it to your cart.">
    <div className="mb-3 flex gap-2 overflow-x-auto pb-1">{["", ...[...TOPICS].sort((a, b) => (hits[b] ?? 0) - (hits[a] ?? 0))].map((t) => <Btn key={t} className="shrink-0" variant={topic === t ? "primary" : "secondary"} aria-pressed={topic === t} onClick={() => { setTopic(t); setAnime(""); if (t) { const h = { ...hits, [t]: (hits[t] ?? 0) + 1 }; setHits(h); write("topicHits", h) } }}>{t || "Everything"}</Btn>)}</div>
    <div className="flex flex-wrap items-center gap-2">
      <input aria-label="Search" placeholder="Search stickers or topics" value={q} onChange={(e) => setQ(e.target.value)} className={sel} />
      {topic === "Anime" && <select aria-label="Anime" value={anime} onChange={(e) => setAnime(e.target.value)} className={sel}><option value="">All anime</option>{animes.map((a) => <option key={a}>{a}</option>)}</select>}
      <Btn variant="secondary" aria-expanded={more} onClick={() => setMore(!more)}>Filters{hand || wish ? " (on)" : ""}</Btn>
      {more && <><Btn variant={hand ? "primary" : "secondary"} aria-pressed={hand} onClick={() => setHand(!hand)}>Available now</Btn>
      <Btn variant={wish ? "primary" : "secondary"} aria-pressed={wish} onClick={() => setWish(!wish)}>Wishlist</Btn>
      <Btn variant="secondary" onClick={() => setGrid(!grid)}>{grid ? "Feed view" : "Grid view"}</Btn></>}
      <a href="#/cart" className="ml-auto font-semibold text-accent underline">Cart ({cartCount()})</a>
    </div>
    {taste.done && Object.keys(w).length > 0 && !anime && !q && <p className="mt-3 text-[13px] text-muted-foreground">Sorted for you. <a href="#/interests" className="underline">Change your interests</a></p>}
    {!list.length && <p className="mt-4">{hand ? "Nothing is on hand right now." : "No stickers match."}</p>}
    {!grid ? <Feed list={list} open={open} /> : <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">{list.map((s) => <li key={s.id}><button className="w-full text-left" onClick={() => open(s)}>
      <div className={`r-${s.tier} pcard !h-auto aspect-[3/4]`}><img src={s.src} alt={s.name} loading="lazy" /></div>
      <span className="mt-2 block font-semibold">{s.name}</span><span className="block text-[12px] text-muted-foreground">{stockLabel(s)}{s.likes ? `, ${s.likes} ${s.likes === 1 ? "like" : "likes"}` : ""}</span></button></li>)}</ul>}
    {pick && <div className="modal fixed inset-0 z-50 flex items-end justify-center bg-black/50 md:items-center" onClick={() => setPick(null)}>
      <div role="dialog" aria-label={pick.name} className="max-h-[90dvh] w-full max-w-[460px] overflow-y-auto bg-background p-5 pb-8" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between"><b className="t-section">{pick.name}</b><button data-tour="close" aria-label="Close" className="size-11 text-[24px]" onClick={() => setPick(null)}>×</button></div>
        <div className="my-2 flex flex-wrap gap-2"><Btn variant="secondary" className="react" aria-pressed={reacted(pick.id, "like")} onClick={() => act(react(pick.id, "like", !reacted(pick.id, "like")))}>{reacted(pick.id, "like") ? "Liked" : "Like"}</Btn><Btn variant="secondary" className="react" aria-pressed={taste.wish.includes(pick.id)} onClick={() => saveTaste({ ...taste, wish: taste.wish.includes(pick.id) ? taste.wish.filter((x) => x !== pick.id) : [...taste.wish, pick.id] })}>{taste.wish.includes(pick.id) ? "Remove from wishlist" : "Add to wishlist"}</Btn><Btn variant="secondary" onClick={() => { saveTaste({ ...taste, less: [...taste.less, pick.id] }); learn(pick, "less"); setPick(null) }}>See less</Btn><Btn variant="secondary" onClick={() => share(pick)}>Share</Btn></div>
        {soldOut(pick) ? (reacted(pick.id, "notify") ? <p className="font-semibold">We will message you when it is back.</p> : <div className="space-y-2"><label className="block">WhatsApp number<input inputMode="tel" value={num} onChange={(e) => setNum(e.target.value.replace(/[^\d+]/g, ""))} className={`${sel} mt-1 block w-full`} /></label><Btn className="w-full" onClick={() => act(react(pick.id, "notify", true, num))}>Tell me when it's back</Btn></div>) : <>
        <SizeRef z={z} />
        <div data-tour="sizes" className="mt-3 grid grid-cols-3 gap-2">{SIZES.map((x) => <Btn key={x.label} variant={x === z ? "primary" : "secondary"} className="!px-2" onClick={() => setZ(x)}>{x.label}</Btn>)}</div>
        <Btn variant="flame" className="mt-4 w-full" onClick={() => { addSingle(pick.id, z.label); learn(pick, "cart"); setAdded(pick.name); setPick(null) }}>Add to cart, {mk(z.price)}</Btn></>}
        {msg && <p role="alert" className="mt-2 text-destructive">{msg}</p>}</div></div>}
    {added && <p role="status" className="added fixed inset-x-4 bottom-20 z-40 mx-auto max-w-[360px] bg-primary p-3 text-center font-semibold text-primary-foreground">✓ {added} added to cart</p>}
  </Page>)
}
