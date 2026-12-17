import { useState } from "react"
import { Page } from "../app/ui"
import { VoiceNote } from "../components/VoiceNote"
import { mk, SIZES } from "../data/sizes"
import { digits, MIN_DELIVERY, newOrderId, PLACES, savedName, saveName, saveNumber, savedNumber, saveOrder } from "../lib/server"
import { waLink } from "../lib/wa"
const field = "block w-full border border-border bg-card p-3"
export default function Custom() {
  const [size, setSize] = useState("4 x 6"), [text, setText] = useState(""), [pic, setPic] = useState(""), [voice, setVoice] = useState(false), [name, setName] = useState(savedName()), [num, setNum] = useState(savedNumber()), [place, setPlace] = useState(PLACES[0].id), [branch, setBranch] = useState("")
  const z = SIZES.find((x) => x.label === size)!, pl = PLACES.find((p) => p.id === place)!, short = pl.cts && z.custom! < MIN_DELIVERY, ok = !short && (!pl.cts || branch.trim().length > 1) && name.trim().length > 1 && digits(num).length >= 9 && (!!pic || voice || text.trim().length > 4)
  const send = () => {
    const id = newOrderId(), line = `Custom sticker, ${size} cm`
    const message = `Order ${id}\n${line}. ${text}\n${pic ? "Picture attached below.\n" : ""}${voice ? "Voice note attached below.\n" : ""}Total: ${mk(z.custom!)}\nName: ${name}\nNumber: ${num}\nDelivery: ${pl.label}${pl.cts ? ", " + branch : ""}`
    window.open(waLink(message), "_blank")
    saveNumber(num); saveName(name.trim()); saveOrder({ id, message, lines: [line + (text ? `: ${text}` : "")], total: z.custom!, name: name.trim(), number: num, place: pl.label, branch: pl.cts ? branch.trim() : undefined, custom: { size, text, approval: "waiting" } }, true)
    location.hash = "/order/" + id
  }
  return (<Page title="Custom sticker" lead="Your own picture or idea, printed as a sticker. Nothing is printed until you have seen it and said yes." steps={["Send a picture, a description or a voice note.", "We show a preview on your order page.", "Approve it, pay, and we print it."]}><div className="max-w-[520px] space-y-4">
    <label className="block"><span className="eyebrow">Size</span><select value={size} onChange={(e) => setSize(e.target.value)} className={`${field} mt-1`}>{SIZES.filter((x) => x.custom).map((x) => <option key={x.label} value={x.label}>{x.label} cm, {mk(x.custom!)}</option>)}</select></label>
    <label className="block"><span className="eyebrow">Picture</span><input type="file" accept="image/*" className="mt-1 block" onChange={(e) => { const f = e.target.files?.[0]; setPic(f ? URL.createObjectURL(f) : "") }} /></label>
    {pic && <img src={pic} alt="Your picture" className="max-h-64 border border-border" />}
    <label className="block"><span className="eyebrow">Describe it</span><textarea rows={4} placeholder="Colours, text, style" value={text} onChange={(e) => setText(e.target.value)} className={`${field} mt-1`} /></label>
    <div><span className="eyebrow">Or say it</span><div className="mt-1"><VoiceNote onChange={setVoice} /></div></div>
    <label className="block"><span className="eyebrow">Your name</span><input value={name} onChange={(e) => setName(e.target.value)} className={`${field} mt-1 !p-0 h-11 px-3`} /></label>
    <label className="block"><span className="eyebrow">WhatsApp number</span><input inputMode="tel" value={num} onChange={(e) => setNum(e.target.value)} className={`${field} mt-1 !p-0 h-11 px-3`} /></label>
    <label className="block"><span className="eyebrow">Delivery</span><select value={place} onChange={(e) => setPlace(e.target.value)} className={`${field} mt-1`}>{PLACES.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</select></label>
    {pl.cts && <label className="block"><span className="eyebrow">Nearest CTS branch</span><input value={branch} onChange={(e) => setBranch(e.target.value)} className={`${field} mt-1`} /></label>}
    {short && <p role="alert" className="text-destructive">CTS delivery starts at {mk(MIN_DELIVERY)}. Choose a hand over or a bigger size.</p>}
    <p className="t-section">{mk(z.custom!)}</p>
    <button disabled={!ok} onClick={send} className="inline-flex h-11 items-center bg-primary px-5 font-semibold text-primary-foreground disabled:opacity-40">Send on WhatsApp</button>
    <p className="text-[12px] text-muted-foreground">WhatsApp opens with your order. Attach your picture and voice note in the chat; they cannot travel inside the link.</p></div></Page>)
}
