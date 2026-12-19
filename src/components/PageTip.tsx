import { useEffect, useState } from "react"
import { useRoute } from "../app/router"
import { Btn } from "../app/ui"
import { cx } from "../lib/cx"
import { read, useTick, write } from "../lib/store"

// Half a tour per page: the first time someone opens a page they get its main things in plain words, a few taps, then never again.
// The short tour on Home covers the whole store. These cover each page, when it is actually useful.
type Tip = [string, string]
export const PAGE_TIPS: Record<string, { title: string; tips: Tip[] }> = {
  shop: { title: "Finding your sticker", tips: [
    ["Topic buttons", "The row at the top picks the kind of sticker: Anime, Memes, Coding and more. Pick Anime to choose one show."],
    ["Search", "Type a name or an anime. Short names work too, like AoT."],
    ["Filters", "Saved shows the stickers you hearted. On the shelf now shows only what we can hand over today."],
    ["Sold out?", "Tap it, then press Tell me when it's back. We will message you on WhatsApp."],
  ] },
  packs: { title: "How packs work", tips: [
    ["Surprise", "A pack is 5 or 10 stickers picked for you. It is worth at least what you pay."],
    ["Spin", "Open the pack and the cards flip. You need to be logged in to spin."],
    ["Keep it", "Like one? Add it to your cart. You pay after you order."],
  ] },
  cart: { title: "Sending your order", tips: [
    ["Check", "These are the stickers you picked. Change a size or remove one here."],
    ["Your details", "Add your name, your WhatsApp number and where we deliver."],
    ["Pay later", "You pay after you order, not before. We confirm on WhatsApp."],
  ] },
  custom: { title: "Your own sticker", tips: [
    ["Send an idea", "A picture, a few words or a voice note is enough."],
    ["Preview first", "We show you a preview on your order page. Nothing is printed until you say yes."],
  ] },
  orders: { title: "Your orders", tips: [
    ["Sent", "We got your order and are waiting for payment."],
    ["Paid, then Delivered", "Paid means we have your money. Delivered means it reached you."],
  ] },
  winners: { title: "Monthly prize", tips: [
    ["Top 2 win", "The two people who buy the most each month win a free prize."],
  ] },
}
const touring = () => read("tourAt", 0) > 0 && !read("toured", false)
export function PageTip() {
  useTick()
  const k = useRoute().segs[0] ?? "", tip = PAGE_TIPS[k], [i, setI] = useState(0), [gone, setGone] = useState(false)
  const show = !!tip && !gone && !read("tip." + k, false) && !touring()
  useEffect(() => { setI(0); setGone(false) }, [k])
  // Leaving the page counts as seen, so a tip never nags.
  useEffect(() => { if (show) return () => { write("tip." + k, true) } }, [show, k])
  if (!show) return null
  const n = tip.tips.length, [lead, text] = tip.tips[Math.min(i, n - 1)], last = i >= n - 1
  return (<div role="dialog" aria-label={tip.title} className="fixed inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-[35] mx-auto max-w-[420px] border border-border bg-background p-4 shadow-xl lg:inset-x-auto lg:bottom-6 lg:right-6 lg:mx-0 lg:w-[380px]">
    <div className="flex items-start justify-between gap-2"><p className="eyebrow">{tip.title}</p><button aria-label="Close tip" className="-m-2 grid size-11 shrink-0 place-items-center text-[18px]" onClick={() => setGone(true)}>×</button></div>
    <p className="mt-1" aria-live="polite"><b>{lead}.</b> {text}</p>
    <div className="mt-3 flex items-center justify-between gap-3">
      <div aria-hidden="true" className="flex gap-1">{tip.tips.map((_, j) => <span key={j} className={cx("h-1.5 w-5", j === i ? "bg-accent" : "bg-muted")} />)}</div>
      <Btn variant="flame" onClick={() => (last ? setGone(true) : setI(i + 1))}>{last ? "Got it" : "Next"}</Btn></div></div>)
}
