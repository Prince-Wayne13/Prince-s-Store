import { Page } from "../app/ui"
import { findSticker } from "../lib/catalog"
import { likeShare, getShares, useTick } from "../lib/server"
export default function Board() {
  useTick(); const all = getShares()
  return (<Page title="Pulls board" lead="Packs that buyers opened and chose to show off. Like your favourites, or share yours from the Packs page.">{!all.length ? <p>Nothing shared yet. <a href="#/packs" className="font-semibold text-accent underline">Open a pack</a></p> :
    <ul className="grid gap-4 md:grid-cols-2">{all.map((p) => <li key={p.id} className="border border-border p-4">
      <div className="flex flex-wrap gap-2">{p.ids.map((id) => { const s = findSticker(id); return s ? <div key={id} className={`r-${s.tier} pcard !h-20 !w-14`}><img src={s.src} alt={s.name} /></div> : <span key={id} className="grid h-20 w-14 place-items-center bg-[var(--flame)] text-[10px] font-semibold text-[var(--deep)]">Custom</span> })}</div>
      <button aria-pressed={p.liked} onClick={() => likeShare(p.id)} className="mt-3 h-11 font-semibold">{p.liked ? "♥ Liked" : "♡ Like"}</button></li>)}</ul>}</Page>)
}
