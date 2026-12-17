import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { useRoute } from "../app/router"
import { Btn } from "../app/ui"
import { read, write } from "../lib/store"

// Page by page, easiest first. A "press" step waits until the person presses the thing;
// the step after it explains what that did.
type Step = { on: string; at?: string; press?: boolean; optional?: boolean; title: string; text: string }
const nav = (p: string) => `header a[href="#${p}"], nav a[href="#${p}"]`
const STEPS: Step[] = [
  { on: "/", title: "Welcome to Prince's", text: "I'll show you around, one small thing at a time. When I point at something, press it." },
  { on: "/", at: nav("/shop"), press: true, title: "Press Shop", text: "This is where the stickers are. Press it and we'll go there." },
  { on: "/shop", at: 'input[aria-label="Search"]', title: "You're in the Shop", text: "Every sticker we sell is on this page. If you know what you want, type its name here. If not, just scroll." },
  { on: "/shop", at: '[data-tour="choose"]', press: true, optional: true, title: "Press Choose size", text: "Say you like this one. Press the button to open it." },
  { on: "/shop", at: '[data-tour="sizes"]', optional: true, title: "These are the sizes", text: "Press a size and the price changes. Add to cart, underneath, saves the sticker for when you order." },
  { on: "/shop", at: '[data-tour="close"]', press: true, optional: true, title: "Now close it", text: "We're only looking for now. Press the X." },
  { on: "/shop", at: nav("/cart"), press: true, title: "Press Cart", text: "Let's see where a sticker goes after you add it." },
  { on: "/cart", at: "main h1", title: "This is your Cart", text: "Whatever you add waits here. You fill in your name, WhatsApp number and where to deliver, then send us the order. You pay after that." },
  { on: "/cart", at: nav("/packs"), press: true, title: "Press Packs", text: "You know how to buy one sticker. Now the fun way." },
  { on: "/packs", at: "main fieldset", title: "A pack is a surprise", text: "You get 5 or 10 stickers, worth at least what you pay. Choose how many here." },
  { on: "/packs", at: '[data-tour="spin"]', title: "Then you spin", text: "This button opens the pack and the cards flip over. You need to be logged in to spin. If you like what you got, add it to your cart." },
  { on: "/packs", at: '[data-tour="more"]', press: true, title: "Press More", text: "Last thing. The rest of the store lives in here." },
  { on: "/packs", at: '[data-tour="menu"] a[href="#/winners"]', press: true, title: "Press Winners", text: "There's something here you'll want to know about." },
  { on: "/winners", at: "main h1", title: "You can win", text: "Every month the two customers who paid the most get a free prize, and this is where they appear." },
  { on: "/winners", title: "That's it", text: "Shop, choose a size, add to cart, order. If you forget anything, press More and then Take the tour." },
]
const find = (q?: string) => (q ? [...document.querySelectorAll<HTMLElement>(q)].find((e) => e.getBoundingClientRect().width > 0) ?? null : null)
type Box = { x: number; y: number; w: number; h: number }
const PAD = 6, GAP = 84
const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), Math.max(a, b))

export function Tour({ ready }: { ready: boolean }) {
  const r = useRoute(), [i, set] = useState(-1), [box, setBox] = useState<Box | null>(null), [lost, setLost] = useState(false)
  const card = useRef<HTMLDivElement>(null), [ch, setCh] = useState(190)
  const s: Step | undefined = STEPS[i]
  const done = () => { write("toured", true); set(-1) }
  const next = () => (i + 1 < STEPS.length ? set(i + 1) : done())
  useEffect(() => { if (ready && !read("toured", false)) set((n) => (n < 0 ? 0 : n)) }, [ready])
  useEffect(() => { const again = () => { location.hash = "/"; set(0) }; addEventListener("ps-tour", again); return () => removeEventListener("ps-tour", again) }, [])
  useEffect(() => { if (s && r.path !== s.on) location.hash = s.on }, [i, r.path])
  useLayoutEffect(() => { if (card.current) setCh(card.current.offsetHeight) })
  useEffect(() => {
    if (!s) return
    setBox(null); setLost(false)
    let raf = 0, el: HTMLElement | null = null, scrolled = false
    const t0 = performance.now()
    const tick = () => {
      el = find(s.at)
      const age = performance.now() - t0
      if (el) {
        if (!scrolled && age > 120) { scrolled = true; const b = el.getBoundingClientRect(); if (b.top < 80 || b.bottom > innerHeight - 70) el.scrollIntoView({ block: "center" }) }
        const b = el.getBoundingClientRect(), n = { x: b.x - PAD, y: b.y - PAD, w: b.width + PAD * 2, h: b.height + PAD * 2 }
        setBox((o) => (o && o.x === n.x && o.y === n.y && o.w === n.w && o.h === n.h ? o : n))
        setLost(false)
      } else {
        setBox(null)
        if (s.at && age > 2500) {
          if (s.optional) { set((n) => (n === i ? n + 1 : n)); return }
          setLost(true)
        }
      }
      raf = requestAnimationFrame(tick)
    }
    tick()
    let timer = 0
    const click = (e: MouseEvent) => {
      if (s.press && !timer && el?.contains(e.target as Node)) timer = window.setTimeout(() => set(i + 1))
    }
    const key = (e: KeyboardEvent) => e.key === "Escape" && done()
    document.addEventListener("click", click, true); addEventListener("keydown", key)
    return () => { cancelAnimationFrame(raf); document.removeEventListener("click", click, true); removeEventListener("keydown", key) }
  }, [i])
  if (!s) return null

  const W = document.documentElement.clientWidth, H = innerHeight, cw = Math.min(320, W - 24)
  let left = (W - cw) / 2, top = (H - ch) / 2, path = ""
  if (box) {
    const tx = box.x + box.w / 2, below = H - (box.y + box.h) >= box.y
    left = clamp(tx - cw / 2, 12, W - cw - 12)
    top = clamp(below ? box.y + box.h + GAP : box.y - GAP - ch, 12, H - ch - 12)
    // From the card's near edge to the target's near edge. The arrowhead is a marker, so it follows the line.
    const sx = clamp(tx + (tx > W / 2 ? -70 : 70), left + 28, left + cw - 28)
    const sy = below ? top - 4 : top + ch + 4, ey = below ? box.y + box.h + 8 : box.y - 8
    if (below ? sy - ey > 18 : ey - sy > 18) path = `M ${sx} ${sy} C ${sx} ${(sy + ey) / 2}, ${tx} ${(sy + ey) / 2}, ${tx} ${ey}`
  }
  // Four panels dim and block everything except the hole, so only the target can be pressed.
  const dim = "pointer-events-auto fixed bg-black/55"
  const b = box && { l: clamp(box.x, 0, W), t: clamp(box.y, 0, H), r: clamp(box.x + box.w, 0, W), b: clamp(box.y + box.h, 0, H) }
  return (<div className="pointer-events-none fixed inset-0 z-[70]">
    {b ? <>
      <div className={dim} style={{ left: 0, right: 0, top: 0, height: b.t }} />
      <div className={dim} style={{ left: 0, right: 0, top: b.b, bottom: 0 }} />
      <div className={dim} style={{ left: 0, width: b.l, top: b.t, height: b.b - b.t }} />
      <div className={dim} style={{ left: b.r, right: 0, top: b.t, height: b.b - b.t }} />
      <div aria-hidden="true" className={`fixed border-2 border-dashed border-white ${s.press ? "tour-ring" : "pointer-events-auto"}`} style={{ left: box!.x, top: box!.y, width: box!.w, height: box!.h }} />
    </> : <div className={dim} style={{ inset: 0 }} />}
    {path && <svg aria-hidden="true" className="tour-arrow fixed inset-0 size-full" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <defs><marker id="tour-head" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="16" markerHeight="16" markerUnits="userSpaceOnUse" orient="auto"><path d="M 2 1 L 10 6 L 2 11" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></marker></defs>
      <path strokeDasharray="7 7" markerEnd="url(#tour-head)" d={path} /></svg>}
    <div ref={card} role="dialog" aria-live="polite" aria-label={s.title} className="tour-card pointer-events-auto fixed rounded-modal bg-background p-4 shadow-2xl" style={{ left, top, width: cw }}>
      <p className="t-section">{s.title}</p><p className="mt-2">{s.text}</p>
      <div className="mt-3 h-1 bg-muted"><div className="h-1 bg-[var(--flame)]" style={{ width: `${((i + 1) / STEPS.length) * 100}%` }} /></div>
      <div className="mt-3 flex items-center justify-between">
        {i + 1 < STEPS.length ? <Btn variant="secondary" onClick={done}>Skip tour</Btn> : <span />}
        {s.press && !lost ? <span className="t-caption text-muted-foreground">Your turn</span> :
          <Btn onClick={() => (s.press ? set(i + 1) : next())}>{i === 0 ? "Start" : i + 1 === STEPS.length ? "Done" : "Next"}</Btn>}
      </div>
    </div></div>)
}
