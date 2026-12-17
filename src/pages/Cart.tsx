import { useState } from "react"
import { Btn, Page } from "../app/ui"
import { mk, sizeOf } from "../data/sizes"
import { PACK_PRICE, STICKERS } from "../data/stickers"
import { addSingle, getCart, getSingles, newOrderId, removeFromCart, saveNumber, savedNumber, saveOrder, useTick } from "../lib/server"
const find = (id: string) => STICKERS.find((s) => s.id === id)
const field = "mt-1 block h-11 w-full border-0 border-b border-foreground/40 bg-transparent"
export default function Cart() {
  useTick(); const packs = getCart(), singles = getSingles().filter((x) => sizeOf(x.size))
  const total = singles.reduce((n, x) => n + x.qty * sizeOf(x.size)!.price, 0) + packs.reduce((n, p) => n + PACK_PRICE[p.size], 0)
  const [name, setName] = useState(""), [num, setNum] = useState(savedNumber()), [agree, setAgree] = useState(false)
  const empty = !packs.length && !singles.length, ok = !empty && agree && name.trim().length > 1 && num.replace(/\D/g, "").length >= 9
  const send = () => {
    const id = newOrderId()
    const lines = [...singles.map((x) => `${x.qty} x ${find(x.id)?.name ?? x.id}, ${x.size}`), ...packs.map((p) => `Pack of ${p.size}: ${p.ids.join(", ")}`)]
    window.open("https://wa.me/?text=" + encodeURIComponent(`Order ${id}\n${lines.join("\n")}\nTotal: ${mk(total)}\nName: ${name}\nNumber: ${num}`), "_blank")
    saveNumber(num); saveOrder(id, lines); location.hash = "/orders"
  }
  return (<Page title="Cart">{empty ? <p>Your cart is empty. <a href="#/shop" className="font-semibold text-accent underline">Browse stickers</a></p> : <div className="grid gap-8 md:grid-cols-[1fr_340px]">
    <ul className="space-y-3">
      {singles.map((x) => <li key={x.id + x.size} className="flex items-center gap-3 border border-border p-3"><img src={find(x.id)?.src} alt="" className="h-16 w-12 object-contain" /><span className="flex-1"><b>{find(x.id)?.name}</b><br />{x.size} cm, {mk(sizeOf(x.size)!.price)}</span>
        <Btn variant="secondary" aria-label="One fewer" onClick={() => addSingle(x.id, x.size, -1)}>−</Btn><b>{x.qty}</b><Btn variant="secondary" aria-label="One more" onClick={() => addSingle(x.id, x.size)}>+</Btn></li>)}
      {packs.map((p) => <li key={p.key} className="border border-border p-3"><div className="flex justify-between"><b>Pack of {p.size}, {mk(PACK_PRICE[p.size])}</b><button className="text-accent underline" onClick={() => removeFromCart(p.key)}>Remove</button></div>
        <div className="mt-2 flex flex-wrap gap-2">{p.ids.map((id) => find(id) ? <img key={id} src={find(id)!.src} alt={find(id)!.name} className="h-16 w-12 object-contain" /> : <span key={id} className="grid h-16 w-12 place-items-center bg-[var(--flame)] text-[10px] font-semibold">Custom</span>)}</div></li>)}
    </ul>
    <div className="space-y-4"><label className="block"><span className="eyebrow">Your name</span><input value={name} onChange={(e) => setName(e.target.value)} className={field} /></label>
      <label className="block"><span className="eyebrow">WhatsApp number</span><input inputMode="tel" value={num} onChange={(e) => setNum(e.target.value)} className={field} /></label>
      <label className="flex gap-2"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />I agree to pay {mk(total)}, plus any delivery fee.</label>
      <Btn className="w-full" disabled={!ok} onClick={send}>Send order on WhatsApp</Btn></div></div>}</Page>)
}
