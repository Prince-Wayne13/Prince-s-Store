import { useState } from "react"
import { Btn, Page } from "../app/ui"
import { STICKERS } from "../data/stickers"
import { clearCart, getCart, newOrderId, removeFromCart, savedNumber, useTick } from "../lib/server"
export default function Cart() {
  useTick(); const cart = getCart(); const [name, setName] = useState(""), [num, setNum] = useState(savedNumber()), [agree, setAgree] = useState(false), [sent, setSent] = useState("")
  const ok = name.trim().length > 1 && num.replace(/\D/g, "").length >= 9 && agree && cart.length > 0
  const send = () => { const id = newOrderId(); const text = `Hello Prince's Store. Order ${id}\n${cart.map((p, i) => `Pack ${i + 1}: ${p.size} stickers`).join("\n")}\nName: ${name}`; clearCart(); setSent(id); window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank") }
  if (sent) return <Page title="Order sent"><p className="max-w-[50ch]">Your order ID is <b className="mono">{sent}</b>. WhatsApp should have opened with it filled in. Status: <b>Sent</b>.</p><div className="mt-6"><a href="#/packs" className="font-semibold text-accent underline">Open another pack</a></div></Page>
  return (<Page title="Cart" lead="Prices are agreed on WhatsApp for now.">{cart.length === 0 ? <div className="border border-dashed border-border p-8"><p>Your cart is empty.</p><a href="#/packs" className="mt-2 inline-block font-semibold text-accent underline">Open a pack</a></div> : <div className="grid gap-8 md:grid-cols-[1fr_340px]">
    <ul className="space-y-4">{cart.map((p, i) => <li key={p.key} className="border border-border p-4"><div className="flex items-center justify-between"><b>Pack {i + 1}: {p.size} stickers</b><button className="text-[13px] text-accent underline" onClick={() => removeFromCart(p.key)}>Remove</button></div><div className="mt-3 flex flex-wrap gap-2">{p.ids.map((id) => { const s = STICKERS.find((x) => x.id === id)!; return <div key={id} className={`r-${s.tier} h-20 w-14`}><div className="pcard"><img src={s.src} alt={s.name} /></div></div> })}</div></li>)}</ul>
    <div className="space-y-4"><label className="block"><span className="eyebrow">Your name</span><input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 block h-11 w-full border-0 border-b border-foreground/40 bg-transparent focus:border-foreground focus:outline-none" /></label>
      <label className="block"><span className="eyebrow">WhatsApp number</span><input inputMode="tel" value={num} onChange={(e) => setNum(e.target.value)} className="mt-1 block h-11 w-full border-0 border-b border-foreground/40 bg-transparent focus:border-foreground focus:outline-none" /></label>
      <label className="flex gap-2 text-[14px]"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 size-4 accent-[var(--blue)]" />I agree to the price we settle on WhatsApp.</label>
      <Btn className="w-full" disabled={!ok} onClick={send}>Send order on WhatsApp</Btn></div></div>}</Page>)
}
