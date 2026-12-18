import { useEffect, useState } from "react"
import { live } from "../lib/supabase"
import { loadInsights, loadWall, type Count, type Insights, type WallRow } from "../lib/insights"
import { findSticker } from "../lib/catalog"

// Overview first, zoom later. Rankings and counts only: nothing here says who liked or added what.
const Card = ({ label, top, unit }: { label: string; top?: Count; unit: string }) => (<div className="border border-border p-4"><p className="eyebrow">{label}</p>
  {top ? <><p className="t-section mt-1">{top.name}</p><p className="text-muted-foreground">{top.n} {unit}</p></> : <p className="mt-1 text-muted-foreground">No data yet</p>}</div>)
function Ranking({ title, rows, unit, all }: { title: string; rows: Count[]; unit: string; all: boolean }) {
  const list = rows.slice(0, all ? 10 : 5), max = Math.max(1, ...list.map((r) => r.n))
  return (<section className="border border-border p-4"><h3 className="t-card">{title}</h3>
    {!list.length ? <p className="mt-2 text-muted-foreground">Nothing counted yet.</p> : <ol className="mt-3 space-y-2">{list.map((r, k) => <li key={r.name}>
      <div className="flex justify-between gap-3"><span><b className="mono mr-2 text-muted-foreground">{k + 1}</b>{r.name}</span><span className="mono">{r.n}<span className="sr-only"> {unit}</span></span></div>
      <div aria-hidden="true" className="mt-1 h-1.5 bg-muted"><div className="h-1.5 bg-accent" style={{ width: `${(r.n / max) * 100}%` }} /></div></li>)}</ol>}</section>)
}

// The picture ranking: stickers as pictures, most liked first. The number is how many people, never who.
function Wall() {
  const [rows, setRows] = useState<WallRow[] | null>(null), [err, setErr] = useState(""), [all, setAll] = useState(false)
  useEffect(() => { loadWall().then(setRows, (x) => setErr((x as Error).message)) }, [])
  if (err) return <p role="alert" className="text-destructive">{err}</p>
  if (!rows) return <p role="status">Loading pictures...</p>
  const shown = (all ? rows : rows.slice(0, 12)).map((r) => ({ r, s: findSticker(r.id) })).filter((x) => x.s)
  return (<section aria-label="Stickers ranked by likes"><h3 className="t-card">Stickers ranked by likes</h3>
    <p className="text-muted-foreground">Most liked first. The number is how many people liked it. Order more of the first ones.</p>
    <ol className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">{shown.map(({ r, s }, k) => <li key={r.id} className="relative"><div className="scard !p-1"><span className="scard-img"><img src={s!.src} alt={s!.name} loading="lazy" /></span>
      <b className="mono absolute left-1.5 top-1.5 bg-background px-1.5 text-[12px]">{k + 1}</b>
      <span className="mt-1 flex items-center justify-between gap-1 px-1 text-[13px] font-semibold"><span aria-label={`${r.likes} likes`}>♥ {r.likes}</span><span className="font-normal text-muted-foreground" aria-label={`${r.adds} added to cart`}>+{r.adds}</span></span></div></li>)}</ol>
    {rows.length > 12 && <button className="mt-3 inline-flex min-h-11 items-center font-semibold text-accent underline" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Show top 12" : `Show all ${rows.length}`}</button>}</section>)
}
export function InsightsTab() {
  const [d, setD] = useState<Insights | null>(null), [err, setErr] = useState(""), [all, setAll] = useState(false)
  useEffect(() => { if (live) loadInsights().then(setD, (x) => setErr((x as Error).message)) }, [])
  if (!live) return <p>Insights need the database. See SETUP.md.</p>
  if (err) return <p role="alert" className="text-destructive">{err}</p>
  if (!d) return <p role="status">Loading...</p>
  return (<div className="space-y-6"><p className="text-muted-foreground">Counts only. Nobody is named: you see what is popular, not who liked it.</p>
    <Wall />
    <div className="grid gap-3 sm:grid-cols-3"><Card label="Most liked anime" top={d.anime_liked[0]} unit="likes" /><Card label="Most added sticker" top={d.stickers_added[0]} unit="adds to cart" /><Card label="Most viewed collection" top={d.collections_viewed[0]} unit="opens" /></div>
    <button className="inline-flex min-h-11 items-center font-semibold text-accent underline" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Show top 5" : "Show top 10 for each"}</button>
    <div className="grid gap-4 md:grid-cols-2"><Ranking title="Anime by likes" rows={d.anime_liked} unit="likes" all={all} /><Ranking title="Stickers added to cart" rows={d.stickers_added} unit="adds" all={all} />
      <Ranking title="Collections by views" rows={d.collections_viewed} unit="opens" all={all} /><Ranking title="Stickers by likes" rows={d.stickers_liked} unit="likes" all={all} /></div></div>)
}
