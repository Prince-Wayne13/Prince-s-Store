import { useEffect } from "react"
import { Page } from "../app/ui"
import { mk } from "../data/sizes"
import { getWinners, prizeText, WINNER_CAP, WINNER_MIN, useTick } from "../lib/server"
import { loadWinners } from "../lib/play"
export default function Winners() {
  useTick(); const list = getWinners(); useEffect(() => { loadWinners() }, [])
  return (<Page title="Winners" lead="Each month, the 2 customers who spend the most win a free prize. Not every purchase wins. Winners who agree to be named appear here.">
    <section aria-label="The prize" className="deep-panel relative overflow-hidden"><div className="absolute inset-0" style={{ background: "radial-gradient(circle at 50% 0%, rgba(255,177,98,.45), transparent 60%)" }} />
      <div className="relative px-6 py-12 text-center md:py-16"><p className="eyebrow !text-[var(--flame)]">This could be you</p>
        <h2 className="display mt-3 !text-[clamp(32px,6vw,64px)]">You are our<br /><span className="text-[var(--flame)]">Customer of the Month</span></h2>
        <p className="mx-auto mt-4 max-w-[46ch] text-[var(--oat)]">Thank you for being part of Prince's Store. Pick your prize: stock stickers, or one custom sticker, worth up to {mk(WINNER_CAP)} at list price.</p></div></section>
    <ul className="mt-8 grid gap-3 text-muted-foreground md:grid-cols-3"><li className="border border-border p-4">The two account holders with the highest paid total in the month win.</li><li className="border border-border p-4">Your total must be above {mk(WINNER_MIN)}. A tie goes to whoever got there first.</li><li className="border border-border p-4">Claim within 30 days or the prize expires.</li></ul>
    {!list.length ? <div className="mt-8 border border-dashed border-border p-8"><p className="t-card">No winners yet</p><p className="mt-1 text-muted-foreground">The first two will be picked at the end of the month.</p></div> :
      <ul className="mt-8 grid gap-3 md:grid-cols-2">{list.map((w) => <li key={w.id} className="border border-border p-4"><p className="eyebrow">{w.month}</p><p className="t-section mt-1">{w.name}</p><p className="text-muted-foreground">{prizeText(w.prize)}</p></li>)}</ul>}</Page>)
}
