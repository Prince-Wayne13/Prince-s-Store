import { say } from "../lib/errors"
import { useState, type FormEvent } from "react"
import { Btn } from "../app/ui"
import { mk } from "../data/sizes"
import { fmtDate } from "../lib/cx"
import { OrderedPacks } from "./OrderedPacks"
import { allStickers } from "../lib/catalog"
import { shrink } from "../lib/img"
import { addPayment, deleteFiles, editOrder, orderFiles, type AdminOrder } from "../lib/orders"
import type { Status } from "../lib/server"

const box = "h-11 border border-border bg-card px-3"
const SHOW = ["All", "Sent", "Paid", "Delivered", "Cancelled"] as const
const paidIn = (o: AdminOrder) => o.payments.reduce((n, p) => n + p.amount, 0)

export function AdminOrders({ orders, reload }: { orders: AdminOrder[]; reload: () => Promise<void> }) {
  const [show, setShow] = useState<(typeof SHOW)[number]>("All"), [find, setFind] = useState("")
  const q = find.trim().toLowerCase()
  const list = orders.filter((o) => (show === "All" || o.status === show) && (!q || `${o.id} ${o.name} ${o.number}`.toLowerCase().includes(q)))
  return (<div className="space-y-4">
    <div className="flex flex-wrap gap-2"><input aria-label="Find an order" placeholder="Order, name or number" value={find} onChange={(e) => setFind(e.target.value)} className={box} />
      <select aria-label="Status" value={show} onChange={(e) => setShow(e.target.value as typeof show)} className={box}>{SHOW.map((s) => <option key={s}>{s}</option>)}</select>
      <Btn variant="secondary" onClick={reload}>Refresh</Btn></div>
    {!list.length ? <p>No orders here.</p> : <ul className="space-y-4">{list.map((o) => <Row key={o.id} o={o} reload={reload} />)}</ul>}</div>)
}

// Pictures for an order line, matched by name against the sticker list. Nothing new is stored: it shows the shop's own images.
function Pics({ line }: { line: string }) {
  const one = line.match(/^\d+ x (.*), [^,]+$/), gift = line.match(/^(.*) \(reward,/)
  const names = [(one ?? gift)?.[1] ?? ""], all = allStickers()
  const found = names.flatMap((n) => all.find((s) => s.name === n) ?? [])
  if (!found.length) return null
  return <div className="mt-1 flex flex-wrap gap-2">{found.map((s, i) => <a key={i} href={s.src} target="_blank" rel="noreferrer" title={s.name}><img src={s.src} alt={s.name} loading="lazy" className="size-16 border border-border bg-card object-contain" /></a>)}</div>
}

function Row({ o, reload }: { o: AdminOrder; reload: () => Promise<void> }) {
  const due = o.total + (o.fee ?? 0) - paidIn(o)
  const [amount, setAmount] = useState(""), [method, setMethod] = useState("TNM Mpamba"), [ref, setRef] = useState(""), [fee, setFee] = useState(String(o.fee ?? 0)), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false)
  const [files, setFiles] = useState<Awaited<ReturnType<typeof orderFiles>> | null>(null)
  const run = async (f: () => Promise<unknown>) => { setMsg(""); setBusy(true); try { await f(); await reload() } catch (x) { setMsg(say(x)) } setBusy(false) }
  const status = (s: Status) => run(() => editOrder(o.id, { status: s }))
  const pay = (e: FormEvent) => {
    e.preventDefault(); const n = Math.round(Number(amount))
    if (!n) return setMsg("Enter the amount. Use a minus sign for a refund.")
    run(async () => { await addPayment(o.id, n, method, ref.trim()); setAmount(""); setRef("") })
  }
  return (<li className="border border-border p-4">
    <div className="flex flex-wrap items-center gap-3"><b className="mono">{o.id}</b><span>{o.name}{o.guest ? " (guest)" : ""}</span><a className="underline" target="_blank" rel="noreferrer" href={`https://wa.me/265${o.number.slice(1)}`}>{o.number}</a><span className="ml-auto font-semibold">{o.status}</span></div>
    <p className="mt-1 text-muted-foreground">{fmtDate(o.date)}, {o.place}{o.branch ? `, ${o.branch}` : ""}</p>
    <ul className="mt-2 space-y-2">{o.lines.map((l, i) => <li key={i}><p>{l}</p>{l.startsWith("Pack of ") ? <OrderedPacks lines={[l]} preview={o.custom?.preview} /> : <Pics line={l} />}</li>)}</ul>
    <p className="mt-2 font-semibold">Items {mk(o.total)}, delivery {mk(o.fee ?? 0)}, paid {mk(paidIn(o))}{due > 0 ? `, owing ${mk(due)}` : ""}</p>
    {o.payments.length > 0 && <ul className="text-[13px] text-muted-foreground">{o.payments.map((p) => <li key={p.id}>{new Date(p.created_at).toLocaleDateString("en-GB")}: {mk(p.amount)}, {p.method}{p.reference ? `, ref ${p.reference}` : ""}</li>)}</ul>}
    <form onSubmit={pay} className="mt-3 flex flex-wrap gap-2"><input aria-label="Amount received" inputMode="numeric" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} className={`${box} w-28`} />
      <select aria-label="Method" value={method} onChange={(e) => setMethod(e.target.value)} className={box}>{["TNM Mpamba", "National Bank", "Airtel Money", "Cash"].map((m) => <option key={m}>{m}</option>)}</select>
      <input aria-label="Transaction reference" placeholder="Reference" value={ref} onChange={(e) => setRef(e.target.value)} className={`${box} w-36`} /><Btn variant="secondary" type="submit" disabled={busy}>Record part payment</Btn>
      {o.status === "Sent" && due > 0 && <Btn type="button" disabled={busy} onClick={() => { if (confirm(`Mark ${o.id} as paid: ${mk(due)} by ${method}?`)) run(() => addPayment(o.id, due, method, ref.trim())) }}>Mark as paid ({mk(due)})</Btn>}</form>
    <div className="mt-3 flex flex-wrap items-center gap-2">
      {o.status === "Sent" && <><label className="flex items-center gap-2">Delivery fee<input inputMode="numeric" value={fee} onChange={(e) => setFee(e.target.value)} className={`${box} w-24`} /></label><Btn variant="secondary" disabled={busy} onClick={() => run(() => editOrder(o.id, { delivery_fee: Math.max(0, Math.round(Number(fee)) || 0) }))}>Save fee</Btn></>}
      {o.status === "Paid" && <Btn disabled={busy} onClick={() => status("Delivered")}>Mark delivered</Btn>}
      {(o.status === "Sent" || o.status === "Paid") && <Btn variant="secondary" disabled={busy} onClick={() => status("Cancelled")}>Cancel order</Btn>}
      {o.status === "Cancelled" && <Btn variant="secondary" disabled={busy} onClick={() => status("Sent")}>Reopen</Btn>}
    </div>
    {o.custom && <div className="mt-3 border-t border-border pt-3"><p className="font-semibold">Custom, {o.custom.size} cm. Buyer approval: {o.custom.approval}</p>{o.custom.text && <p>{o.custom.text}</p>}{o.custom.note && o.custom.approval === "changes" && <p>Changes asked: "{o.custom.note}"</p>}
      <Btn variant="secondary" className="mt-2" onClick={() => run(async () => setFiles(await orderFiles(o)))}>Show buyer's files</Btn>
      {files && (!files.length ? <p className="mt-2">No files uploaded.</p> : <div className="mt-2 flex flex-wrap items-center gap-3">{files.map((f) => f.audio ? <audio key={f.path} controls src={f.url} /> : <a key={f.path} href={f.url} target="_blank" rel="noreferrer"><img src={f.url} alt="Buyer's upload" className="max-h-40 border border-border" /></a>)}
        <Btn variant="secondary" onClick={() => run(async () => { await deleteFiles(files.map((f) => f.path)); setFiles([]) })}>Delete files</Btn></div>)}
      <label className="mt-2 block">Upload preview<input type="file" accept="image/*" className="mt-1 block" onChange={(e) => { const f = e.target.files?.[0]; if (f) run(async () => editOrder(o.id, { custom: { ...o.custom, preview: await shrink(f, 900), approval: "ready", note: "" } })) }} /></label>
      {o.custom.preview && <img src={o.custom.preview} alt="Preview" className="mt-2 max-h-40 border border-border" />}</div>}
    {msg && <p role="alert" className="mt-2 text-destructive">{msg}</p>}</li>)
}
