import { useEffect, useRef, useState } from "react"
import { Btn } from "../app/ui"
import { mk, SIZES } from "../data/sizes"
import type { Sticker } from "../data/stickers"
import { remix } from "../lib/feed"
import { read, write } from "../lib/store"
import { Icon } from "../ui/icons"
import { Share } from "./Share"
import { toast } from "./Toast"
import { collectionOf, genderLabel, restockShort, soldOut, type Badge } from "../lib/catalog"
import { Heart } from "./Heart"
import { ViewToggle, type View } from "./ViewToggle"

// The scroll view: one sticker per screen, snapping into place like a feed. It sits between the header and the bottom bar,
// so each wall is as tall as the phone allows. Same list, same filters, same pop-up as the grid: it is only another way to look.
export function StickerFeed({ list, tagOf, onOpen, view, onView }: { list: Sticker[]; tagOf: (s: Sticker) => Badge | null; onOpen: (s: Sticker) => void; view: View; onView: (v: View) => void }) {
  const box = useRef<HTMLDivElement>(null), [i, setI] = useState(0)
  // The order is held still while they scroll, so liking something never moves what is on screen.
  const [order, setOrder] = useState(() => list.map((s) => s.id)), seen = useRef(new Set<string>()), [round, setRound] = useState(0)
  const byId = new Map(list.map((s) => [s.id, s])), held = new Set(order)
  const shown = [...order.flatMap((id) => byId.get(id) ?? []), ...list.filter((s) => !held.has(s.id))]
  const [pull, setPull] = useState(0), start = useRef<number | null>(null), tap = useRef(0)
  const refresh = () => {
    const count = read("refreshes", 0) + 1; write("refreshes", count)
    shown.slice(0, i + 1).forEach((s) => seen.current.add(s.id))
    if (seen.current.size >= list.length) seen.current.clear()
    setOrder(remix(list, count, seen.current).map((s) => s.id)); setRound((n) => n + 1); setI(0)
    toast(count % 3 === 0 ? "Something different" : "Fresh stickers", "info")
  }
  const end = () => { if (pull > 70) refresh(); start.current = null; setPull(0) }
  // One tap opens the sticker, two quick taps like it. The wait is how we tell them apart.
  const press = (s: Sticker, e: React.MouseEvent<HTMLButtonElement>) => {
    if (!e.detail) return onOpen(s) // keyboard
    if (!tap.current) { tap.current = window.setTimeout(() => { tap.current = 0; onOpen(s) }, 260); return }
    clearTimeout(tap.current); tap.current = 0
    e.currentTarget.closest("article")?.querySelector<HTMLButtonElement>('.heart[aria-pressed="false"]')?.click()
    const big = document.createElement("span"); big.className = "feed-love"; big.textContent = "♥"; e.currentTarget.append(big); setTimeout(() => big.remove(), 700)
  }
  useEffect(() => () => clearTimeout(tap.current), [])
  useEffect(() => { box.current?.focus({ preventScroll: true }) }, []) // arrow keys and space work straight away
  const onScroll = () => { const el = box.current; if (el) setI(Math.round(el.scrollTop / Math.max(1, el.clientHeight))) }
  return (<section className="feed" aria-label="Sticker feed">
    <div className="feed-bar"><ViewToggle view={view} onView={onView} /><span className="flex items-center gap-2"><span className="mono text-[13px]" aria-live="polite">{Math.min(i + 1, list.length)}/{list.length}</span><button className="feed-new" aria-label="Refresh" onClick={refresh}><Icon name="refresh" size={16} /></button></span></div>
    {pull > 20 && <span className="feed-pull" role="status">{pull > 70 ? "Let go to refresh" : "Pull to refresh"}</span>}
    <div key={round} ref={box} tabIndex={0} aria-label="Stickers, one per screen. Scroll for the next one." className="feed-scroll" onScroll={onScroll}
      onTouchStart={(e) => { start.current = box.current!.scrollTop <= 0 ? e.touches[0].clientY : null }}
      onTouchMove={(e) => { if (start.current !== null) setPull(Math.max(0, e.touches[0].clientY - start.current)) }} onTouchEnd={end} onTouchCancel={end}>
      {shown.map((s, k) => { const out = soldOut(s), b = tagOf(s), likes = s.likes ?? 0
        return (<article key={s.id} className="feed-wall" aria-label={s.name}>
          {Math.abs(k - i) < 2 && <img className="feed-back" src={s.src} alt="" />}
          <button className="feed-pic" aria-label={`Open ${s.name}`} onClick={(e) => press(s, e)}><img src={s.src} alt="" loading={k < 2 ? "eager" : "lazy"} />
            {k === 0 && i === 0 && list.length > 1 && <span className="feed-nudge" aria-hidden="true">Swipe up for more</span>}</button>
          <div className="feed-info">
            <div className="flex items-end justify-between gap-3"><div className="min-w-0"><p className="truncate text-[20px] font-bold leading-tight">{s.name}</p>
              <p className="text-[13px] opacity-80">{collectionOf(s)}{genderLabel(s) ? ` · ${genderLabel(s)}` : ""}{likes >= 3 ? ` · ♥ ${likes}` : ""}{b ? ` · ${b.text}` : ""}</p>
              <p className="text-[14px]">{out ? restockShort(s) : `From ${mk(SIZES[0].price)}`}</p></div><div className="flex shrink-0 items-center gap-2"><Share s={s} className="feed-share" /><Heart s={s} /></div></div>
            <Btn variant="flame" className="mt-3 w-full" onClick={() => onOpen(s)}>{out ? "Tell me when back" : "Choose size"}</Btn></div>
        </article>) })}
    </div></section>)
}
