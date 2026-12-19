import { mk } from "../data/sizes"
import { LIST_PRICE, type Sticker } from "../data/stickers"
import { listValue } from "../lib/server"

// What the pile cost and what it is worth, like a shop receipt. Every number is the real list price of the cards drawn.
// If the pile is worth no more than the pack price we say so plainly and show no "saving".
export function PackReceipt({ cards, price }: { cards: Sticker[]; price: number }) {
  const worth = listValue(cards), save = worth - price, pct = worth ? Math.round((save / worth) * 100) : 0
  return (<div className="soft soft-card mt-3 p-4" aria-label="Pack receipt">
    <dl className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-1">
      <dt className="text-muted-foreground">{cards.length} stickers at shop price</dt><dd className={`mono ${save > 0 ? "line-through opacity-60" : ""}`}>{mk(worth)}</dd>
      <dt className="font-semibold">You pay for the pack</dt><dd className="mono text-[20px] font-bold">{mk(price)}</dd>
      {save > 0 ? <><dt className="font-bold text-[#1E6B45]">You save</dt><dd className="mono text-[18px] font-bold text-[#1E6B45]">{mk(save)} ({pct}%)</dd></>
        : <><dt className="text-muted-foreground">Same as buying them one by one</dt><dd className="mono text-muted-foreground">{mk(0)} saved</dd></>}</dl>
    <details className="mt-2"><summary className="hit cursor-pointer font-semibold underline">See each sticker</summary>
      <ul className="mt-2 space-y-1">{cards.map((c, n) => <li key={n} className="flex justify-between gap-3 text-[14px]"><span className="truncate">{c.src ? c.name : "Custom sticker"} <span className="text-muted-foreground">· {c.tier}</span></span><span className="mono">{mk(LIST_PRICE[c.tier])}</span></li>)}</ul></details></div>)
}
