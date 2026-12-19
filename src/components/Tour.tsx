import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { useRoute } from "../app/router"
import { Btn } from "../app/ui"
import { read, write } from "../lib/store"
import { PAGE_TIPS } from "./PageTip"

// A short look around Home, then the guide steps aside. Each page explains itself the first time it is opened (PageTip),
// so nobody has to remember a long tour and nobody can fall off it. The detail sits behind "Why this matters".
type Step = { on: string; at?: string; press?: boolean; optional?: boolean; title: string; text: string; why?: string }
const nav = (p: string) => `header a[href="#${p}"], nav a[href="#${p}"]`
const STEPS: Step[] = [
  { on: "/", title: "Welcome to Prince's", text: "Stickers for whatever you are into. A 20 second look around." },
  { on: "/", at: nav("/shop"), title: "Shop", text: "Every sticker we sell. Tap one, pick a size, add it to your cart." },
  { on: "/", at: nav("/packs"), title: "Packs", text: "Not sure what to get? Open a surprise pack of 5 or 10 stickers." },
  { on: "/", at: nav("/cart"), title: "Cart", text: "Your stickers wait here. You pay after you order, not before." },
  { on: "/", at: '[data-tour="more"]', title: "More", text: "Winners, sizes, the FAQ and this tour live in here." },
  { on: "/", title: "You're set", text: "Each page gives you a quick tip the first time you open it.", why: "Want the tips again? Press More, then Take the tour." },
]
export const guideLabel = () => (read("tourAt", 0) > 0 && !read("toured", false) ? "Resume guide" : "Take the tour")
const find = (q?: string) => (q ? [...document.querySelectorAll<HTMLElement>(q)].find((e) => e.getBoundingClientRect().width > 0) ?? null : null)
type Box = { x: number; y: number; w: number; h: number }
const PAD = 6, GAP = 84
const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), Math.max(a, b))

export function Tour({ ready }: { ready: boolean }) {
  const r = useRoute(), [i, setI] = useState(-1), [paused, setPaused] = useState(false), [box, setBox] = useState<Box | null>(null), [lost, setLost] = useState(false)
  const card = useRef<HTMLDivElement>(null), [ch, setCh] = useState(190), lastStep = useRef(0), pressing = useRef(false)
  const s: Step | undefined = STEPS[i], live = !!s && !paused
  const set = (n: number | ((x: number) => number)) => setI(n)
  const done = () => { write("toured", true); write("tourAt", 0); setPaused(false); setI(-1) }
  const next = () => (i + 1 < STEPS.length ? set(i + 1) : done())
  // Progress is saved, so leaving the guide never loses it.
  useEffect(() => { if (i >= 0) write("tourAt", i); lastStep.current = Date.now() }, [i])
  useEffect(() => {
    if (!ready || read("toured", false)) return
    const at = read("tourAt", 0)
    // Came back mid-guide: offer to resume, do not take the screen over.
    if (i >= 0) return
    // The guide used to be longer. Someone who got past the new end has seen enough.
    if (at >= STEPS.length) { write("toured", true); write("tourAt", 0); return }
    if (at > 0 && at < STEPS.length) { setPaused(true); setI(at) } else setI(0)
  }, [ready])
  useEffect(() => {
    const again = () => {
      const at = read("tourAt", 0)
      if (at > 0 && !read("toured", false)) { setI(at); setPaused(false); location.hash = STEPS[at].on }
      else { write("toured", false); write("tourAt", 0); Object.keys(PAGE_TIPS).forEach((k) => write("tip." + k, false)); location.hash = "/"; setPaused(false); setI(0) }
    }
    addEventListener("ps-tour", again); return () => removeEventListener("ps-tour", again)
  }, [])
  // The guide moves the page only for its own steps. If the person goes somewhere else, the guide waits and offers "Resume guide".
  useEffect(() => {
    if (!live || r.path === s!.on || pressing.current) return
    if (Date.now() - lastStep.current < 800) location.hash = s!.on; else setPaused(true)
  }, [i, r.path, paused])
  useLayoutEffect(() => { if (card.current) setCh(card.current.offsetHeight) })
  useEffect(() => {
    if (!live) return
    setBox(null); setLost(false)
    let raf = 0, el: HTMLElement | null = null, scrolled = false
    const t0 = performance.now()
    const tick = () => {
      el = find(s.at)
      const age = performance.now() - t0
      if (el) {
        if (!scrolled && age > 120) { scrolled = true; const b = el.getBoundingClientRect(); if (b.top < 80 || b.bottom > innerHeight - 110) el.scrollIntoView({ block: "center" }) }
        const b = el.getBoundingClientRect(), n = { x: b.x - PAD, y: b.y - PAD, w: b.width + PAD * 2, h: b.height + PAD * 2 }
        setBox((o) => (o && o.x === n.x && o.y === n.y && o.w === n.w && o.h === n.h ? o : n))
        setLost(false)
      } else {
        setBox(null)
        if (s.at && age > 2500) {
          if (s.optional) { setI((n) => (n === i ? n + 1 : n)); return }
          setLost(true)
        }
      }
      raf = requestAnimationFrame(tick)
    }
    tick()
    let timer = 0
    const click = (e: MouseEvent) => {
      if (s.press && !timer && el?.contains(e.target as Node)) { pressing.current = true; timer = window.setTimeout(() => { setI(i + 1); setTimeout(() => (pressing.current = false), 1000) }) }
    }
    const key = (e: KeyboardEvent) => e.key === "Escape" && setPaused(true)
    document.addEventListener("click", click, true); addEventListener("keydown", key)
    return () => { cancelAnimationFrame(raf); document.removeEventListener("click", click, true); removeEventListener("keydown", key) }
  }, [i, paused])
  // Resume entry point: a small button above the bottom bar, never a full-screen block.
  if (s && paused) return (<div className="fixed right-3 z-[60] flex items-center gap-1 bg-primary text-primary-foreground shadow-xl bottom-[calc(4.5rem+env(safe-area-inset-bottom))] lg:bottom-6">
    <button className="h-11 px-4 font-semibold" onClick={() => { setPaused(false); lastStep.current = Date.now(); location.hash = s.on }}>Resume guide ({i + 1}/{STEPS.length})</button>
    <button aria-label="Dismiss guide" className="grid size-11 place-items-center border-l border-primary-foreground/30" onClick={done}>×</button></div>)
  if (!live) return null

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
      <p className="t-section">{s.title}</p><p className="mt-1">{s.text}</p>
      {s.why && <details className="mt-2" onToggle={() => card.current && setCh(card.current.offsetHeight)}><summary className="hit cursor-pointer font-semibold text-accent underline">Why this matters</summary><p className="mt-1 text-muted-foreground">{s.why}</p></details>}
      <div className="mt-3 h-1 bg-muted"><div className="h-1 bg-[var(--flame)]" style={{ width: `${((i + 1) / STEPS.length) * 100}%` }} /></div>
      <div className="mt-3 flex items-center justify-between gap-2">
        {i + 1 < STEPS.length ? <Btn variant="secondary" onClick={done}>Skip</Btn> : <span />}
        {s.press && !lost ? <span className="t-caption text-muted-foreground">Tap the glowing button</span> :
          <Btn onClick={() => (s.press ? set(i + 1) : next())}>{i === 0 ? "Start the tour" : i + 1 === STEPS.length ? "Finish" : "Next"}</Btn>}
      </div>
    </div></div>)
}
