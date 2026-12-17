import { useEffect, useState } from "react"
import { Btn } from "../app/ui"
import { read, write } from "../lib/store"

// [what to point at, title, explanation]. Three short steps so it is easy to finish (Miller, Hick).
const STEPS = [
  ['a[href="#/shop"]', "Shop", "Pick single stickers and choose the size."],
  ['a[href="#/packs"]', "Packs", "A surprise set of 5 or 10 stickers, worth at least what you pay."],
  ['button[aria-expanded]:not([aria-label])', "More", "Winners is here: the top two buyers each month win a free prize."],
]
const find = (q: string) => [...document.querySelectorAll<HTMLElement>(`header ${q}, nav ${q}`)].find((e) => e.getBoundingClientRect().width > 0)

export function Tour() {
  const [i, set] = useState(() => (read("toured", false) ? -1 : 0)), [box, setBox] = useState<DOMRect | null>(null)
  const done = () => { write("toured", true); set(-1) }
  useEffect(() => { const again = () => set(0); addEventListener("ps-tour", again); return () => removeEventListener("ps-tour", again) }, [])
  useEffect(() => {
    if (i < 0) return
    const place = () => setBox(find(STEPS[i][0])?.getBoundingClientRect() ?? null)
    const key = (e: KeyboardEvent) => e.key === "Escape" && done()
    place(); addEventListener("resize", place); addEventListener("keydown", key)
    return () => { removeEventListener("resize", place); removeEventListener("keydown", key) }
  }, [i])
  if (i < 0) return null
  const [, title, text] = STEPS[i], W = innerWidth, H = innerHeight
  // The arrow leaves the card, makes one loop, and lands beside the target.
  const x = box ? box.x + box.width / 2 : W / 2, low = !!box && box.y > H / 2
  const from = H / 2 + (low ? 100 : -100), to = box ? (low ? box.top - 10 : box.bottom + 10) : from
  const mid = (from + to) / 2, tip = low ? -10 : 10
  return (<div className="modal fixed inset-0 z-[70] grid place-items-center bg-black/60 p-6">
    {box && <><div aria-hidden="true" className="tour-ring pointer-events-none fixed border-2 border-dashed border-white" style={{ left: box.x - 4, top: box.y - 4, width: box.width + 8, height: box.height + 8 }} />
      <svg aria-hidden="true" className="tour-arrow pointer-events-none fixed inset-0 size-full" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round">
        <path strokeDasharray="7 7" d={`M ${W / 2} ${from} C ${W / 2 + 90} ${mid}, ${W / 2 - 90} ${mid}, ${W / 2} ${mid - tip} C ${W / 2 + 60} ${mid}, ${x} ${mid}, ${x} ${to}`} />
        <path d={`M ${x - 7} ${to - tip} L ${x} ${to} L ${x + 7} ${to - tip}`} /></svg></>}
    <div key={i} role="dialog" aria-modal="true" aria-label={title} className="tour-card relative w-full max-w-[320px] rounded-modal bg-background p-5 shadow-2xl">
      <p className="t-section">{title}</p><p className="mt-2">{text}</p>
      <p className="t-caption mt-3 text-muted-foreground">{i + 1} of {STEPS.length}</p>
      <div className="mt-3 flex justify-between"><Btn variant="secondary" onClick={done}>Skip</Btn>
        <Btn autoFocus onClick={() => (i + 1 < STEPS.length ? set(i + 1) : done())}>{i + 1 < STEPS.length ? "Next" : "Got it"}</Btn></div>
    </div></div>)
}
