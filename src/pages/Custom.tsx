import { useState } from "react"
import { Page } from "../app/ui"
import { VoiceNote } from "../components/VoiceNote"
import { mk, SIZES } from "../data/sizes"
import { digits, newOrderId, saveNumber, savedNumber, saveOrder } from "../lib/server"
const field = "block w-full border border-border bg-card p-3"
export default function Custom() {
  const [size, setSize] = useState("4 x 6"), [text, setText] = useState(""), [pic, setPic] = useState(""), [voice, setVoice] = useState(false), [name, setName] = useState(""), [num, setNum] = useState(savedNumber())
  const z = SIZES.find((x) => x.label === size)!, ok = name.trim().length > 1 && digits(num).length >= 9 && (!!pic || voice || text.trim().length > 4)
  const send = () => {
    const id = newOrderId(), line = `Custom sticker, ${size} cm`
    window.open("https://wa.me/?text=" + encodeURIComponent(`Order ${id}\n${line}. ${text}\n${pic ? "Picture attached below.\n" : ""}${voice ? "Voice note attached below.\n" : ""}Total: ${mk(z.custom!)}\nName: ${name}\nNumber: ${num}`), "_blank")
    saveNumber(num); saveOrder({ id, lines: [line + (text ? `: ${text}` : "")], total: z.custom!, name: name.trim(), number: num, place: "Hand over at MUBAS", custom: { size, text, approval: "waiting" } }, true)
    location.hash = "/order/" + id
  }
  return (<Page title="Custom sticker" lead="Tell us what you want. We send a preview first. We print after you approve it and pay."><div className="max-w-[520px] space-y-4">
    <label className="block"><span className="eyebrow">Size</span><select value={size} onChange={(e) => setSize(e.target.value)} className={`${field} mt-1`}>{SIZES.filter((x) => x.custom).map((x) => <option key={x.label} value={x.label}>{x.label} cm, {mk(x.custom!)}</option>)}</select></label>
    <label className="block"><span className="eyebrow">Picture</span><input type="file" accept="image/*" className="mt-1 block" onChange={(e) => { const f = e.target.files?.[0]; setPic(f ? URL.createObjectURL(f) : "") }} /></label>
    {pic && <img src={pic} alt="Your picture" className="max-h-64 border border-border" />}
    <label className="block"><span className="eyebrow">Describe it</span><textarea rows={4} placeholder="Colours, text, style" value={text} onChange={(e) => setText(e.target.value)} className={`${field} mt-1`} /></label>
    <div><span className="eyebrow">Or say it</span><div className="mt-1"><VoiceNote onChange={setVoice} /></div></div>
    <label className="block"><span className="eyebrow">Your name</span><input value={name} onChange={(e) => setName(e.target.value)} className={`${field} mt-1 !p-0 h-11 px-3`} /></label>
    <label className="block"><span className="eyebrow">WhatsApp number</span><input inputMode="tel" value={num} onChange={(e) => setNum(e.target.value)} className={`${field} mt-1 !p-0 h-11 px-3`} /></label>
    <p className="t-section">{mk(z.custom!)}</p>
    <button disabled={!ok} onClick={send} className="inline-flex h-11 items-center bg-primary px-5 font-semibold text-primary-foreground disabled:opacity-40">Send on WhatsApp</button>
    <p className="text-[12px] text-muted-foreground">WhatsApp opens with your order. Attach your picture and voice note in the chat; they cannot travel inside the link.</p></div></Page>)
}
