import { useEffect, useMemo, useState } from "react"
import { live } from "../lib/supabase"
import { loadInsights, loadTasteBoard, loadWall, type Count, type Insights, type Ranked, type TasteBoard, type WallRow } from "../lib/insights"
import { findSticker } from "../lib/catalog"
import { cx } from "../lib/cx"

// Overview first, zoom later. Rankings and counts only: nothing here says who liked, ordered or picked what.
const Card = ({ label, top, unit }: { label: string; top?: Count; unit: string }) => (<div className="border border-border p-4"><p className="eyebrow">{label}</p>
  {top ? <><p className="t-section mt-1">{top.name}</p><p className="text-muted-foreground">{top.n} {unit}</p></> : <p className="mt-1 text-muted-foreground">No data yet</p>}</div>)
const Stat = ({ label, value, note }: { label: string; value: string | number; note?: string }) => (<div className="border border-border p-4"><p className="eyebrow">{label}</p><p className="t-section mt-1">{value}</p>{note && <p className="text-muted-foreground">{note}</p>}</div>)
function Ranking({ title, rows, unit, all }: { title: string; rows: Count[]; unit: string; all: boolean }) {
  const list = rows.slice(0, all ? 10 : 5), max = Math.max(1, ...list.map((r) => r.n))
  return (<section className="border border-border p-4"><h3 className="t-card">{title}</h3>
    {!list.length ? <p className="mt-2 text-muted-foreground">Nothing counted yet.</p> : <ol className="mt-3 space-y-2">{list.map((r, k) => <li key={r.name}>
      <div className="flex justify-between gap-3"><span><b className="mono mr-2 text-muted-foreground">{k + 1}</b>{r.name}</span><span className="mono">{r.n}<span className="sr-only"> {unit}</span></span></div>
      <div aria-hidden="true" className="mt-1 h-1.5 bg-muted"><div className="h-1.5 bg-accent" style={{ width: `${(r.n / max) * 100}%` }} /></div></li>)}</ol>}</section>)
}
// A spreadsheet file of a list. A name that starts with = + - or @ is made safe so a spreadsheet never runs it as a formula.
function download(file: string, head: string[], rows: (string | number)[][]) {
  const cell = (v: string | number) => { const t = String(v); return `"${(/^[=+\-@]/.test(t) ? "'" + t : t).replace(/"/g, '""')}"` }
  const a = document.createElement("a")
  a.href = URL.createObjectURL(new Blob([[head, ...rows].map((r) => r.map(cell).join(",")).join("\n")], { type: "text/csv" })); a.download = file; a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
const Bar = ({ v, max }: { v: number; max: number }) => <div aria-hidden="true" className="mt-1 h-1.5 bg-muted"><div className="h-1.5 bg-accent" style={{ width: `${(v / Math.max(1, max)) * 100}%` }} /></div>

// ---- Stickers: pictures ranked. Pick what to rank by.
type Sort = "likes" | "orders" | "adds"
const SORTS: [Sort, string][] = [["likes", "Most liked"], ["orders", "Most ordered"], ["adds", "Most added to cart"]]
function Wall() {
  const [rows, setRows] = useState<WallRow[] | null>(null), [err, setErr] = useState(""), [all, setAll] = useState(false), [sort, setSort] = useState<Sort>("likes")
  useEffect(() => { loadWall().then(setRows, (x) => setErr((x as Error).message)) }, [])
  const sorted = useMemo(() => [...(rows ?? [])].sort((a, b) => b[sort] - a[sort] || b.likes - a.likes || b.orders - a.orders || b.adds - a.adds), [rows, sort])
  if (err) return <p role="alert" className="text-destructive">{err}</p>
  if (!rows) return <p role="status">Loading pictures...</p>
  const shown = (all ? sorted : sorted.slice(0, 12)).map((r) => ({ r, s: findSticker(r.id) })).filter((x) => x.s)
  const stat = (k: Sort) => (k === sort ? "font-bold" : "text-muted-foreground")
  return (<section aria-label="Stickers ranked"><h3 className="t-card">Stickers ranked</h3>
    <p className="text-muted-foreground">The numbers are how many people, never who. Order more of the first ones.</p>
    <div className="mt-3 flex flex-wrap gap-2">{SORTS.map(([k, l]) => <button key={k} aria-pressed={sort === k} onClick={() => setSort(k)} className={cx("h-11 border px-3 font-semibold", sort === k ? "border-transparent bg-primary text-primary-foreground" : "border-border bg-card")}>{l}</button>)}</div>
    <ol className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">{shown.map(({ r, s }, k) => <li key={r.id} className="relative"><div className="scard !p-1"><span className="scard-img"><img src={s!.src} alt={s!.name} loading="lazy" /></span>
      <b className="mono absolute left-1.5 top-1.5 bg-background px-1.5 text-[12px]">{k + 1}</b>
      <span className="mt-1 grid gap-0.5 px-1 text-[12px] leading-tight"><span className={stat("likes")}>♥ {r.likes} liked</span><span className={stat("orders")}>{r.orders} ordered</span><span className={stat("adds")}>{r.adds} added</span></span></div></li>)}</ol>
    {rows.length > 12 && <button className="mt-3 inline-flex min-h-11 items-center font-semibold text-accent underline" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Show top 12" : `Show all ${rows.length}`}</button>}</section>)
}

// ---- Onboarding: what people told us in Pick your style. Full lists, a search box, and a file you can open in a spreadsheet.
const FEW = 15
function Rows<T extends { name: string }>({ title, note, rows, head, cells, file, csv, bar }: { title: string; note: string; rows: T[]; head: string[]; cells: (r: T) => (string | number)[]; file: string; csv: (r: T) => (string | number)[]; bar: (r: T) => number }) {
  const [q, setQ] = useState(""), [all, setAll] = useState(false), n = q.trim().toLowerCase()
  const hits = rows.map((r, k) => ({ r, k })).filter((x) => !n || x.r.name.toLowerCase().includes(n)), shown = all || n ? hits : hits.slice(0, FEW), max = Math.max(1, ...rows.map(bar))
  return (<section className="border border-border p-4"><div className="flex flex-wrap items-start justify-between gap-2"><div><h3 className="t-card">{title} <span className="font-normal text-muted-foreground">· {rows.length}</span></h3><p className="text-muted-foreground">{note}</p></div>
    <button className="inline-flex min-h-11 items-center font-semibold text-accent underline" onClick={() => download(file, ["Rank", ...head], rows.map((r, k) => [k + 1, r.name, ...csv(r)]))}>Download for a spreadsheet</button></div>
    <input type="search" aria-label={`Search ${title}`} placeholder="Search a title" value={q} onChange={(e) => setQ(e.target.value)} className="mt-2 h-11 w-full border border-border bg-card px-3" />
    {!rows.length ? <p className="mt-3 text-muted-foreground">Nothing counted yet.</p> : !shown.length ? <p className="mt-3 text-muted-foreground">No title matches that.</p> :
      <div className="mt-3 overflow-x-auto"><table className="w-full text-left text-[14px]"><thead><tr className="text-muted-foreground"><th className="w-10 py-1 pr-2 font-normal">#</th><th className="py-1 pr-2 font-normal">Anime</th>{head.map((h) => <th key={h} className="py-1 pl-2 text-right font-normal">{h}</th>)}</tr></thead>
        <tbody>{shown.map(({ r, k }) => <tr key={r.name} className="border-t border-border align-top"><td className="mono py-2 pr-2 text-muted-foreground">{k + 1}</td><td className="py-2 pr-2 font-semibold">{r.name}<Bar v={bar(r)} max={max} /></td>{cells(r).map((c, j) => <td key={j} className="mono py-2 pl-2 text-right">{c}</td>)}</tr>)}</tbody></table></div>}
    {!n && rows.length > FEW && <button className="mt-3 inline-flex min-h-11 items-center font-semibold text-accent underline" aria-expanded={all} onClick={() => setAll(!all)}>{all ? `Show top ${FEW}` : `Show the entire list (${rows.length})`}</button>}</section>)
}
function Onboarding() {
  const [d, setD] = useState<TasteBoard | null>(null), [err, setErr] = useState("")
  useEffect(() => { loadTasteBoard().then(setD, (x) => setErr((x as Error).message)) }, [])
  if (err) return <p role="alert" className="text-destructive">{err}</p>
  if (!d) return <p role="status">Loading...</p>
  if (!d.people) return <p className="border border-dashed border-border p-4">Nobody has finished Pick your style since this was switched on. People appear here, without names, once they finish it or change their interests.</p>
  const pct = (n: number) => `${Math.round((n / d.people) * 100)}%`
  return (<div className="space-y-6"><p className="text-muted-foreground">What people chose in Pick your style, not what they bought. Counts only: nobody is named.</p>
    <div className="grid gap-3 sm:grid-cols-4"><Stat label="Finished onboarding" value={d.people} note="people" /><Stat label="Picked anime" value={d.anime_people} note={`${pct(d.anime_people)} of them`} />
      <Card label="Top favourite" top={d.ranked[0] && { name: d.ranked[0].name, n: d.ranked[0].points }} unit="points" /><Card label="Most watched" top={d.watched[0]} unit="people" /></div>
    <section className="border border-border p-4"><h3 className="t-card">Topics picked</h3><ol className="mt-3 space-y-2">{d.topics.map((t) => <li key={t.name}><div className="flex justify-between gap-3"><span>{t.name}</span><span className="mono">{t.n} · {pct(t.n)}</span></div><Bar v={t.n} max={d.people} /></li>)}{!d.topics.length && <li className="text-muted-foreground">Nobody picked a topic yet.</li>}</ol></section>
    <Rows<Ranked> title="Favourite anime, ranked" note="Points: 10 for a favourite in 1st place, 9 for 2nd, down to 1 for 10th or lower. Highest first." rows={d.ranked} head={["People", "#1 picks", "Top 3", "Points"]} cells={(r) => [r.n, r.first, r.top3, r.points]} csv={(r) => [r.n, r.first, r.top3, r.points]} file="favourite-anime.csv" bar={(r) => r.points} />
    <Rows<Count> title="Anime watched" note="Everything people ticked as watched. Most watched first." rows={d.watched} head={["People", "Of all"]} cells={(r) => [r.n, pct(r.n)]} csv={(r) => [r.n, pct(r.n)]} file="watched-anime.csv" bar={(r) => r.n} /></div>)
}

// ---- Shop activity: the earlier rankings (likes by anime, adds, views).
function Activity() {
  const [d, setD] = useState<Insights | null>(null), [err, setErr] = useState(""), [all, setAll] = useState(false)
  useEffect(() => { loadInsights().then(setD, (x) => setErr((x as Error).message)) }, [])
  if (err) return <p role="alert" className="text-destructive">{err}</p>
  if (!d) return <p role="status">Loading...</p>
  return (<div className="space-y-6"><div className="grid gap-3 sm:grid-cols-3"><Card label="Most liked anime" top={d.anime_liked[0]} unit="likes" /><Card label="Most added sticker" top={d.stickers_added[0]} unit="adds to cart" /><Card label="Most viewed collection" top={d.collections_viewed[0]} unit="opens" /></div>
    <button className="inline-flex min-h-11 items-center font-semibold text-accent underline" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Show top 5" : "Show top 10 for each"}</button>
    <div className="grid gap-4 md:grid-cols-2"><Ranking title="Anime by likes" rows={d.anime_liked} unit="likes" all={all} /><Ranking title="Stickers added to cart" rows={d.stickers_added} unit="adds" all={all} />
      <Ranking title="Collections by views" rows={d.collections_viewed} unit="opens" all={all} /><Ranking title="Stickers by likes" rows={d.stickers_liked} unit="likes" all={all} /></div></div>)
}

const VIEWS = [["stickers", "Stickers"], ["onboarding", "Onboarding"], ["activity", "Shop activity"]] as const
export function InsightsTab() {
  const [view, setView] = useState<(typeof VIEWS)[number][0]>("stickers")
  if (!live) return <p>Insights need the database. See SETUP.md.</p>
  return (<div className="space-y-6"><div className="flex flex-wrap gap-2">{VIEWS.map(([k, l]) => <button key={k} aria-pressed={view === k} onClick={() => setView(k)} className={cx("h-11 border px-4 font-semibold", view === k ? "border-transparent bg-accent text-accent-foreground" : "border-border bg-card")}>{l}</button>)}</div>
    {view === "stickers" ? <Wall /> : view === "onboarding" ? <Onboarding /> : <Activity />}</div>)
}
