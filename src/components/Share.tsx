import { useState } from "react"
import type { Sticker } from "../data/stickers"
import { Icon } from "../ui/icons"
import { toast } from "./Toast"

// Phones open their own share menu, which lists the apps on that phone. Where there is none, we list a few.
export function Share({ s, className = "" }: { s: Sticker; className?: string }) {
  const [open, setOpen] = useState(false)
  const url = `${location.origin}${location.pathname}#/shop?s=${s.id}`, u = encodeURIComponent(url), t = encodeURIComponent(s.name)
  const places = [["WhatsApp", `https://wa.me/?text=${t}%20${u}`], ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${u}`], ["X", `https://twitter.com/intent/tweet?text=${t}&url=${u}`], ["Telegram", `https://t.me/share/url?url=${u}&text=${t}`]]
  const press = () => { if (navigator.share) navigator.share({ title: s.name, url }).catch(() => {}); else setOpen(!open) }
  return (<div className="relative">
    <button className={className || "grid size-11 place-items-center"} aria-label="Share" title="Share" aria-expanded={open} onClick={press}><Icon name="share" size={20} /></button>
    {open && <div className="share-menu">{places.map(([name, href]) => <a key={name} href={href} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>{name}</a>)}
      <button onClick={() => { setOpen(false); navigator.clipboard.writeText(url).then(() => toast("Link copied"), () => toast("Could not copy", "info")) }}>Copy link</button></div>}
  </div>)
}
