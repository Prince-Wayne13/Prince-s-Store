import { useRef, useState, type PointerEvent } from "react"
import type { Sticker } from "../data/stickers"
export type Act = "like" | "less" | "wish"
// Pinterest-style card: drag right to like, left for see less, up for wishlist. Buttons do the same for keyboard and tap.
export function SwipeCard({ s, onAct }: { s: Sticker; onAct: (a: Act) => void }) {
  const [d, setD] = useState({ x: 0, y: 0 }), from = useRef<{ x: number; y: number } | null>(null)
  const down = (e: PointerEvent) => { from.current = { x: e.clientX, y: e.clientY }; (e.currentTarget as Element).setPointerCapture?.(e.pointerId) }
  const move = (e: PointerEvent) => { if (from.current) setD({ x: e.clientX - from.current.x, y: e.clientY - from.current.y }) }
  const up = () => { const { x, y } = d; from.current = null; setD({ x: 0, y: 0 }); if (x > 90) onAct("like"); else if (x < -90) onAct("less"); else if (y < -90) onAct("wish") }
  const hint: Act | null = d.x > 40 ? "like" : d.x < -40 ? "less" : d.y < -40 ? "wish" : null
  return (<div role="img" aria-label={`${s.name}. Drag right to like, left to see less, up to wishlist.`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
    style={{ transform: `translate(${d.x}px, ${d.y}px) rotate(${d.x / 24}deg)`, transition: from.current ? "none" : "transform 200ms cubic-bezier(.2,0,0,1)", touchAction: "none" }}
    className={`r-${s.tier} pcard relative mx-auto aspect-[3/4] h-[38dvh] max-h-[400px] cursor-grab select-none active:cursor-grabbing`}>
    <img src={s.src} alt="" draggable={false} />
    {hint && <span className="absolute left-3 top-3 bg-[var(--flame)] px-3 py-1 text-[14px] font-semibold text-[var(--deep)]">{hint === "like" ? "Like" : hint === "less" ? "See less" : "Wishlist"}</span>}
  </div>)
}
