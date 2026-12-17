import { Page } from "../app/ui"
import { getOrders, useTick } from "../lib/server"
export default function Orders() {
  useTick(); const orders = getOrders()
  return (<Page title="Orders">{!orders.length ? <p>No orders yet. <a href="#/shop" className="font-semibold text-accent underline">Browse stickers</a></p> :
    <ul className="space-y-4">{orders.map((o) => <li key={o.id} className="border border-border p-4">
      <div className="flex flex-wrap justify-between gap-2"><b className="mono">{o.id}</b><span className="bg-primary px-3 py-1 text-[12px] font-semibold text-primary-foreground">{o.status}</span></div>
      <p className="mt-1 text-[12px] text-muted-foreground">{new Date(o.date).toLocaleDateString("en-GB")}</p>
      <ul className="mt-2">{o.lines.map((l, i) => <li key={i}>{l}</li>)}</ul>
      <a className="mt-3 inline-block font-semibold text-accent underline" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent("Question about order " + o.id)}`}>Ask about this order</a></li>)}</ul>}</Page>)
}
