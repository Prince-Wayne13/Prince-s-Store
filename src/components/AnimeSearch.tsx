import { useMemo, useState } from "react"
import { searchIn } from "../data/anime"
import { allAnime } from "../lib/catalog"
import { requestAnime, getAnimeRequests } from "../lib/server"
import { cx } from "../lib/cx"
// Search box plus tappable titles, famous first. `ordered` numbers the picks (for the ranking step).
export function AnimeSearch({ selected, onToggle, ordered = false, placeholder = "Search anime" }: { selected: string[]; onToggle: (name: string) => void; ordered?: boolean; placeholder?: string }) {
  const [q, setQ] = useState(""), [more, setMore] = useState(1), [asked, setAsked] = useState("")
  const list = useMemo(() => allAnime(), [])
  const hits = searchIn(list, q, 24 * more + 1), shown = hits.slice(0, 24 * more)
  const requested = (n: string) => asked === n || getAnimeRequests().some((r) => r.name.toLowerCase() === n.toLowerCase())
  return (<div>
    <input type="search" aria-label="Search anime" placeholder={placeholder} value={q} onChange={(e) => { setQ(e.target.value); setMore(1) }} className="block h-11 w-full border border-border bg-card px-3 text-[16px]" />
    <ul className="mt-3 flex flex-wrap gap-2">{shown.map((a) => { const at = selected.indexOf(a.name), on = at >= 0
      return <li key={a.name}><button aria-pressed={on} onClick={() => onToggle(a.name)} className={cx("min-h-11 rounded-ctl border px-3 text-left text-[14px] font-semibold", on ? "border-primary bg-primary text-primary-foreground" : "border-foreground/50 hover:bg-muted")}>{ordered && on ? `${at + 1}. ` : on ? "✓ " : ""}{a.name}</button></li> })}</ul>
    {hits.length > shown.length && <button onClick={() => setMore(more + 1)} className="mt-3 h-11 font-semibold underline">Show more</button>}
    {!hits.length && q.trim().length > 1 && <div className="mt-3 border border-dashed border-border p-4"><p>No anime called "{q.trim()}" in the list.</p>
      {requested(q.trim()) ? <p className="mt-2 font-semibold">Requested. We will add it.</p> : <button onClick={() => { requestAnime(q); setAsked(q.trim()) }} className="mt-2 h-11 font-semibold text-accent underline">Ask us to add "{q.trim()}"</button>}</div>}
  </div>)
}
