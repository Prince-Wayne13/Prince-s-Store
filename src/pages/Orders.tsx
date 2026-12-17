import { Page } from "../app/ui"
import { mk } from "../data/sizes"
import { getOrders, useTick } from "../lib/server"
export const STATUS_STYLE: Record<string, string> = { Sent: "bg-muted text-foreground", Paid: "bg-[var(--flame)] text-[var(--deep)]", Delivered: "bg-primary text-primary-foreground", Cancelled: "bg-destructive text-destructive-foreground" }
export default function Orders() {
  useTick(); const orders = getOrders()
  return (<Page title="Orders" lead="Everything you have ordered. Each moves from Sent to Paid to Delivered. Tap one to follow it, approve a preview or review it.">{!orders.length ? <p>No orders yet. <a href="#/shop" className="font-semibold text-accent underline">Browse stickers</a></p> :
    <ul className="space-y-4">{orders.map((o) => <li key={o.id}><a href={`#/order/${o.id}`} className="lift block border border-border p-4">
      <div className="flex flex-wrap justify-between gap-2"><b className="mono">{o.id}</b><span className={`px-3 py-1 text-[12px] font-semibold ${STATUS_STYLE[o.status]}`}>{o.status}</span></div>
      <p className="mt-1 text-[12px] text-muted-foreground">{new Date(o.date).toLocaleDateString("en-GB")}{o.total ? `, ${mk(o.total)}` : ""}{o.custom?.approval === "ready" ? ", preview ready" : ""}</p>
      <p className="mt-2 line-clamp-2">{o.lines.join("; ")}</p></a></li>)}</ul>}</Page>)
}
