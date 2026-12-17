import { useState } from "react"
import { Page } from "../app/ui"
import { SIZES } from "../data/stickers"
export default function Custom() {
  const [size, setSize] = useState(SIZES[0]), [text, setText] = useState(""), [pic, setPic] = useState("")
  const field = "block w-full border border-border bg-card p-3"
  return (<Page title="Custom sticker" lead="Attach your picture in the WhatsApp chat after it opens."><div className="max-w-[480px] space-y-4">
    <select aria-label="Size" value={size} onChange={(e) => setSize(e.target.value)} className={field}>{SIZES.map((x) => <option key={x}>{x}</option>)}</select>
    <input type="file" accept="image/*" aria-label="Picture" onChange={(e) => { const f = e.target.files?.[0]; setPic(f ? URL.createObjectURL(f) : "") }} />
    {pic && <img src={pic} alt="Your picture" className="max-h-64" />}
    <textarea aria-label="Description" placeholder="Describe your sticker" rows={4} value={text} onChange={(e) => setText(e.target.value)} className={field} />
    <a target="_blank" rel="noreferrer" className="inline-block bg-primary px-5 py-3 font-semibold text-primary-foreground" href={`https://wa.me/?text=${encodeURIComponent(`Custom sticker, ${size}. ${text}`)}`}>Send on WhatsApp</a></div></Page>)
}
