import { toast } from "../components/Toast"
import { say } from "../lib/errors"
import { useState } from "react"
import { Page } from "../app/ui"
import { VoiceNote } from "../components/VoiceNote"
import { mk, SIZES } from "../data/sizes"
import { MIN_DELIVERY, PLACES, savedName, saveName, saveNumber, savedNumber } from "../lib/server"
import { orderMessage, waLink } from "../lib/wa"
import { MAX_UPLOAD, placeOrder, uploadFile } from "../lib/orders"
import { normalise } from "../lib/auth"
import { shrink } from "../lib/img"
const field = "block w-full border border-border bg-card p-3"
export default function Custom() {
  const [size, setSize] = useState("4 x 6"), [text, setText] = useState(""), [pic, setPic] = useState(""), [file, setFile] = useState<File | null>(null), [voice, setVoice] = useState<Blob | null>(null), [busy, setBusy] = useState(false), [err, setErr] = useState(""), [name, setName] = useState(savedName()), [num, setNum] = useState(savedNumber()), [place, setPlace] = useState(PLACES[0].id), [branch, setBranch] = useState("")
  const z = SIZES.find((x) => x.label === size)!, pl = PLACES.find((p) => p.id === place)!, short = pl.cts && z.custom! < MIN_DELIVERY, ok = !short && (!pl.cts || branch.trim().length > 1) && name.trim().length > 1 && !!normalise(num) && (!!file || !!voice || text.trim().length > 4)
  const missing = !file && !voice && text.trim().length < 5 ? "Add a picture, a voice note or a short description." : name.trim().length < 2 ? "Add your name." : !normalise(num) ? "Add a WhatsApp number like 0991 234 567." : pl.cts && branch.trim().length < 2 ? "Add your nearest CTS branch." : ""
  const send = async () => {
    const chat = window.open("", "_blank")
    setBusy(true); setErr("")
    try {
      saveNumber(num); saveName(name.trim())
      const o = await placeOrder({ buyer_name: name.trim(), buyer_phone: num, place, branch: pl.cts ? branch.trim() : "", items: { custom: { size, text: text.trim() } } }, true)
      // The order is saved even if a file fails; the order page lets them try again.
      let sent = 0
      try {
        if (file) { await uploadFile(o, file.size > MAX_UPLOAD ? await (await fetch(await shrink(file, 2400))).blob() : file); sent++ }
        if (voice) { await uploadFile(o, voice); sent++ }
      } catch (x) { toast(say(x), "info") }
      if (chat) chat.location.href = waLink(orderMessage(o) + (sent ? "\nFiles uploaded on the website: " + sent : ""))
      location.hash = "/order/" + o.id
    } catch (x) { chat?.close(); setErr(say(x)) }
    setBusy(false)
  }
  return (<Page title="Custom sticker" lead="Your own picture or idea, printed as a sticker. Nothing is printed until you have seen it and said yes." steps={["Send a picture, a description or a voice note.", "We show a preview on your order page.", "Approve it, pay, and we print it."]}><div className="max-w-[520px] space-y-4">
    <label className="block"><span className="eyebrow">Size</span><select value={size} onChange={(e) => setSize(e.target.value)} className={`${field} mt-1`}>{SIZES.filter((x) => x.custom).map((x) => <option key={x.label} value={x.label}>{x.label} cm, {mk(x.custom!)}</option>)}</select></label>
    <label className="block"><span className="eyebrow">Picture</span><input type="file" accept="image/jpeg,image/png,image/webp" className="mt-1 block" onChange={(e) => { const f = e.target.files?.[0] ?? null; setFile(f); setPic(f ? URL.createObjectURL(f) : "") }} /></label>
    {pic && <img src={pic} alt="Your picture" className="max-h-64 border border-border" />}
    <label className="block"><span className="eyebrow">Describe it</span><textarea rows={4} placeholder="Colours, text, style" value={text} onChange={(e) => setText(e.target.value)} className={`${field} mt-1`} /></label>
    <div><span className="eyebrow">Or say it</span><div className="mt-1"><VoiceNote onChange={setVoice} /></div></div>
    <label className="block"><span className="eyebrow">Your name</span><input value={name} onChange={(e) => setName(e.target.value)} className={`${field} mt-1 !p-0 h-11 px-3`} /></label>
    <label className="block"><span className="eyebrow">WhatsApp number</span><input inputMode="tel" value={num} onChange={(e) => setNum(e.target.value)} className={`${field} mt-1 !p-0 h-11 px-3`} /></label>
    <label className="block"><span className="eyebrow">Delivery</span><select value={place} onChange={(e) => setPlace(e.target.value)} className={`${field} mt-1`}>{PLACES.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</select></label>
    {pl.cts && <label className="block"><span className="eyebrow">Nearest CTS branch</span><input value={branch} onChange={(e) => setBranch(e.target.value)} className={`${field} mt-1`} /></label>}
    {short && <p role="alert" className="text-destructive">CTS delivery starts at {mk(MIN_DELIVERY)}. Choose a hand over or a bigger size.</p>}
    <p className="t-section">{mk(z.custom!)}</p>
    {err && <p role="alert" className="text-destructive">{err}</p>}
    <button disabled={!ok || busy} onClick={send} className="inline-flex h-11 items-center bg-primary px-5 font-semibold text-primary-foreground disabled:opacity-40">{busy ? "Sending..." : "Send on WhatsApp"}</button>{missing && <p className="text-[13px] text-muted-foreground">{missing}</p>}
    <p className="text-[12px] text-muted-foreground">Your picture and voice note are uploaded privately to us. WhatsApp then opens with your order.</p></div></Page>)
}
