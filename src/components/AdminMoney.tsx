import { useEffect, useState, type FormEvent } from "react"
import { Btn } from "../app/ui"
import { mk } from "../data/sizes"
import { fmtDate } from "../lib/cx"
import { addExpense, cashBook, CATEGORIES, expenses, removeExpense, summary, type Expense, type Period, type Summary } from "../lib/money"

const box = "h-11 border border-border bg-card px-3"
const PERIODS: [Period, string][] = [["day", "Today"], ["month", "This month"], ["all", "All time"]]
const Stat = ({ k, v, note }: { k: string; v: string; note?: string }) => <div className="border border-border p-4"><dt className="eyebrow">{k}</dt><dd className="mt-1 text-[22px] font-semibold">{v}</dd>{note && <p className="text-[12px] text-muted-foreground">{note}</p>}</div>

export function AdminMoney() {
  const [period, setPeriod] = useState<Period>("month"), [s, setS] = useState<Summary | null>(null), [list, setList] = useState<Expense[]>([]), [msg, setMsg] = useState("")
  const [cat, setCat] = useState<string>(CATEGORIES[0]), [amount, setAmount] = useState(""), [note, setNote] = useState("")
  const load = async () => { try { const [a, b] = await Promise.all([summary(period), expenses()]); setS(a); setList(b); setMsg("") } catch (x) { setMsg((x as Error).message) } }
  useEffect(() => { setS(null); load() }, [period])
  const act = async (f: () => Promise<unknown>) => { try { await f(); await load() } catch (x) { setMsg((x as Error).message) } }
  const add = (e: FormEvent) => {
    e.preventDefault(); const n = Math.round(Number(amount))
    if (!(n > 0)) return setMsg("Enter the amount spent.")
    act(async () => { await addExpense(cat, n, note); setAmount(""); setNote("") })
  }
  const download = () => act(async () => {
    const url = URL.createObjectURL(new Blob([await cashBook()], { type: "text/csv" })), a = document.createElement("a")
    a.href = url; a.download = "cash-book.csv"; a.click(); URL.revokeObjectURL(url)
  })
  const spent = s?.spent.reduce((n, x) => n + x.total, 0) ?? 0, net = (s?.received ?? 0) - (s?.refunded ?? 0) - spent
  const live = s?.orders.filter((o) => o.status !== "Cancelled") ?? []
  return (<div className="max-w-[760px] space-y-8">
    <div className="flex flex-wrap items-center gap-2"><div role="tablist" className="flex gap-2">{PERIODS.map(([p, l]) => <Btn key={p} role="tab" aria-selected={period === p} variant={period === p ? "primary" : "secondary"} onClick={() => setPeriod(p)}>{l}</Btn>)}</div>
      <Btn variant="secondary" className="ml-auto" onClick={download}>Download cash book (CSV)</Btn></div>
    {msg && <p role="alert" className="text-destructive">{msg}</p>}
    {!s ? <p>Loading...</p> : <>
      <section><h2 className="t-section">Cash book</h2><p className="text-muted-foreground">Money actually received and paid out. Delivery fees are inside what you received, and are not sales.</p>
        <dl className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4"><Stat k="Received" v={mk(s.received)} /><Stat k="Refunded" v={mk(s.refunded)} /><Stat k="Spent" v={mk(spent)} /><Stat k="Left over" v={mk(net)} note="Received less refunds and spending" /></dl></section>
      <section><h2 className="t-section">Sales</h2><p className="text-muted-foreground">Orders made in this period, not counting delivery fees.</p>
        {!s.orders.length ? <p className="mt-2">No orders yet.</p> : <ul className="mt-3 grid gap-3 md:grid-cols-2">{s.orders.map((o) => <li key={o.status} className="flex items-center gap-3 border border-border p-3"><b className="flex-1">{o.status}</b><span>{o.n} {o.n === 1 ? "order" : "orders"}</span><b>{mk(o.total)}</b></li>)}</ul>}
        {live.length > 0 && <p className="mt-2 text-muted-foreground">Delivery fees to pass on to CTS: {mk(s.delivery_fees)}.</p>}</section>
      <section><h2 className="t-section">Deliveries</h2><p className="text-muted-foreground">Where orders go, cancelled ones left out.</p>
        {!s.places.length ? <p className="mt-2">Nothing yet.</p> : <ul className="mt-3 space-y-2">{s.places.map((p, i) => <li key={i} className="flex gap-3 border border-border p-3"><span className="flex-1">{p.place}{p.branch ? `, ${p.branch}` : ""}</span><b>{p.n}</b></li>)}</ul>}</section>
      <section><h2 className="t-section">Spending</h2>
        {s.spent.length > 0 && <ul className="mt-2 grid gap-2 md:grid-cols-2">{s.spent.map((x) => <li key={x.category} className="flex gap-3 border border-border p-3"><span className="flex-1">{x.category}</span><b>{mk(x.total)}</b></li>)}</ul>}</section></>}
    <section><h2 className="t-section">Add something you spent</h2>
      <form onSubmit={add} className="mt-3 flex flex-wrap gap-2"><select aria-label="Category" value={cat} onChange={(e) => setCat(e.target.value)} className={box}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        <input aria-label="Amount in kwacha" inputMode="numeric" placeholder="Amount (MK)" value={amount} onChange={(e) => setAmount(e.target.value)} className={`${box} w-36`} />
        <input aria-label="Note" placeholder="What for (optional)" maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} className={`${box} min-w-[200px] flex-1`} /><Btn type="submit">Add</Btn></form>
      {list.length > 0 && <ul className="mt-4 space-y-2">{list.slice(0, 30).map((x) => <li key={x.id} className="flex flex-wrap items-center gap-3 border border-border p-3"><span className="flex-1">{fmtDate(x.spent_on)}: {x.category}{x.note ? `, ${x.note}` : ""}</span><b>{mk(x.amount)}</b>
        <Btn variant="secondary" onClick={() => { if (confirm("Remove this entry?")) act(() => removeExpense(x.id)) }}>Remove</Btn></li>)}</ul>}</section>
  </div>)
}
