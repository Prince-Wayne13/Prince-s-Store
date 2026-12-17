import { useEffect, useRef, useState } from "react"
import FlipCardJs from "../vendor/FlipCard"
import "../vendor/FlipCard.css"
import { Btn, Page } from "../app/ui"
import { PACK_PRICE, PACK_SIZE, type Sticker } from "../data/stickers"
import { sharePack, addToCart, MAX_SPINS, PITY_AT, pity, saveNumber, savedNumber, spin, spinsLeft, useTick } from "../lib/server"
const FlipCard: any = FlipCardJs
export default function Packs() {
  useTick()
  const [size, setSize] = useState<5 | 10>(5), [num, setNum] = useState(savedNumber()), [cards, setCards] = useState<Sticker[] | null>(null)
  const [flip, setFlip] = useState<boolean[]>([]), [done, setDone] = useState(false), [flash, setFlash] = useState(false), [added, setAdded] = useState(false), [pityHit, setPityHit] = useState(false)
  const timers = useRef<number[]>([]); const clear = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  useEffect(() => clear, [])
  const ok = num.replace(/\D/g, "").length >= 9, left = spinsLeft(size), busy = !!cards && !done
  const open = () => {
    if (!ok || left <= 0 || busy) return
    clear(); saveNumber(num); const r = spin(size); setCards(r.cards); setPityHit(r.pityHit); setFlip(r.cards.map(() => false)); setDone(false); setAdded(false)
    r.cards.forEach((_, i) => { const last = i === r.cards.length - 1; timers.current.push(window.setTimeout(() => {
      setFlip((f) => f.map((v, j) => (j === i ? true : v)))
      if (last) { setDone(true); if (r.cards.some((c) => c.tier === "legendary")) { setFlash(true); timers.current.push(window.setTimeout(() => setFlash(false), 1400)) } }
    }, 700 + i * 450 + (last ? 700 : 0))) })
  }
  const legend = cards?.some((c) => c.tier === "legendary")
  return (<Page title="Packs">
    {flash && <div className="legend-flash" aria-hidden="true" />}
    <div className="grid gap-8 md:grid-cols-[320px_1fr]">
      <div className="space-y-5">
        <fieldset><legend className="eyebrow">Pack size</legend><div className="mt-2 flex gap-2">{([5, 10] as const).map((n) => <Btn key={n} variant={size === n ? "primary" : "secondary"} onClick={() => { if (!busy) { setSize(n); setCards(null); setDone(false) } }} aria-pressed={size === n}>{n} for MK {PACK_PRICE[n].toLocaleString("en-US")}</Btn>)}</div></fieldset>
        <label className="block"><span className="eyebrow">Your WhatsApp number</span><input inputMode="tel" value={num} onChange={(e) => setNum(e.target.value)} placeholder="e.g. 0999 123 456" className="mt-1 block h-11 w-full border-0 border-b border-foreground/40 bg-transparent text-[16px] focus:border-foreground focus:outline-none" /></label>
        <div><span className="eyebrow">Spins left today</span><div className="mt-2 flex gap-2" aria-label={`${left} of ${MAX_SPINS} spins left`}>{Array.from({ length: MAX_SPINS }, (_, i) => <span key={i} className={`size-4 rounded-full border-2 border-[var(--blue)] ${i < left ? "bg-[var(--flame)]" : ""}`} />)}</div></div>
        <div><span className="eyebrow">Guaranteed Legendary</span><div className="mt-2 h-2 bg-muted"><div className="h-2 bg-[var(--flame)] transition-all" style={{ width: `${Math.min(100, (pity() / PITY_AT) * 100)}%` }} /></div><a href="#/faq" className="mt-1 inline-block text-[12px] underline">{pity()} of {PITY_AT}</a></div>
        <Btn variant="flame" className="w-full" disabled={!ok || left <= 0 || busy} onClick={open}>{!ok ? "Enter your number first" : left <= 0 ? "No spins left today" : cards ? "Spin again" : "Open pack"}</Btn>
      </div>
      <div>{!cards ? <div className="grid min-h-[280px] place-items-center border border-dashed border-border"><button className="pack" onClick={open} disabled={!ok || left <= 0} aria-label="Open pack">Open<br />me</button></div> : <>
        <ul className="flex flex-wrap justify-center gap-3 md:justify-start">{cards.map((c, i) => (<li key={c.id} className={`r-${c.tier}`}><FlipCard width={size === 10 ? 104 : 148} height={size === 10 ? 144 : 206} radius={4} background="transparent" flipped={flip[i]} onFlipChange={(v: boolean) => setFlip((f) => f.map((x, j) => (j === i ? v : x)))}
          front={<div className="cover" data-hint={c.tier === "common" ? "" : c.tier}>P</div>} back={<div className="pcard">{c.src ? <img src={c.src} alt={c.name} /> : <b className="p-2 text-center">Custom sticker</b>}<span className="badge">{c.tier}<br />{PACK_SIZE[c.tier]} cm</span></div>} /></li>))}</ul>
        {done && <div className="mt-6 border border-border bg-muted p-4"><p className="t-card">{legend ? "Legendary! That is a rare find." : "Pack opened."}{pityHit ? " This pack had your guaranteed Legendary." : ""}</p>
          <div className="mt-3 flex flex-wrap gap-2"><Btn disabled={added} onClick={() => { addToCart(cards); setAdded(true) }}>{added ? "Added to cart" : "Add to cart"}</Btn><Btn variant="secondary" onClick={() => { sharePack(cards); location.hash = "/board" }}>Share to board</Btn>{added && <a href="#/cart" className="inline-flex h-11 items-center px-3 font-semibold text-accent underline">Go to cart</a>}</div></div>}</>}</div>
    </div></Page>)
}
