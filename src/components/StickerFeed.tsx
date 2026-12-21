import { useEffect, useRef, useState } from "react"
import { Btn } from "../app/ui"
import { mk, SIZES } from "../data/sizes"
import type { Sticker } from "../data/stickers"
import { rank } from "../lib/feed"
import { collectionOf, genderLabel, restockShort, soldOut, type Badge } from "../lib/catalog"
import { Heart } from "./Heart"
import { ViewToggle, type View } from "./ViewToggle"

// The scroll view: one sticker per screen, snapping into place like a feed. It sits between the header and the bottom bar,
// so each wall is as tall as the phone allows. Same list, same filters, same pop-up as the grid: it is only another way to look.
export function StickerFeed({ list, tagOf, onOpen, view, onView }: { list: Sticker[]; tagOf: (s: Sticker) => Badge | null; onOpen: (s: Sticker) => void; view: View; onView: (v: View) => void }) {
  const box = useRef<HTMLDivElement>(null), [i, setI] = useState(0)
  // Pull down on the first sticker for a fresh order, as in short video apps.
  const [seed, setSeed] = useState(0), [pull, setPull] = useState(0), start = useRef<number | null>(null)
  const shown = seed ? rank(list, { seed }) : list // a fresh order that still follows their taste
  const end = () => { if (pull > 70) { setSeed((n) => n + 1); box.current?.scrollTo(0, 0); setI(0) } start.current = null; setPull(0) }
  useEffect(() => { box.current?.focus({ preventScroll: true }) }, []) // arrow keys and space work straight away
  const onScroll = () => { const el = box.current; if (el) setI(Math.round(el.scrollTop / Math.max(1, el.clientHeight))) }
  return (<section className="feed" aria-label="Sticker feed">
    <div className="feed-bar"><ViewToggle view={view} onView={onView} /><span className="mono text-[13px] text-muted-foreground" aria-live="polite">{Math.min(i + 1, list.length)} of {list.length}</span></div>
    {pull > 20 && <span className="feed-pull" role="status">{pull > 70 ? "Let go to refresh" : "Pull to refresh"}</span>}
    <div ref={box} tabIndex={0} aria-label="Stickers, one per screen. Scroll for the next one." className="feed-scroll" onScroll={onScroll}
      onTouchStart={(e) => { start.current = box.current!.scrollTop <= 0 ? e.touches[0].clientY : null }}
      onTouchMove={(e) => { if (start.current !== null) setPull(Math.max(0, e.touches[0].clientY - start.current)) }} onTouchEnd={end} onTouchCancel={end}>
      {shown.map((s, k) => { const out = soldOut(s), b = tagOf(s), likes = s.likes ?? 0
        return (<article key={s.id} className="feed-wall" aria-label={s.name}>
          {Math.abs(k - i) < 2 && <img className="feed-back" src={s.src} alt="" />}
          <button className="feed-pic" aria-label={`Open ${s.name}`} onClick={() => onOpen(s)}><img src={s.src} alt="" loading={k < 2 ? "eager" : "lazy"} />
            {k === 0 && i === 0 && list.length > 1 && <span className="feed-nudge" aria-hidden="true">Swipe up for more</span>}</button>
          <div className="feed-info">
            <div className="flex items-end justify-between gap-3"><div className="min-w-0"><p className="truncate text-[20px] font-bold leading-tight">{s.name}</p>
              <p className="text-[13px] opacity-80">{collectionOf(s)}{genderLabel(s) ? ` · ${genderLabel(s)}` : ""}{likes >= 3 ? ` · ♥ ${likes}` : ""}{b ? ` · ${b.text}` : ""}</p>
              <p className="text-[14px]">{out ? restockShort(s) : `From ${mk(SIZES[0].price)}`}</p></div><Heart s={s} /></div>
            <Btn variant="flame" className="mt-3 w-full" onClick={() => onOpen(s)}>{out ? "Tell me when back" : "Choose size"}</Btn></div>
        </article>) })}
    </div></section>)
}
