import { PayRow } from "../components/PayIcon"
import { say } from "../lib/errors"
import { useState } from "react"
import { Btn, Page } from "../app/ui"
import { mk, sizeOf } from "../data/sizes"
import { PACK_PRICE } from "../data/stickers"
import { findSticker } from "../lib/catalog"
import { addSingle, getCart, getRewards, getSingles, MIN_DELIVERY, PLACES, removeFromCart, saveNumber, savedNumber, savedName, saveName, useTick } from "../lib/server"
import { orderMessage, waLink } from "../lib/wa"
import { placeOrder } from "../lib/orders"
import { normalise } from "../lib/auth"
import { toast } from "../components/Toast"
import { logSticker } from "../lib/insights"
const field = "mt-1 block h-11 w-full border-0 border-b border-foreground/40 bg-transparent"
export default function Cart() {
  useTick(); const packs = getCart(), singles = getSingles().filter((x) => sizeOf(x.size)), rewards = getRewards().filter((r) => !r.used)
  const total = singles.reduce((n, x) => n + x.qty * sizeOf(x.size)!.price, 0) + packs.reduce((n, p) => n + PACK_PRICE[p.size], 0)
  const [name, setName] = useState(savedName()), [num, setNum] = useState(savedNumber()), [agree, setAgree] = useState(false), [place, setPlace] = useState(PLACES[0].id), [branch, setBranch] = useState(""), [busy, setBusy] = useState(false), [err, setErr] = useState("")
  const pl = PLACES.find((p) => p.id === place)!, short = pl.cts && total < MIN_DELIVERY
  const empty = !packs.length && !singles.length, hasCustom = packs.some((p) => p.ids.some((id) => !findSticker(id)))
  const ok = !empty && agree && name.trim().length > 1 && !!normalise(num) && !short && (!pl.cts || branch.trim().length > 1)
  const missing = name.trim().length < 2 ? "Add your name." : !normalise(num) ? "Add a WhatsApp number like 0991 234 567." : pl.cts && branch.trim().length < 2 ? "Add your nearest CTS branch." : !agree ? "Tick the box to agree to the total." : ""
  const send = async () => {
    // Opened before the wait, or phones block it as a pop-up.
    const chat = window.open("", "_blank")
    setBusy(true); setErr("")
    try {
      saveNumber(num); saveName(name.trim())
      const o = await placeOrder({ buyer_name: name.trim(), buyer_phone: num, place, branch: pl.cts ? branch.trim() : "", items: {
        singles: singles.map((x) => ({ id: x.id, name: findSticker(x.id)?.name ?? x.id, size: x.size, qty: x.qty })),
        packs: packs.map((p) => ({ draw: p.key })),
        rewards: rewards.map((r) => r.id), custom: hasCustom ? { size: "4 x 6", text: "", in_pack: true } : undefined } })
      if (chat) chat.location.href = waLink(orderMessage(o))
      location.hash = "/order/" + o.id
    } catch (x) { chat?.close(); setErr(say(x)) }
    setBusy(false)
  }
  return (<Page title="Cart" lead="Check your stickers, say where they go, then send the order to us on WhatsApp. You pay after that.">{empty ? <p>Your cart is empty. <a href="#/shop" className="font-semibold text-accent underline">Browse stickers</a></p> : <div className="grid gap-8 md:grid-cols-[1fr_340px]">
    <ul className="space-y-3">
      {singles.map((x) => <li key={x.id + x.size} className="flex items-center gap-3 border border-border p-3"><img src={findSticker(x.id)?.src} alt="" className="h-16 w-12 object-contain" /><span className="flex-1"><b>{findSticker(x.id)?.name}</b><br />{x.size} cm, {mk(sizeOf(x.size)!.price)}</span>
        <Btn variant="secondary" aria-label="One fewer" onClick={() => { addSingle(x.id, x.size, -1); logSticker(x.id, "remove"); toast(x.qty > 1 ? "One fewer" : "Removed from cart", "info") }}>−</Btn><b>{x.qty}</b><Btn variant="secondary" aria-label="One more" onClick={() => { addSingle(x.id, x.size); logSticker(x.id, "add"); toast("Added one more") }}>+</Btn></li>)}
      {packs.map((p) => <li key={p.key} className="border border-border p-3"><div className="flex justify-between"><b>Pack of {p.size}, {mk(PACK_PRICE[p.size])}</b><button className="text-accent underline" onClick={() => { removeFromCart(p.key); toast("Pack removed from cart", "info") }}>Remove</button></div>
        <div className="mt-2 flex flex-wrap gap-2">{p.ids.map((id) => findSticker(id) ? <img key={id} src={findSticker(id)!.src} alt={findSticker(id)!.name} className="h-16 w-12 object-contain" /> : <span key={id} className="grid h-16 w-12 place-items-center bg-[var(--flame)] text-[10px] font-semibold">Custom</span>)}</div></li>)}
      {rewards.map((r) => <li key={r.id} className="border border-dashed border-[var(--truffle)] p-3"><b>{r.text}</b><br /><span className="text-muted-foreground">Streak reward, free. Added to your next order.</span></li>)}
    </ul>
    <div className="space-y-4"><label className="block"><span className="eyebrow">Your name</span><input value={name} onChange={(e) => setName(e.target.value)} className={field} /></label>
      <label className="block"><span className="eyebrow">WhatsApp number</span><input inputMode="tel" value={num} onChange={(e) => setNum(e.target.value)} className={field} /></label>
      <label className="block"><span className="eyebrow">Delivery</span><select value={place} onChange={(e) => setPlace(e.target.value)} className="mt-1 block h-11 w-full border border-border bg-card px-2">{PLACES.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</select></label>
      {pl.cts && <label className="block"><span className="eyebrow">Nearest CTS branch</span><input value={branch} onChange={(e) => setBranch(e.target.value)} placeholder="e.g. Limbe" className={field} /><span className="mt-1 block text-[12px] text-muted-foreground">CTS only. We agree the fee with you on WhatsApp.</span></label>}
      {short && <p role="alert" className="text-destructive">Delivery outside MUBAS and KUHES starts at {mk(MIN_DELIVERY)}. Add {mk(MIN_DELIVERY - total)} more, or choose a hand over.</p>}
      {hasCustom && <p className="text-[13px]">Your Legendary is a custom sticker. You send the picture on the order page after you order.</p>}
      <p className="t-section">Total {mk(total)}</p>
      <label className="flex gap-2"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />I agree to pay {mk(total)}, plus any delivery fee.</label>
      {err && <p role="alert" className="text-destructive">{err}</p>}<Btn className="w-full" disabled={!ok || busy} onClick={send}>{busy ? "Saving your order..." : "Send order on WhatsApp"}</Btn>{missing && <p className="text-[13px] text-muted-foreground">{missing}</p>}<PayRow /></div></div>}</Page>)
}
