import { useEffect, useState } from "react"
import { useRoute } from "../app/router"
import { Btn, Page } from "../app/ui"
import { Heart } from "../components/Heart"
import { learn } from "../lib/feed"
import { SizeRef } from "../components/SizeRef"
import { TOPICS, type Sticker } from "../data/stickers"
import { react, reacted, shopStickers, soldOut } from "../lib/catalog"
import { read, write } from "../lib/store"
import { savedNumber } from "../lib/server"
import { allAnime } from "../lib/catalog"
import { norm } from "../data/anime"
import { getTaste, saveTaste, score, weights } from "../lib/taste"
import { IN_HAND, mk, SIZES } from "../data/sizes"
import { addSingle, cartCount, useTick } from "../lib/server"
const sel = "h-11 border border-border bg-card px-3"
const share = (s: Sticker) => {
  const url = `${location.origin}${location.pathname}#/shop?s=${s.id}`
  if (navigator.share) navigator.share({ title: s.name, url }).catch(() => {}); else window.open(`https://wa.me/?text=${encodeURIComponent(s.name + " " + url)}`, "_blank")
}
export default function Shop() {
  useTick()
  const [q, setQ] = useState(""), [anime, setAnime] = useState(""), [topic, setTopic] = useState(useRoute().query.get("topic") ?? ""), [hand, setHand] = useState(false), [pick, setPick] = useState<Sticker | null>(null), [z, setZ] = useState(SIZES[0]), [num, setNum] = useState(savedNumber()), [msg, setMsg] = useState(""), [added, setAdded] = useState(""), [hits, setHits] = useState<Record<string, number>>(() => read("topicHits", {}))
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
  return (<Page title="Shop" lead="Tap a sticker to buy it. Tap the heart to save it.">
    <div className="mb-3 flex gap-2 overflow-x-auto pb-1">{["", ...[...TOPICS].sort((a, b) => (hits[b] ?? 0) - (hits[a] ?? 0))].map((t) => <Btn key={t} className="shrink-0" variant={topic === t ? "primary" : "secondary"} aria-pressed={topic === t} onClick={() => { setTopic(t); setAnime(""); if (t) { const h = { ...hits, [t]: (hits[t] ?? 0) + 1 }; setHits(h); write("topicHits", h) } }}>{t || "Everything"}</Btn>)}</div>
    <input aria-label="Search" placeholder="Search stickers" value={q} onChange={(e) => setQ(e.target.value)} className={`${sel} w-full`} />
    <div className="mt-2 flex flex-wrap items-center gap-2">
      {topic === "Anime" && <select aria-label="Anime" value={anime} onChange={(e) => setAnime(e.target.value)} className={sel}><option value="">All anime</option>{animes.map((a) => <option key={a}>{a}</option>)}</select>}
      <Btn variant={wish ? "primary" : "secondary"} aria-pressed={wish} onClick={() => setWish(!wish)}>Saved</Btn>
      <Btn variant={hand ? "primary" : "secondary"} aria-pressed={hand} onClick={() => setHand(!hand)}>Available now</Btn>
      <a href="#/cart" className="ml-auto font-semibold text-accent underline">Cart ({cartCount()})</a>
    </div>
    {taste.done && Object.keys(w).length > 0 && !anime && !q && <p className="mt-3 text-[13px] text-muted-foreground">Sorted for you. <a href="#/interests" className="underline">Change your interests</a></p>}
    {!list.length && <p className="mt-4">{hand ? "Nothing is on hand right now." : "No stickers match."}</p>}
    <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{list.map((s) => <li key={s.id} className="relative"><button data-tour="choose" className="w-full text-left" onClick={() => open(s)}>
      <div className="pcard !h-auto aspect-[3/4] !border-0"><img src={s.src} alt="" loading="lazy" /></div>
      <span className="mt-2 block font-semibold">{s.name}</span><span className="block text-[13px] text-muted-foreground">{soldOut(s) ? "Sold out" : `From ${mk(SIZES[0].price)}`}</span></button>
      <Heart s={s} className="absolute right-1 top-1" /></li>)}</ul>
    {pick && <div className="modal fixed inset-0 z-50 flex items-end justify-center bg-black/50 md:items-center" onClick={() => setPick(null)}>
      <div role="dialog" aria-label={pick.name} className="max-h-[90dvh] w-full max-w-[460px] overflow-y-auto bg-background p-5 pb-8" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between"><b className="t-section">{pick.name}</b><button data-tour="close" aria-label="Close" className="size-11 text-[24px]" onClick={() => setPick(null)}>×</button></div>
        <div className="my-2 flex items-center gap-4"><Heart key={pick.id} s={pick} /><button className="h-11 underline" onClick={() => share(pick)}>Share</button><button className="h-11 underline text-muted-foreground" onClick={() => { saveTaste({ ...taste, less: [...taste.less, pick.id] }); learn(pick, "less"); setPick(null) }}>See less</button></div>
        {soldOut(pick) ? (reacted(pick.id, "notify") ? <p className="font-semibold">We will message you when it is back.</p> : <div className="space-y-2"><label className="block">WhatsApp number<input inputMode="tel" value={num} onChange={(e) => setNum(e.target.value.replace(/[^\d+]/g, ""))} className={`${sel} mt-1 block w-full`} /></label><Btn className="w-full" onClick={() => act(react(pick.id, "notify", true, num))}>Tell me when it's back</Btn></div>) : <>
        <SizeRef z={z} />
        <div data-tour="sizes" className="mt-3 grid grid-cols-3 gap-2">{SIZES.map((x) => <Btn key={x.label} variant={x === z ? "primary" : "secondary"} className="!px-2" onClick={() => setZ(x)}>{x.label}</Btn>)}</div>
        <Btn variant="flame" className="mt-4 w-full" onClick={() => { addSingle(pick.id, z.label); learn(pick, "cart"); setAdded(pick.name); setPick(null) }}>Add to cart, {mk(z.price)}</Btn></>}
        {msg && <p role="alert" className="mt-2 text-destructive">{msg}</p>}</div></div>}
    {added && <p role="status" className="added fixed inset-x-4 bottom-20 z-40 mx-auto max-w-[360px] bg-primary p-3 text-center font-semibold text-primary-foreground">✓ {added} added to cart</p>}
  </Page>)
}
