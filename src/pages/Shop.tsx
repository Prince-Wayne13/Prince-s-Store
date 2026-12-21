import { useEffect, useRef, useState } from "react"
import { useRoute } from "../app/router"
import { Btn, Page } from "../app/ui"
import { Heart } from "../components/Heart"
import { learn, mix } from "../lib/feed"
import { Walls } from "../components/Walls"
import { SizeRef } from "../components/SizeRef"
import { TOPICS, type Sticker } from "../data/stickers"
import { Tag } from "../components/Tag"
import { StickerFeed } from "../components/StickerFeed"
import { ViewToggle, type View } from "../components/ViewToggle"
import { badgeOf, collectionOf, lovedIds, react, reacted, restockShort, restockText, shopStickers, soldOut, stockLabel } from "../lib/catalog"
import { useScrollLock } from "../lib/lock"
import { toast } from "../components/Toast"
import { Hint } from "../components/Hint"
import { logSticker } from "../lib/insights"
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
  const rt = useRoute()
  const [q, setQ] = useState(""), [anime, setAnime] = useState(rt.query.get("anime") ?? ""), [topic, setTopic] = useState(rt.query.get("topic") ?? ""), [hand, setHand] = useState(false), [pick, setPick] = useState<Sticker | null>(null), [z, setZ] = useState(SIZES[0]), [num, setNum] = useState(savedNumber()), [msg, setMsg] = useState(""), [hits, setHits] = useState<Record<string, number>>(() => read("topicHits", {})), [fopen, setFopen] = useState(false), [view, setViewRaw] = useState<View>(() => read<View>("shopView", "grid"))
  const dlg = useRef<HTMLDivElement>(null), back = useRef<HTMLElement | null>(null)
  // The page behind a pop-up stays still, and focus goes into it and back out (Test 1, issue 8).
  useScrollLock(!!pick)
  useEffect(() => { if (pick) { back.current = document.activeElement as HTMLElement; dlg.current?.querySelector<HTMLElement>("button")?.focus() } else back.current?.focus?.() }, [pick?.id])
  useEffect(() => { const f = (e: KeyboardEvent) => e.key === "Escape" && setPick(null); addEventListener("keydown", f); return () => removeEventListener("keydown", f) }, [])
  const taste = getTaste(), [wish, setWish] = useState(false), all = shopStickers(), w = weights(taste), animes = [...new Set(all.filter((s) => s.topic === "Anime").map((s) => s.anime))]
  const aliases = (a: string) => [a, ...(allAnime().find((x) => x.name === a)?.alias ?? [])].map(norm)
  const hit = (s: Sticker) => { const n = norm(q); return !n || norm(s.name).includes(n) || norm(s.topic).includes(n) || aliases(s.anime).some((x) => x.includes(n)) }
  const found = all.filter((s) => !taste.less.includes(s.id) && (!wish || taste.wish.includes(s.id)) && (!topic || s.topic === topic) && (!anime || s.anime === anime) && (!hand || !!s.stock) && hit(s)).sort((a, b) => score(w, b) - score(w, a) || (b.hot ?? 0) - (a.hot ?? 0))
  const list = q || topic || anime || wish ? found : mix(found, w)
  const act = (f: Promise<void>, ok = "") => { setMsg(""); f.then(() => ok && toast(ok)).catch((x) => setMsg((x as Error).message)) }
  const shared = rt.query.get("s")
  // A shared link opens that sticker once the list has it.
  useEffect(() => { const s = all.find((x) => x.id === shared); if (s) open(s) }, [shared, all.length])
  const open = (s: Sticker) => { setMsg(""); setPick(s); setZ(SIZES.find((x) => x.label === IN_HAND[s.id]) ?? SIZES[0]); logSticker(s.id, "view") }
  const active = (wish ? 1 : 0) + (hand ? 1 : 0), clear = () => { setQ(""); setAnime(""); setTopic(""); setWish(false); setHand(false) }
  const loved = lovedIds(), setView = (v: View) => { setViewRaw(v); write("shopView", v) }
  const tagOf = (s: Sticker) => badgeOf(s, loved) ?? (taste.done && score(w, s) >= 3 ? { text: "For you", tone: "you" as const } : null)
  // The guided tour points at the grid, so the grid always shows while the tour is running.
  const touring = read("tourAt", 0) > 0 && !read("toured", false), feedOn = view === "feed" && list.length > 0 && !touring
  // Every empty state says why it is empty and what to do next. No invented urgency, no fake stock.
  const empty = !list.length && (hand ? { t: "Currently sold out", d: "Nothing is on the shelf right now. Open a sold-out sticker and join its restock list to hear first.", a: "Show sold-out stickers too", f: () => setHand(false) }
    : wish ? { t: "Nothing saved yet", d: "Tap the heart on a sticker to keep it here.", a: "Show all stickers", f: () => setWish(false) }
    : { t: "No stickers match this filter", d: "Try another category, or clear your search.", a: "Clear filters", f: clear })
  return (<Page title="Shop" lead="Tap a sticker to buy it. Tap the heart to save it.">
    <div className="mb-3 flex gap-2 overflow-x-auto pb-1">{["", ...[...TOPICS].sort((a, b) => (hits[b] ?? 0) - (hits[a] ?? 0))].map((t) => <Btn key={t} className="shrink-0" variant={topic === t ? "primary" : "secondary"} aria-pressed={topic === t} onClick={() => { setTopic(t); setAnime(""); if (t) { const h = { ...hits, [t]: (hits[t] ?? 0) + 1 }; setHits(h); write("topicHits", h) } }}>{t || "Everything"}</Btn>)}</div>
    <input aria-label="Search" placeholder="Search stickers" value={q} onChange={(e) => setQ(e.target.value)} className={`${sel} w-full`} />
    <div className="mt-2 flex flex-wrap items-center gap-2">
      {topic === "Anime" && <select aria-label="Anime" value={anime} onChange={(e) => setAnime(e.target.value)} className={sel}><option value="">All anime</option>{animes.map((a) => <option key={a}>{a}</option>)}</select>}
      <Btn variant={active ? "primary" : "secondary"} aria-expanded={fopen} onClick={() => setFopen(!fopen)}>Filters{active ? ` (${active})` : ""}</Btn>
      <ViewToggle view={view} onView={setView} />
      <a href="#/cart" className="ml-auto inline-flex min-h-11 items-center font-semibold text-accent underline">Cart ({cartCount()})</a>
    </div>
    {fopen && <div className="mt-2 flex flex-wrap gap-2"><Btn variant={wish ? "primary" : "secondary"} aria-pressed={wish} onClick={() => setWish(!wish)}>Saved</Btn><Btn variant={hand ? "primary" : "secondary"} aria-pressed={hand} onClick={() => setHand(!hand)}>On the shelf now</Btn></div>}
    {taste.done && Object.keys(w).length > 0 && !anime && !q && <p className="mt-3 text-[13px] text-muted-foreground">Sorted for you. <a href="#/interests" className="underline">Change your interests</a></p>}
    {empty && <div role="status" className="mt-4 border border-dashed border-border p-5"><p className="t-card">{empty.t}</p><p className="mt-1 max-w-[52ch] text-muted-foreground">{empty.d}</p><Btn className="mt-3" variant="secondary" onClick={empty.f}>{empty.a}</Btn></div>}
    {feedOn && <StickerFeed list={list} tagOf={tagOf} onOpen={open} view={view} onView={setView} />}
    {view === "walls" && <Walls list={found} onOpen={open} />}
    {!feedOn && view !== "walls" && <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{list.map((s) => <li key={s.id} className="relative"><button data-tour="choose" className="scard w-full text-left" data-selected={pick?.id === s.id} onClick={() => open(s)}>
      <span className="scard-img"><img src={s.src} alt="" loading="lazy" /></span>
      <span className="mt-2 block font-semibold leading-tight">{s.name}</span><span className="block text-[13px] text-muted-foreground">{soldOut(s) ? restockShort(s) : `From ${mk(SIZES[0].price)}`}</span></button>
      <Tag b={tagOf(s)} /><Heart s={s} className="absolute right-2 top-2" /></li>)}</ul>}
    {pick && <div className="modal fixed inset-0 z-50 flex items-end justify-center bg-black/50 md:items-center" onClick={() => setPick(null)}>
      <div ref={dlg} role="dialog" aria-modal="true" aria-label={pick.name} className="max-h-[90dvh] w-full max-w-[460px] overflow-y-auto overscroll-contain rounded-t-3xl bg-background p-5 md:rounded-3xl pb-[calc(2rem+env(safe-area-inset-bottom))]" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between"><div><b className="t-section">{pick.name}</b><p className="text-[13px] text-muted-foreground">{collectionOf(pick)} · {soldOut(pick) ? "Sold out" : stockLabel(pick)}</p></div><button data-tour="close" aria-label="Close" className="size-11 text-[24px]" onClick={() => setPick(null)}>×</button></div>
        {(pick.likes ?? 0) >= 3 && <p className="text-[13px] font-semibold">♥ {pick.likes} people like this</p>}<div className="my-2 flex items-center gap-4"><Heart key={pick.id} s={pick} /><button className="h-11 underline" onClick={() => share(pick)}>Share</button><button className="h-11 underline text-muted-foreground" onClick={() => { saveTaste({ ...taste, less: [...taste.less, pick.id] }); learn(pick, "less"); toast("We'll show fewer like this", "info"); setPick(null) }}>See less</button></div>
        {soldOut(pick) ? (reacted(pick.id, "notify") ? <p className="font-semibold">{restockText(pick)} We will message you when it is back.</p> : <div className="space-y-2"><p>{restockText(pick)}</p><label className="block">WhatsApp number<input inputMode="tel" value={num} onChange={(e) => setNum(e.target.value.replace(/[^\d+]/g, ""))} className={`${sel} mt-1 block w-full`} /></label><Btn className="w-full" onClick={() => act(react(pick.id, "notify", true, num), "You're on the restock list")}>Tell me when it's back</Btn></div>) : <>
        <Hint id="size">Pick a size. The picture shows it next to a bank card.</Hint>
        <SizeRef z={z} />
        <div data-tour="sizes" className="mt-3 grid grid-cols-3 gap-2">{SIZES.map((x) => <Btn key={x.label} variant={x === z ? "primary" : "secondary"} aria-pressed={x === z} className="!px-2" onClick={() => setZ(x)}>{x.label}</Btn>)}</div>
        <Btn variant="flame" className="mt-4 w-full" onClick={() => { addSingle(pick.id, z.label); logSticker(pick.id, "add"); learn(pick, "cart"); toast(`${pick.name} added to cart`); setPick(null) }}>Add to cart, {mk(z.price)}</Btn></>}
        {msg && <p role="alert" className="mt-2 text-destructive">{msg}</p>}</div></div>}
  </Page>)
}
