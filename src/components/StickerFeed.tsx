import { useEffect, useRef, useState } from "react"
import { Btn } from "../app/ui"
import { mk, SIZES } from "../data/sizes"
import type { Sticker } from "../data/stickers"
import { collectionOf, restockShort, soldOut, type Badge } from "../lib/catalog"
import { Heart } from "./Heart"
import { tagColors } from "./Tag"
import { ViewToggle, type View } from "./ViewToggle"

// The scroll view: one sticker per screen, snapping into place like a feed. It sits between the header and the bottom bar,
// so each wall is as tall as the phone allows. Same list, same filters, same pop-up as the grid: it is only another way to look.
export function StickerFeed({ list, tagOf, onOpen, view, onView }: { list: Sticker[]; tagOf: (s: Sticker) => Badge | null; onOpen: (s: Sticker) => void; view: View; onView: (v: View) => void }) {
  const box = useRef<HTMLDivElement>(null), [i, setI] = useState(0)
  useEffect(() => { box.current?.focus({ preventScroll: true }) }, []) // arrow keys and space work straight away
  const onScroll = () => { const el = box.current; if (el) setI(Math.round(el.scrollTop / Math.max(1, el.clientHeight))) }
  return (<section className="feed" aria-label="Sticker feed">
    <div className="feed-bar"><ViewToggle view={view} onView={onView} /><span className="mono text-[13px] text-muted-foreground" aria-live="polite">{Math.min(i + 1, list.length)} of {list.length}</span></div>
    <div ref={box} tabIndex={0} aria-label="Stickers, one per screen. Scroll for the next one." className="feed-scroll" onScroll={onScroll}>
      {list.map((s, k) => { const out = soldOut(s), b = tagOf(s), likes = s.likes ?? 0
        return (<article key={s.id} className="feed-wall" aria-label={s.name}>
          <button className="feed-pic" aria-label={`Open ${s.name}`} onClick={() => onOpen(s)}><img src={s.src} alt="" loading={k < 2 ? "eager" : "lazy"} />
            {k === 0 && i === 0 && list.length > 1 && <span className="feed-nudge" aria-hidden="true">Scroll for more</span>}</button>
          <div className="feed-info soft soft-card">
            <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="truncate text-[18px] font-bold leading-tight">{s.name}</p>
              <p className="text-[13px] text-muted-foreground">{collectionOf(s)}{likes >= 3 ? ` · ♥ ${likes}` : ""}</p></div><Heart s={s} /></div>
            <div className="mt-2 flex items-center gap-3"><div className="min-w-0 flex-1">
              {b && <span className={`mr-2 inline-block rounded-full px-2 py-0.5 text-[12px] font-bold ${tagColors(b)}`}>{b.text}</span>}
              {out ? <span className="text-[14px] text-muted-foreground">{restockShort(s)}</span> : <span className="text-[14px] text-muted-foreground">From <b className="text-[18px] text-foreground">{mk(SIZES[0].price)}</b></span>}</div>
              <Btn variant="flame" onClick={() => onOpen(s)}>{out ? "Tell me when back" : "Choose size"}</Btn></div></div>
        </article>) })}
    </div></section>)
}
