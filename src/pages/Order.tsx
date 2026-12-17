import { useState } from "react"
import { Btn, Page } from "../app/ui"
import { mk } from "../data/sizes"
import { getOrder, patchCustom, patchOrder, useTick, type Status } from "../lib/server"
import { fmtDate } from "../lib/cx"
import { getPayments } from "../lib/payments"
import { orderLink, wa } from "../lib/whatsapp"
import { STATUS_STYLE } from "./Orders"
const FLOW: Status[] = ["Sent", "Paid", "Delivered"]
export default function OrderPage({ id }: { id: string }) {
  useTick(); const o = getOrder(id), [note, setNote] = useState(""), [stars, setStars] = useState(5), [text, setText] = useState("")
  if (!o) return <Page title="Order not found" lead="Check the link, or open your orders on the phone you ordered with."><a className="font-semibold text-accent underline" href="#/orders">Your orders</a></Page>
  const at = FLOW.indexOf(o.status), c = o.custom
  return (<Page title={`Order ${o.id}`} lead={`Placed ${fmtDate(o.date)}. ${o.status === "Sent" ? "Pay using the details below. Unpaid orders cancel after 1 week." : ""}`}><div className="max-w-[720px] space-y-8">
    <section aria-label="Status"><div className="flex flex-wrap items-center gap-2"><span className={`px-3 py-1 text-[13px] font-semibold ${STATUS_STYLE[o.status]}`}>{o.status}</span><a className="font-semibold text-accent underline" target="_blank" rel="noreferrer" href={wa("Question about order " + o.id)}>Ask about this order</a></div>
      {o.status !== "Cancelled" && <ol className="mt-4 grid grid-cols-3 gap-2">{FLOW.map((s, i) => <li key={s} className={`border-t-4 pt-2 ${i <= at ? "border-[var(--flame)] font-semibold" : "border-border text-muted-foreground"}`}>{s}{i <= at && s !== "Sent" && o.paidAt && s === "Paid" ? <span className="block text-[12px] font-normal">{fmtDate(o.paidAt)}</span> : null}</li>)}</ol>}</section>
    {o.status === "Sent" && <section aria-label="Send and pay" className="space-y-3 border border-border p-4">
      <h2 className="t-section">Did your WhatsApp message go?</h2><p className="text-muted-foreground">We only get your order once you press send in WhatsApp. If you did not, send it again.</p>
      <div className="flex flex-wrap gap-2"><a className="inline-flex h-11 items-center bg-primary px-5 font-semibold text-primary-foreground" target="_blank" rel="noreferrer" href={orderLink(o)}>Send order on WhatsApp</a>
        <Btn variant="secondary" onClick={() => navigator.clipboard?.writeText(decodeURIComponent(orderLink(o).split("text=")[1]))}>Copy message</Btn></div>
      <h2 className="t-section pt-2">How to pay {mk(o.total)}</h2><ul>{getPayments().map((p) => <li key={p.id}><b>{p.label}:</b> <span className="mono">{p.number}</span>{p.holder ? ` (${p.holder})` : ""}</li>)}</ul>
      <p className="text-[13px] text-muted-foreground">Use order {o.id} as the reference.</p></section>}
    <section aria-label="Items"><h2 className="t-section">Items</h2><ul className="mt-2 list-disc pl-5">{o.lines.map((l, i) => <li key={i}>{l}</li>)}</ul>
      <p className="mt-3 t-card">Total {mk(o.total)}</p><p className="text-muted-foreground">{o.place}{o.branch ? `, nearest CTS branch: ${o.branch}` : ""}</p></section>
    {c && <section aria-label="Custom sticker"><h2 className="t-section">Your custom sticker ({c.size} cm)</h2>
      {c.approval === "waiting" && <><p className="mt-2">Send your picture and a short description on WhatsApp. We make a preview and show it here. Printing starts after you approve it and pay.</p><a className="mt-3 inline-flex h-11 items-center bg-primary px-5 font-semibold text-primary-foreground" target="_blank" rel="noreferrer" href={wa(`Custom sticker for order ${o.id}, ${c.size}. `)}>Send picture on WhatsApp</a></>}
      {c.preview && c.approval !== "waiting" && <div className="mt-3"><img src={c.preview} alt="Preview of your sticker" className="max-h-72 border border-border" />
        {c.approval === "ready" && <><div className="mt-3 flex flex-wrap gap-2"><Btn variant="flame" onClick={() => patchCustom(o.id, { approval: "approved" })}>Approve preview</Btn></div>
          <label className="mt-3 block"><span className="eyebrow">Want changes?</span><textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} className="mt-1 block w-full border border-border bg-card p-3" placeholder="What should change?" /></label>
          <Btn variant="secondary" className="mt-2" disabled={note.trim().length < 3} onClick={() => { patchCustom(o.id, { approval: "changes", note: note.trim() }); setNote("") }}>Ask for changes</Btn></>}
        {c.approval === "approved" && <p className="mt-2 font-semibold">Approved. We print it once your order is paid.</p>}
        {c.approval === "changes" && <p className="mt-2">Changes asked: "{c.note}". A new preview will appear here.</p>}</div>}
    </section>}
    {o.status === "Delivered" && <section aria-label="Review"><h2 className="t-section">Your review</h2>{o.review ? <p className="mt-2">{"★".repeat(o.review.stars)}{"☆".repeat(5 - o.review.stars)} {o.review.text}</p> : <form className="mt-2 space-y-3" onSubmit={(e) => { e.preventDefault(); patchOrder(o.id, { review: { stars, text: text.trim() } }) }}>
      <div role="radiogroup" aria-label="Stars" className="flex gap-1">{[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} role="radio" aria-checked={stars === n} aria-label={`${n} stars`} onClick={() => setStars(n)} className="size-11 text-[24px]">{n <= stars ? "★" : "☆"}</button>)}</div>
      <textarea aria-label="Review" rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="How were your stickers?" className="block w-full border border-border bg-card p-3" /><Btn type="submit" disabled={text.trim().length < 3}>Post review</Btn></form>}
      <p className="mt-3 text-[13px] text-muted-foreground">Something wrong or damaged? Report it within 48 hours with a photo: <a className="underline" target="_blank" rel="noreferrer" href={wa("Problem with order " + o.id)}>message us</a>.</p></section>}
  </div></Page>)
}
