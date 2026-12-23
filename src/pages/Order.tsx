import { PayIcon } from "../components/PayIcon"
import { shrink } from "../lib/img"
import { say } from "../lib/errors"
import { useEffect, useState, useRef } from "react"
import { Btn, Page } from "../app/ui"
import { mk } from "../data/sizes"
import { getOrder, useTick, type Order, type Status } from "../lib/server"
import { answerPreview, leaveReview, loadOrders, uploadCount, uploadFile, MAX_UPLOAD } from "../lib/orders"
import { VoiceNote } from "../components/VoiceNote"
import { fmtDate } from "../lib/cx"
import { STATUS_STYLE } from "./Orders"
const FLOW: Status[] = ["Sent", "Paid", "Delivered"]
import { orderMessage, waLink as wa } from "../lib/wa"
import { getPayMethods } from "../lib/payments"
export default function OrderPage({ id }: { id: string }) {
  useTick(); const [copied, setCopied] = useState(""), o = getOrder(id), [note, setNote] = useState(""), [stars, setStars] = useState(5), [text, setText] = useState(""), [loading, setLoading] = useState(true), [err, setErr] = useState("")
  useEffect(() => { loadOrders().finally(() => setLoading(false)) }, [id])
  const running = useRef(false)
  const act = (f: () => Promise<void>) => { if (running.current) return; running.current = true; setErr(""); f().catch((x) => setErr(say(x))).finally(() => { running.current = false }) }
  if (!o && loading) return <Page title="Order" lead="One moment..."><></></Page>
  if (!o) return <Page title="Order not found" lead="Check the link, or open your orders on the phone you ordered with."><a className="font-semibold text-accent underline" href="#/orders">Your orders</a></Page>
  const at = FLOW.indexOf(o.status), c = o.custom
  return (<Page title={`Order ${o.id}`} lead={`Placed ${fmtDate(o.date)}. ${o.status === "Sent" ? "Send us the order on WhatsApp, then pay. Unpaid orders cancel after 1 week." : ""}`}><div className="max-w-[720px] space-y-8">
    <section aria-label="Status"><div className="flex flex-wrap items-center gap-2"><span className={`px-3 py-1 text-[13px] font-semibold ${STATUS_STYLE[o.status]}`}>{o.status}</span><a className="font-semibold text-accent underline" target="_blank" rel="noreferrer" href={wa("Question about order " + o.id)}>Ask about this order</a></div>
      {o.status !== "Cancelled" && <ol className="mt-4 grid grid-cols-3 gap-2">{FLOW.map((s, i) => <li key={s} className={`border-t-4 pt-2 ${i <= at ? "border-[var(--flame)] font-semibold" : "border-border text-muted-foreground"}`}>{s}{i <= at && s !== "Sent" && o.paidAt && s === "Paid" ? <span className="block text-[12px] font-normal">{fmtDate(o.paidAt)}</span> : null}</li>)}</ol>}</section>
    {o.status === "Sent" && <section aria-label="Resend order" className="border border-[var(--flame)] p-4"><h2 className="t-section">Didn't send the message?</h2><p className="mt-2 text-muted-foreground">We only get your order once you press send in WhatsApp. If you left before that, send it again. It keeps the same order number.</p>
      <div className="mt-3 flex flex-wrap gap-2"><a className="inline-flex h-11 items-center bg-primary px-5 text-[14px] font-semibold text-primary-foreground" target="_blank" rel="noreferrer" href={wa(orderMessage(o))}>Resend on WhatsApp</a>
        <Btn variant="secondary" onClick={async () => { try { await navigator.clipboard.writeText(orderMessage(o)); setCopied("Copied.") } catch { setCopied("Could not copy on this phone.") } }}>Copy message</Btn></div>{copied && <p role="status" className="mt-2">{copied}</p>}</section>}
    {o.status === "Sent" && getPayMethods().length > 0 && <section aria-label="How to pay"><h2 className="t-section">How to pay</h2><ul className="mt-2 space-y-2">{getPayMethods().map((m) => <li key={m.id} className="border border-border p-3"><span className="flex items-center gap-2"><PayIcon label={m.label} /><span className="eyebrow">{m.label}</span></span><p className="mono text-[18px] font-semibold">{m.number}</p>{m.name && <p className="text-muted-foreground">{m.name}</p>}</li>)}</ul><p className="mt-2 text-[13px] text-muted-foreground">Use {o.id} as the reference.</p></section>}
    <section aria-label="Items"><h2 className="t-section">Items</h2><ul className="mt-2 list-disc pl-5">{o.lines.map((l, i) => <li key={i}>{l}</li>)}</ul>
      <p className="mt-3 t-card">Total {mk(o.total)}{o.fee ? `, plus delivery ${mk(o.fee)}` : ""}</p><p className="text-muted-foreground">{o.place}{o.branch ? `, nearest CTS branch: ${o.branch}` : ""}</p></section>
    {c && <section aria-label="Custom sticker"><h2 className="t-section">Your custom sticker ({c.size} cm)</h2>
      {c.approval === "waiting" && <><p className="mt-2">Add a picture or a voice note. We make a preview and show it here. Printing starts after you approve it and pay.</p>{o.status === "Sent" && <Files o={o} />}
        <a className="mt-3 inline-block font-semibold text-accent underline" target="_blank" rel="noreferrer" href={wa(`Custom sticker for order ${o.id}, ${c.size}. `)}>Or send it on WhatsApp</a></>}
      {c.preview && c.approval !== "waiting" && <div className="mt-3"><img src={c.preview} alt="Preview of your sticker" className="max-h-72 border border-border" />
        {c.approval === "ready" && <><div className="mt-3 flex flex-wrap gap-2"><Btn variant="flame" onClick={() => act(() => answerPreview(o, true))}>Approve preview</Btn></div>
          <label className="mt-3 block"><span className="eyebrow">Want changes?</span><textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} className="mt-1 block w-full border border-border bg-card p-3" placeholder="What should change?" /></label>
          <Btn variant="secondary" className="mt-2" disabled={note.trim().length < 3} onClick={() => act(async () => { await answerPreview(o, false, note.trim()); setNote("") })}>Ask for changes</Btn></>}
        {c.approval === "approved" && <p className="mt-2 font-semibold">Approved. We print it once your order is paid.</p>}
        {c.approval === "changes" && <p className="mt-2">Changes asked: "{c.note}". A new preview will appear here.</p>}</div>}
    </section>}
    {o.status === "Delivered" && <section aria-label="Review"><h2 className="t-section">Your review</h2>{o.review ? <p className="mt-2">{"★".repeat(o.review.stars)}{"☆".repeat(5 - o.review.stars)} {o.review.text}</p> : <form className="mt-2 space-y-3" onSubmit={(e) => { e.preventDefault(); act(() => leaveReview(o, stars, text.trim())) }}>
      <div role="radiogroup" aria-label="Stars" className="flex gap-1">{[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} role="radio" aria-checked={stars === n} aria-label={`${n} stars`} onClick={() => setStars(n)} className="size-11 text-[24px]">{n <= stars ? "★" : "☆"}</button>)}</div>
      <textarea aria-label="Review" rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="How were your stickers?" className="block w-full border border-border bg-card p-3" /><Btn type="submit" disabled={text.trim().length < 3}>Post review</Btn></form>}
      <p className="mt-3 text-[13px] text-muted-foreground">Something wrong or damaged? Report it within 48 hours with a photo: <a className="underline" target="_blank" rel="noreferrer" href={wa("Problem with order " + o.id)}>message us</a>.</p></section>}
    {err && <p role="alert" className="text-destructive">{err}</p>}
  </div></Page>)
}
function Files({ o }: { o: Order }) {
  const [msg, setMsg] = useState(""), [voice, setVoice] = useState<Blob | null>(null)
  const send = async (f: Blob) => { setMsg("Uploading..."); try { await uploadFile(o, f.type.startsWith("image/") && f.size > MAX_UPLOAD ? await (await fetch(await shrink(f as File, 2400))).blob() : f); setMsg("Received.") } catch (x) { setMsg(say(x)) } }
  return (<div className="mt-3 space-y-3">{uploadCount(o.id) > 0 && <p className="font-semibold">Files received: {uploadCount(o.id)}</p>}
    <label className="block">Picture<input type="file" accept="image/jpeg,image/png,image/webp" className="mt-1 block" onChange={(e) => { const f = e.target.files?.[0]; if (f) send(f) }} /></label>
    <VoiceNote onChange={setVoice} />{voice && <Btn variant="secondary" onClick={() => send(voice)}>Upload voice note</Btn>}
    {msg && <p role="status">{msg}</p>}</div>)
}
