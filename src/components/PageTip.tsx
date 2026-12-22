import { Icon } from "../ui/icons"
import { useEffect, useState } from "react"
import { useRoute } from "../app/router"
import { Btn } from "../app/ui"
import { read, useTick, write } from "../lib/store"

// Half a tour per page: the first time someone opens a page they get its main things in plain words, a few taps, then never again.
// The tour on Home stays exactly as it was. These cards are extra: they appear only after the tour, or if someone skipped it.
type Tip = [string, string]
export const PAGE_TIPS: Record<string, { title: string; tips: Tip[] }> = {
  // The tour already explains search, sizes, the cart, packs and winners. These only add what the tour never covers.
  shop: { title: "Finding your sticker", tips: [
    ["Funnel button", "Next to the search bar. Pick a category, girls or guys, saved, or what is on the shelf now."],
    ["Grid, Scroll, Walls", "Many at once, one big one at a time, or related stickers together."],
    ["Sold out?", "Tap it, then press Tell me when it's back. We will message you on WhatsApp."],
  ] },
  custom: { title: "Your own sticker", tips: [
    ["Send an idea", "A picture, a few words or a voice note is enough."],
    ["Preview first", "We show you a preview on your order page. Nothing is printed until you say yes."],
  ] },
  orders: { title: "Your orders", tips: [
    ["Sent", "We got your order and are waiting for payment."],
    ["Paid, then Delivered", "Paid means we have your money. Delivered means it reached you."],
  ] },
}
const touring = () => read("tourAt", 0) > 0 && !read("toured", false)
export function PageTip() {
  useTick()
  const k = useRoute().segs[0] ?? "", tip = PAGE_TIPS[k], [gone, setGone] = useState(false)
  const show = !!tip && !gone && !read("tip." + k, false) && !touring()
  useEffect(() => { setGone(false) }, [k])
  // Leaving the page counts as seen, so a tip never nags.
  useEffect(() => { if (show) return () => { write("tip." + k, true) } }, [show, k])
  if (!show) return null
  // Every tip on one small card and one button: nothing to page through.
  return (<div role="dialog" aria-label={tip.title} className="page-tip soft soft-card fixed inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-[35] mx-auto max-w-[420px] p-4 lg:inset-x-auto lg:bottom-6 lg:right-6 lg:mx-0 lg:w-[380px]">
    <div className="flex items-start justify-between gap-2"><p className="eyebrow">{tip.title}</p><button aria-label="Close tip" className="-m-2 grid size-11 shrink-0 place-items-center text-[18px]" onClick={() => setGone(true)}><Icon name="x" size={18} /></button></div>
    <ul className="mt-1 space-y-1.5">{tip.tips.map(([lead, text]) => <li key={lead}><b>{lead}.</b> {text}</li>)}</ul>
    <div className="mt-3 flex justify-end"><Btn variant="flame" onClick={() => setGone(true)}>Got it</Btn></div></div>)
}
