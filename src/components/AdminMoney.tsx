import { say } from "../lib/errors"
import { useEffect, useState, type FormEvent, type ReactNode } from "react"
import { Btn } from "../app/ui"
import { mk } from "../data/sizes"
import { fmtDate } from "../lib/cx"
import { add, cashBook, CATEGORIES, closeMonth, load, malawiDay, markPayout, remove, type Data, type Period } from "../lib/money"

const box = "h-11 rounded-ctl border border-border bg-card px-3"
const VIEWS = ["Overview", "Expenses", "Sales", "Visitors", "Profit split"] as const
const PERIODS: [Period, string][] = [["day", "Today"], ["month", "This month"], ["all", "All time"]]
type Act = (f: () => Promise<unknown>) => Promise<boolean>

const Card = ({ title, note, children }: { title: string; note?: string; children: ReactNode }) =>
  <section className="rounded-ctl border border-border bg-card p-5"><h2 className="t-section">{title}</h2>{note && <p className="text-[13px] text-muted-foreground">{note}</p>}<div className="mt-3">{children}</div></section>
const Rows = ({ rows, empty = "Nothing yet." }: { rows: [ReactNode, ReactNode, boolean?][]; empty?: string }) => !rows.length ? <p className="text-muted-foreground">{empty}</p> :
  <ul className="divide-y divide-border">{rows.map(([k, v, strong], i) => <li key={i} className={`flex items-center justify-between gap-3 py-2 ${strong ? "font-semibold" : ""}`}><span>{k}</span><span className="flex items-center gap-3 tabular-nums">{v}</span></li>)}</ul>
const Del = ({ on }: { on: () => void }) => <button className="text-[13px] underline" onClick={() => { if (confirm("Remove this?")) on() }}>Remove</button>

export function AdminMoney() {
  const [view, setView] = useState<(typeof VIEWS)[number]>("Overview"), [period, setPeriod] = useState<Period>("month")
  const [d, setD] = useState<Data | null>(null), [msg, setMsg] = useState("")
  const refresh = () => load(period).then((x) => { setD(x); setMsg("") }, (x) => setMsg(say(x)))
  useEffect(() => { setD(null); refresh() }, [period])
  const act: Act = async (f) => { try { await f(); await refresh(); return true } catch (x) { setMsg(say(x)); return false } }
  const download = () => act(async () => {
    const url = URL.createObjectURL(new Blob([await cashBook()], { type: "text/csv" })), a = document.createElement("a")
    a.href = url; a.download = "cash-book.csv"; a.click(); URL.revokeObjectURL(url)
  })
  return (<div className="max-w-[860px] space-y-4">
    <div role="tablist" className="flex gap-1 overflow-x-auto border-b border-border">{VIEWS.map((v) => <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)} className={`whitespace-nowrap border-b-2 px-4 py-2 font-semibold ${view === v ? "border-primary" : "border-transparent text-muted-foreground"}`}>{v}</button>)}</div>
    <div className="flex flex-wrap items-center gap-2">{view !== "Profit split" && <select aria-label="Period" value={period} onChange={(e) => setPeriod(e.target.value as Period)} className={box}>{PERIODS.map(([p, l]) => <option key={p} value={p}>{l}</option>)}</select>}
      <Btn variant="secondary" className="ml-auto" onClick={download}>Download cash book</Btn></div>
    {msg && <p role="alert" className="text-destructive">{msg}</p>}
    {!d ? (!msg && <p>Loading...</p>) : view === "Overview" ? <Overview d={d} /> : view === "Expenses" ? <Expenses d={d} act={act} /> : view === "Sales" ? <Sales d={d} /> : view === "Visitors" ? <Visitors d={d} /> : <Split d={d} act={act} />}
  </div>)
}

function Overview({ d: { sum, rep } }: { d: Data }) {
  const received = sum.received - sum.refunded, spent = sum.spent.reduce((n: number, x: any) => n + x.total, 0), profit = received - spent, b = rep.balance
  return (<div className="space-y-4">
    <dl className="grid grid-cols-3 gap-3">{([["Money in", received], ["Money out", spent], ["Profit", profit]] as const).map(([k, v]) => <div key={k} className="rounded-ctl border border-border bg-card p-4"><dt className="eyebrow">{k}</dt><dd className={`mt-1 text-[20px] font-semibold ${v < 0 ? "text-destructive" : ""}`}>{mk(v)}</dd></div>)}</dl>
    <div className="grid gap-4 md:grid-cols-2">
      <Card title="Profit and loss" note="Counts money when you record it as paid.">
        <Rows rows={[["Money received, less refunds", mk(received)], ...sum.spent.map((x: any) => [`Less ${x.category.toLowerCase()}`, mk(x.total)] as [string, string]), ["Profit", mk(profit), true]]} />
        <p className="mt-2 text-[13px] text-muted-foreground">Includes delivery fees. Record what you pay CTS as a Delivery expense.</p></Card>
      <Card title="Balance sheet" note="As of today, whatever period is chosen. Stock is not valued.">
        <Rows rows={[["Cash you should have", mk(b.cash), true], ["Paid, not yet delivered", mk(b.undelivered)], ["Owed to partners", mk(b.partners)], ["Left for the business", mk(b.cash - b.undelivered - b.partners), true]]} /></Card>
    </div></div>)
}

function Expenses({ d, act }: { d: Data; act: Act }) {
  const [cat, setCat] = useState<string>(CATEGORIES[0]), [amount, setAmount] = useState(""), [note, setNote] = useState(""), [date, setDate] = useState(malawiDay()), [monthly, setMonthly] = useState(false), [busy, setBusy] = useState(false)
  const save = async (e: FormEvent) => {
    e.preventDefault(); const n = Math.round(Number(amount))
    if (!(n > 0) || !date) return
    setBusy(true)
    const row = { category: cat, amount: n, note: note.trim() }
    if (await act(() => monthly ? add("monthly_costs", { ...row, day: Number(date.slice(8)), next_on: date }) : add("expenses", { ...row, spent_on: date }))) { setAmount(""); setNote("") }
    setBusy(false)
  }
  return (<div className="space-y-4">
    <Card title="Add an expense">
      <form onSubmit={save} className="grid gap-2 sm:grid-cols-2">
        <select aria-label="Category" value={cat} onChange={(e) => setCat(e.target.value)} className={box}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        <input aria-label="Amount in kwacha" type="number" min={1} required placeholder="Amount (MK)" value={amount} onChange={(e) => setAmount(e.target.value)} className={box} />
        <input aria-label={monthly ? "First payment date" : "Date spent"} type="date" required value={date} max={monthly ? undefined : malawiDay()} onChange={(e) => setDate(e.target.value)} className={box} />
        <input aria-label="Note" placeholder="What for (optional)" maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} className={box} />
        <label className="flex items-center gap-2"><input type="checkbox" checked={monthly} onChange={(e) => setMonthly(e.target.checked)} />Repeats every month</label>
        <Btn type="submit" disabled={busy}>Add</Btn></form></Card>
    <Card title="Monthly costs" note="Added to expenses on their date, when you open this screen. Removing one stops future entries.">
      <Rows rows={d.monthly.map((x: any) => [`${x.category}${x.note ? `, ${x.note}` : ""} (next ${fmtDate(x.next_on)})`, <>{mk(x.amount)}<Del on={() => act(() => remove("monthly_costs", x.id))} /></>])} /></Card>
    <Card title="Latest expenses">
      <Rows rows={d.expenses.map((x: any) => [`${fmtDate(x.spent_on)}: ${x.category}${x.note ? `, ${x.note}` : ""}`, <>{mk(x.amount)}<Del on={() => act(() => remove("expenses", x.id))} /></>])} /></Card>
  </div>)
}

function Sales({ d: { sum, rep } }: { d: Data }) {
  const list = (l: any[]): [ReactNode, ReactNode][] => l.map((x) => [x.k, x.n])
  return (<div className="grid gap-4 md:grid-cols-2">
    <Card title="Orders by status" note="Orders made in this period."><Rows rows={sum.orders.map((o: any) => [`${o.status} (${o.n})`, mk(o.total)])} /></Card>
    <Card title="Delivery places" note={`Delivery fees on paid orders: ${mk(rep.fees)}`}><Rows rows={sum.places.map((p: any) => [`${p.place}${p.branch ? `, ${p.branch}` : ""}`, p.n])} /></Card>
    <Card title="Best sellers" note="Stickers on paid orders."><Rows rows={list(rep.stickers.slice(0, 10))} /></Card>
    <Card title="Slowest sellers"><Rows rows={list(rep.stickers.slice(10).slice(-5).reverse())} empty="Shown once more than 10 stickers have sold." />{rep.unsold.length > 0 && <p className="mt-2 text-[13px] text-muted-foreground">{rep.unsold.length} stickers have not sold, for example {rep.unsold.slice(0, 5).join(", ")}.</p>}</Card>
    <Card title="By topic"><Rows rows={list(rep.topics)} /></Card>
    <Card title="By size"><Rows rows={list(rep.sizes)} /></Card>
  </div>)
}

function Visitors({ d: { rep } }: { d: Data }) {
  const steps: [string, number][] = [...["Visitors", "Looked at the shop", "Added to cart", "Ordered"].map((k) => [k, rep.funnel[k]] as [string, number]), ["Paid orders", rep.paid_orders]]
  const top = Math.max(1, ...steps.map((s) => s[1]))
  return (<Card title="From visit to payment" note={`Returning visitors: ${rep.returning}. Counting starts when this update goes live. Paid counts orders, not people.`}>
    <ul className="space-y-3">{steps.map(([k, n]) => <li key={k}><div className="flex justify-between"><span>{k}</span><b>{n}</b></div><div className="mt-1 h-2 rounded-full bg-muted"><div className="h-2 rounded-full bg-primary" style={{ width: `${(n / top) * 100}%` }} /></div></li>)}</ul></Card>)
}

function Split({ d, act }: { d: Data; act: Act }) {
  const [name, setName] = useState(""), [share, setShare] = useState(""), used = d.partners.reduce((n: number, p: any) => n + p.share, 0)
  const last = (() => { const [y, m] = malawiDay().split("-").map(Number); return new Date(Date.UTC(y, m - 2, 1)).toISOString().slice(0, 7) })()
  const [month, setMonth] = useState(last)
  const save = async (e: FormEvent) => {
    e.preventDefault(); const n = Math.round(Number(share))
    if (!name.trim() || n < 1 || used + n > 100) return
    if (await act(() => add("partners", { name: name.trim(), share: n }))) { setName(""); setShare("") }
  }
  return (<div className="space-y-4">
    <Card title="Who shares the profit" note="Whatever is not given to a partner stays in the business.">
      <Rows rows={[...d.partners.map((p: any) => [p.name, <>{p.share}%<Del on={() => act(() => remove("partners", p.id))} /></>] as [ReactNode, ReactNode]), ["Reinvested", `${100 - used}%`, true]]} />
      <form onSubmit={save} className="mt-3 flex flex-wrap gap-2"><input aria-label="Name" placeholder="Name" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} className={`${box} flex-1`} /><input aria-label="Share percent" type="number" min={1} max={100 - used} placeholder="%" value={share} onChange={(e) => setShare(e.target.value)} className={`${box} w-24`} /><Btn type="submit" disabled={used >= 100}>Add</Btn></form></Card>
    <Card title="Close a month" note="Fixes each amount for good, so record all of that month's money first. A loss pays nothing.">
      <div className="flex flex-wrap gap-2"><input aria-label="Month to close" type="month" max={last} value={month} onChange={(e) => setMonth(e.target.value)} className={box} /><Btn onClick={() => { if (month && confirm(`Close ${month}? This cannot be undone.`)) act(() => closeMonth(month + "-01")) }}>Close month</Btn></div></Card>
    {d.closes.map((c: any) => <Card key={c.month} title={c.month.slice(0, 7)} note={`Profit ${mk(c.profit)}`}>
      <Rows rows={c.payouts.map((p: any) => [`${p.name}, ${p.share}%`, <>{mk(p.amount)}{p.paid_on ? <span>Paid {fmtDate(p.paid_on)}</span> : p.amount > 0 && <button className="underline" onClick={() => { if (confirm(`Mark ${mk(p.amount)} to ${p.name} as paid?`)) act(() => markPayout(p.id)) }}>Mark paid</button>}</>])} /></Card>)}
  </div>)
}
