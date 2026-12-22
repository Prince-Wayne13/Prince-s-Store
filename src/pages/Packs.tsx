import { say } from "../lib/errors"
import { useEffect, useRef, useState } from "react"
import FlipCardJs from "../vendor/FlipCard"
import "../vendor/FlipCard.css"
import { Btn, Page } from "../app/ui"
import { LIST_PRICE, PACK_PRICE, PACK_SIZE, TIERS, type Sticker } from "../data/stickers"
import { bonusSpins, favouritesReady, listValue, MAX_SPINS, pausedUntil, pity, PITY_AT, restUntil, sharePack, spinsLeft, useTick, type PackMode } from "../lib/server"
import { heldDraw, keepPack, spinPack, type Draw } from "../lib/play"
import { currentUser } from "../lib/auth"
import { live } from "../lib/supabase"
import { dateOf } from "../lib/store"
import { favTop3, getTaste } from "../lib/taste"
import { mk } from "../data/sizes"
import { PackReceipt } from "../components/PackReceipt"
const FlipCard: any = FlipCardJs
export default function Packs() {
  useTick()
  const [size, setSize] = useState<5 | 10>(5), [mode, setMode] = useState<PackMode>("random"), [cards, setCards] = useState<Sticker[] | null>(null), [draw, setDraw] = useState<Draw | null>(null), [err, setErr] = useState(""), [wait, setWait] = useState(false)
  const [flip, setFlip] = useState<boolean[]>([]), [done, setDone] = useState(false), [flash, setFlash] = useState(false), [added, setAdded] = useState(false), [pityHit, setPityHit] = useState(false)
  const timers = useRef<number[]>([]); const clear = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  useEffect(() => clear, [])
  const me = currentUser(), ok = live && !!me, left = spinsLeft(size), busy = (!!cards && !done) || wait, paused = pausedUntil(), rest = restUntil(size), fav = favouritesReady(), top3 = favTop3(getTaste())
  // The server draws the pack and saves it before the cards flip. These timers only play the flip.
  const show = (r: Draw, instant = false) => {
    clear(); setDraw(r); setCards(r.cards); setPityHit(r.pityHit); setAdded(false)
    if (instant) { setFlip(r.cards.map(() => true)); setDone(true); return }
    setFlip(r.cards.map(() => false)); setDone(false)
    r.cards.forEach((_, i) => { const last = i === r.cards.length - 1; timers.current.push(window.setTimeout(() => {
      setFlip((f) => f.map((v, j) => (j === i ? true : v)))
      if (last) { setDone(true); if (r.cards.some((c) => c.tier === "legendary")) { setFlash(true); timers.current.push(window.setTimeout(() => setFlash(false), 1400)) } }
    }, 700 + i * 450 + (last ? 700 : 0))) })
  }
  const open = async () => {
    if (!ok || left <= 0 || busy || paused) return
    setWait(true); setErr("")
    try { show(await spinPack(size, fav ? mode : "random")) } catch (x) { setErr(say(x)) }
    setWait(false)
  }
  // A spin that was cut off (page closed, phone died) comes back for 24 hours.
  useEffect(() => { if (ok) heldDraw().then((r) => { if (r) { setSize(r.size as 5 | 10); show(r, true) } }) }, [ok])
  const legend = cards?.some((c) => c.tier === "legendary"), worth = cards ? listValue(cards) : 0
  const why = !ok ? "Log in to spin" : paused ? `Paused until ${dateOf(paused)}` : left <= 0 ? (rest > 0 ? `Next spins ${dateOf(rest)}` : "No spins left") : cards ? "Spin again" : "Open pack"
  return (<Page title="Packs" lead={`A pack is a surprise set of 5 or 10 stickers, worth at least what you pay. ${MAX_SPINS} spins a day.`} steps={["Choose a size, a type and enter your number.", "Spin and watch the cards flip. Spin once more if you like.", "Add the pack to your cart and order on WhatsApp."]}>
    {flash && <div className="legend-flash" aria-hidden="true" />}
    <div className="grid gap-6 md:grid-cols-[320px_1fr]">
      <div className="space-y-4">
        <fieldset><legend className="eyebrow">Pack size</legend><div className="mt-2 flex gap-2">{([5, 10] as const).map((n) => <Btn key={n} variant={size === n ? "primary" : "secondary"} onClick={() => { if (!busy) { setSize(n); setCards(null); setDone(false) } }} aria-pressed={size === n}>{n} for {mk(PACK_PRICE[n])}</Btn>)}</div><p className="mt-2 text-[13px] text-muted-foreground">That is {mk(PACK_PRICE[size] / size)} for each sticker, and every pack is worth at least {mk(PACK_PRICE[size])}.</p></fieldset>
        <fieldset><legend className="eyebrow">Pack type</legend><div className="mt-2 flex flex-wrap gap-2">
          <Btn variant={mode === "random" || !fav ? "primary" : "secondary"} aria-pressed={mode === "random" || !fav} onClick={() => !busy && setMode("random")}>Pure random</Btn>
          <Btn variant={mode === "favourites" && fav ? "primary" : "secondary"} aria-pressed={mode === "favourites" && fav} disabled={!fav} onClick={() => !busy && setMode("favourites")}>My favourites</Btn></div>
          <p className="mt-2 text-[12px] text-muted-foreground">{fav ? (mode === "favourites" ? `Weighted to your top ${top3.length}: ${top3.map((a, i) => `${a} ${["50", "30", "20"][i]}%`).join(", ")}.` : "Any topic. Your interests are ignored.") : <>Pick what you like in <a href="#/interests" className="underline">My interests</a> to unlock this.</>}</p></fieldset>
        {!ok && <p className="border border-border p-3">{live ? <>Spins are saved to your account. <a href="#/login" className="font-semibold underline">Log in</a> or <a href="#/signup" className="font-semibold underline">create an account</a> to spin.</> : "Spins are not ready yet. Please check back soon."}</p>}
        <div><span className="eyebrow">Spins left</span><div className="mt-2 flex items-center gap-2" aria-label={`${left} spins left`}>{Array.from({ length: Math.max(MAX_SPINS, left) }, (_, i) => <span key={i} className={`size-4 rounded-full border-2 border-foreground ${i < left ? "bg-[var(--flame)]" : ""}`} />)}
          {bonusSpins() > 0 && <span className="text-[12px] font-semibold">{bonusSpins()} bonus</span>}</div>
          {((rest > 0 && left === 0) || paused) && <p className="mt-1 text-[12px] text-muted-foreground">{rest > 0 && left === 0 ? `Next spins on ${dateOf(rest)}.` : ""}{paused ? ` Spinning is paused until ${dateOf(paused)}: three spin days without an order.` : ""}</p>}</div>
        <div><span className="eyebrow">Guaranteed Legendary</span><div className="mt-2 h-2 bg-muted"><div className="h-2 bg-[var(--flame)] transition-all" style={{ width: `${Math.min(100, (pity() / PITY_AT) * 100)}%` }} /></div><a href="#/faq" className="mt-1 inline-block text-[12px] underline">{pity()} of {PITY_AT} packs</a></div>
        <Btn variant="flame" data-tour="spin" className="w-full" disabled={!ok || left <= 0 || busy || !!paused} onClick={open}>{wait ? "Drawing..." : why}</Btn>
        {err && <p role="alert" className="text-destructive">{err}</p>}
      </div>
      <div className="min-w-0">{!cards ? <div className="grid min-h-[280px] place-items-center border border-dashed border-border"><button className="pack" onClick={open} disabled={!ok || left <= 0 || !!paused} aria-label="Open pack">Open<br />me</button></div> : <>
        <ul className="flex flex-wrap justify-center gap-3 md:justify-start">{cards.map((c, i) => (<li key={c.id} className={`r-${c.tier}`}><FlipCard width={size === 10 ? 104 : 148} height={size === 10 ? 144 : 206} radius={4} background="transparent" flipped={flip[i]} onFlipChange={(v: boolean) => setFlip((f) => f.map((x, j) => (j === i ? v : x)))}
          front={<div className="cover" data-hint={c.tier === "common" ? "" : c.tier}>P</div>} back={<div className="pcard">{c.src ? <img src={c.src} alt={c.name} /> : <b className="p-2 text-center">Custom sticker</b>}<span className="badge">{c.tier}<br />{PACK_SIZE[c.tier]} cm</span></div>} /></li>))}</ul>
        {done && <div className="mt-6 border border-border bg-muted p-4"><p className="t-card">{legend ? "Legendary! That is a rare find." : "Pack opened."}{pityHit ? " This pack had your guaranteed Legendary." : ""}</p>
          <PackReceipt cards={cards} price={PACK_PRICE[size]} />
          <div className="mt-3 flex flex-wrap gap-2"><Btn disabled={added || !draw} onClick={async () => { try { await keepPack(draw!); setAdded(true) } catch (x) { setErr(say(x)) } }}>{added ? "Added to cart" : "Add to cart"}</Btn><Btn variant="secondary" onClick={() => { sharePack(cards); location.hash = "/board" }}>Share to board</Btn>{added && <a href="#/cart" className="inline-flex h-11 items-center px-3 font-semibold text-accent underline">Go to cart</a>}</div>
          {legend && <p className="mt-3 text-[13px]">Your Legendary is a custom sticker (up to 4 x 6 cm). After you order, send your picture on the order page.</p>}</div>}</>}
        <section aria-label="Chances" className="mt-10"><h2 className="t-section">Your chances</h2>
          <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[420px] text-left"><thead className="border-b border-border text-muted-foreground"><tr><th className="py-2 pr-4 font-semibold">Tier</th><th className="pr-4 font-semibold">Size</th><th className="pr-4 font-semibold">List price</th><th className="font-semibold">Chance per card</th></tr></thead>
            <tbody>{TIERS.map((t) => <tr key={t.tier} className="border-b border-border/60"><td className="py-2 pr-4 font-semibold">{t.label}</td><td className="pr-4">{PACK_SIZE[t.tier]} cm</td><td className="pr-4">{mk(LIST_PRICE[t.tier])}</td><td>{Math.round(t.chance * 100)}%</td></tr>)}</tbody></table></div>
          <p className="mt-3 max-w-[62ch] text-muted-foreground">Every pack is worth at least what you pay at list price. At most 2 Rare, 2 Epic and 1 Legendary per pack. After {PITY_AT} packs without a Legendary, the next one has it. A second spin replaces your first result.</p></section>
      </div>
    </div></Page>)
}
