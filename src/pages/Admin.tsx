import { useEffect, useState } from "react"
import { adminDb, live } from "../lib/supabase"
import { AdminLogin } from "../components/AdminLogin"
import { Btn, Page } from "../app/ui"
import { mk } from "../data/sizes"
import { allAnime, addAnimeExtra, allStickers, editSticker, loadStickers, newSticker } from "../lib/catalog"
import { adminVerify, getAnimeRequests, getVerify, getWinners, liftPauses, markRequestAdded, monthCandidates, monthName, publishWinner, removeWinner, WINNER_CAP, useTick } from "../lib/server"
import { shrink } from "../lib/img"
import { AdminOrders } from "../components/AdminOrders"
import { adminOrders, editOrder, type AdminOrder } from "../lib/orders"
import { getPayMethods, savePayMethods, type PayMethod } from "../lib/payments"
import { cx, fmtDate } from "../lib/cx"
import { TOPICS, type Tier } from "../data/stickers"
// DEMO GATE: this passcode sits in the page code, so it is not security. The backend replaces it with a real login.
const PASS = "admin"
const TABS = ["Orders", "Payments", "Stickers", "Anime", "Numbers", "Winners", "Posts"] as const
const sel = "h-11 border border-border bg-card px-2"
export default function Admin() {
  useTick(); const [ok, setOk] = useState(() => !live && sessionStorage.getItem("ps.admin") === "1"), [pw, setPw] = useState(""), [tab, setTab] = useState<(typeof TABS)[number]>("Orders")
  const [orders, setOrders] = useState<AdminOrder[]>([]), [err, setErr] = useState("")
  const reload = () => adminOrders().then((l) => { setOrders(l); setErr("") }).catch((x) => setErr((x as Error).message))
  useEffect(() => { if (ok && live) reload() }, [ok, tab])
  if (!ok && live) return <AdminLogin onIn={() => setOk(true)} />
  if (!ok) return (<Page title="Admin" lead="Demo passcode: admin. A real login replaces this when the backend is added."><form className="flex max-w-[360px] gap-2" onSubmit={(e) => { e.preventDefault(); if (pw === PASS) { sessionStorage.setItem("ps.admin", "1"); setOk(true) } }}>
    <input type="password" aria-label="Passcode" value={pw} onChange={(e) => setPw(e.target.value)} className="h-11 flex-1 border border-border bg-card px-3" /><Btn type="submit">Enter</Btn></form></Page>)
  return (<Page title="Admin" lead={live ? "Orders, payments, payment details and number checks are live. Stickers are live too. Suggestions too. Anime requests still save on this phone." : "Changes apply on this phone while the site is a demo."}><div role="tablist" className="flex flex-wrap gap-2">{TABS.map((t) => <Btn key={t} role="tab" aria-selected={tab === t} variant={tab === t ? "primary" : "secondary"} onClick={() => setTab(t)}>{t}</Btn>)}
    <Btn variant="secondary" className="ml-auto" onClick={() => { sessionStorage.removeItem("ps.admin"); adminDb?.auth.signOut({ scope: "local" }); setOk(false) }}>Lock</Btn></div>
    <div className="mt-6">{err && <p role="alert" className="mb-3 text-destructive">{err}</p>}{tab === "Orders" ? <AdminOrders orders={orders} reload={reload} /> : tab === "Payments" ? <Payments /> : tab === "Stickers" ? <Stickers /> : tab === "Anime" ? <AnimeTab /> : tab === "Numbers" ? <Numbers /> : tab === "Winners" ? <Winners orders={orders} /> : <Posts orders={orders} reload={reload} />}</div></Page>)
}
function Payments() {
  const [list, setList] = useState<PayMethod[]>(getPayMethods), [msg, setMsg] = useState("")
  const edit = (id: string, p: Partial<PayMethod>) => { setMsg(""); setList(list.map((m) => (m.id === id ? { ...m, ...p } : m))) }
  useEffect(() => { adminDb?.from("payment_methods").select("id,label,number,name").order("position").then(({ data }) => { if (data) setList(data) }) }, [])
  const save = async () => {
    const clean = list.map((m) => ({ ...m, label: m.label.trim(), number: m.number.trim(), name: m.name.trim() }))
    if (clean.some((m) => !m.label || !m.number)) return setMsg("Each one needs a type and a number.")
    setMsg("Saving...")
    try { await savePayMethods(clean); setList(clean); setMsg("Saved.") } catch (x) { setMsg((x as Error).message) }
  }
  const input = "mt-1 block h-11 w-full border border-border bg-card px-3"
  return (<div className="max-w-[560px] space-y-4"><p className="text-muted-foreground">Customers see these on their order page while the order is unpaid.{!live && " Test mode: changes show on this phone only until the database is connected."}</p>
    {list.map((m) => <fieldset key={m.id} className="space-y-3 border border-border p-4">
      <label className="block"><span className="eyebrow">Type</span><input value={m.label} placeholder="e.g. Airtel Money" onChange={(e) => edit(m.id, { label: e.target.value })} className={input} /></label>
      <label className="block"><span className="eyebrow">Number or account</span><input value={m.number} onChange={(e) => edit(m.id, { number: e.target.value })} className={input} /></label>
      <label className="block"><span className="eyebrow">Name on the account (optional)</span><input value={m.name} onChange={(e) => edit(m.id, { name: e.target.value })} className={input} /></label>
      <Btn variant="secondary" onClick={() => { setMsg(""); setList(list.filter((x) => x.id !== m.id)) }}>Remove</Btn></fieldset>)}
    <div className="flex flex-wrap gap-2"><Btn variant="secondary" onClick={() => { setMsg(""); setList([...list, { id: Date.now().toString(36), label: "", number: "", name: "" }]) }}>Add payment method</Btn><Btn onClick={save}>Save</Btn></div>
    {msg && <p role="status">{msg}</p>}</div>)
}
function Stickers() {
  const list = allStickers(), names = [...allAnime().map((a) => a.name), "Quotes", "Other"], [anime, setAnime] = useState("Other"), [tier, setTier] = useState<Tier>("common"), [msg, setMsg] = useState(""), [topic, setTopic] = useState("Anime"), [waiting, setWaiting] = useState<{ sticker_id: string; phone: string }[]>([])
  useEffect(() => { loadStickers(); adminDb?.from("reactions").select("sticker_id,phone").eq("kind", "notify").then(({ data }) => setWaiting(data ?? [])) }, [])
  const run = async (f: () => Promise<void>, done = "Saved.") => { setMsg("Saving..."); try { await f(); setMsg(done) } catch (x) { setMsg((x as Error).message) } }
  const add = (f?: File) => { if (f) run(async () => newSticker(await (await fetch(await shrink(f))).blob(), { tier, anime, topic, name: `${topic === "Anime" ? anime : topic} ${f.name.replace(/\.\w+$/, "").slice(0, 20)}` }), "Added.") }
  return (<div><div className="flex flex-wrap items-end gap-3 border border-border p-3"><label><span className="eyebrow block">Topic</span><select value={topic} onChange={(e) => setTopic(e.target.value)} className={sel}>{TOPICS.map((n) => <option key={n}>{n}</option>)}</select></label>
    <label><span className="eyebrow block">Anime</span><select value={anime} onChange={(e) => setAnime(e.target.value)} className={sel}>{names.map((n) => <option key={n}>{n}</option>)}</select></label>
    <label><span className="eyebrow block">Tier</span><select value={tier} onChange={(e) => setTier(e.target.value as Tier)} className={sel}>{["common", "rare", "epic"].map((t) => <option key={t}>{t}</option>)}</select></label>
    <label><span className="eyebrow block">Picture</span><input type="file" accept="image/*" onChange={(e) => add(e.target.files?.[0])} /></label></div>
    {msg && <p role="status" className="mt-2">{msg}</p>}
    <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">{list.map((s) => <li key={s.id} className={cx("space-y-1 border border-border p-2", s.off && "opacity-50")}><img src={s.src} alt={s.name} loading="lazy" className="aspect-[3/4] w-full object-contain" /><b className="block">{s.name}</b>
      <select aria-label={`Source of ${s.name}`} value={s.source ?? "made"} onChange={(e) => run(() => editSticker(s.id, { source: e.target.value }))} className={`${sel} w-full`}><option value="made">Made</option><option value="ordered">Ordered</option></select>
      <label className="flex items-center justify-between gap-2">On hand<input key={s.stock} type="number" min={0} defaultValue={s.stock ?? 0} onBlur={(e) => { const n = Math.max(0, Math.round(+e.target.value)); if (n !== (s.stock ?? 0)) run(() => editSticker(s.id, { stock: n })) }} className={`${sel} w-20`} /></label>
      {s.source !== "ordered" && <label className="flex items-center justify-between gap-2">Days to make<input type="number" min={1} max={60} defaultValue={s.days ?? 3} onBlur={(e) => { const n = Math.min(60, Math.max(1, Math.round(+e.target.value))); if (n !== s.days) run(() => editSticker(s.id, { days: n })) }} className={`${sel} w-20`} /></label>}
      <label className="flex items-center gap-2"><input type="checkbox" checked={!s.off} onChange={(e) => run(() => editSticker(s.id, { off: !e.target.checked }))} />Show in shop</label>
      {waiting.filter((r) => r.sticker_id === s.id).map((r) => <a key={r.phone} className="block underline" target="_blank" rel="noreferrer" href={`https://wa.me/${r.phone}?text=${encodeURIComponent(s.name + " is back in stock.")}`}>Tell +{r.phone}</a>)}</li>)}</ul></div>)
}
function AnimeTab() {
  const reqs = getAnimeRequests()
  return !reqs.length ? <p>No missing-anime requests.</p> : <ul className="space-y-2">{reqs.map((r) => <li key={r.name} className="flex flex-wrap items-center gap-3 border border-border p-3"><b>{r.name}</b><span className="text-muted-foreground">{fmtDate(r.date)}</span>
    {r.added ? <span className="ml-auto font-semibold">Added</span> : <Btn className="ml-auto" onClick={() => { addAnimeExtra(r.name); markRequestAdded(r.name) }}>Add to list</Btn>}</li>)}</ul>
}
function Numbers() {
  const v = getVerify()
  return (<div className="max-w-[560px] space-y-6"><section><h2 className="t-section">Number checks</h2>
    {live ? <LiveNumbers /> : v.status === "sent" ? <p className="mt-2">Number ending {v.number.slice(-3)} sent code <b className="mono">{v.code}</b>. <Btn className="ml-2" onClick={adminVerify}>Mark verified</Btn></p> : <p className="mt-2 text-muted-foreground">{v.status === "verified" ? `Verified: number ending ${v.number.slice(-3)}.` : "No check waiting."}</p>}</section>
    <section><h2 className="t-section">Spin pauses</h2><p className="mt-2 text-muted-foreground">Clears the 2-day rests and the one-week pause.</p><Btn className="mt-2" variant="secondary" onClick={liftPauses}>Lift all pauses</Btn></section></div>)
}
function LiveNumbers() {
  type Row = { id: string; name: string; phone: string; verify_code: string }
  const [rows, setRows] = useState<Row[] | null>(null), [msg, setMsg] = useState("")
  const load = async () => {
    const { data, error } = await adminDb!.from("profiles").select("id,name,phone,verify_code").eq("verified", false).not("phone", "is", null).order("created_at", { ascending: false })
    if (error) setMsg("Could not load. Check your internet."); else setRows(data)
  }
  useEffect(() => { load() }, [])
  const mark = async (id: string) => {
    const { error } = await adminDb!.from("profiles").update({ verified: true }).eq("id", id)
    if (error) return setMsg("Not saved. Try again.")
    setMsg(""); load()
  }
  return (<div className="mt-2 space-y-2"><p className="text-muted-foreground">Only verify someone if their code came to you on WhatsApp from the same number shown here.</p>{msg && <p role="alert" className="text-destructive">{msg}</p>}
    {rows?.length === 0 && <p>Nobody is waiting.</p>}
    {rows?.map((r) => <div key={r.id} className="flex flex-wrap items-center gap-3 border border-border p-3"><span className="flex-1"><b>{r.name}</b><br />+{r.phone}, code <b className="mono">{r.verify_code}</b></span><Btn onClick={() => mark(r.id)}>Mark verified</Btn></div>)}</div>)
}
function Winners({ orders }: { orders: AdminOrder[] }) {
  const cand = monthCandidates(orders), won = getWinners(), [prize, setPrize] = useState<Record<string, string>>({}), [agreed, setAgreed] = useState<Record<string, boolean>>({})
  return (<div className="max-w-[640px] space-y-6"><section><h2 className="t-section">Top 2 for {monthName()}</h2>
    {!cand.length ? <p className="mt-2 text-muted-foreground">Nobody is above the minimum yet.</p> : <ul className="mt-3 space-y-3">{cand.map((c) => <li key={c.number} className="border border-border p-3"><p><b>{c.name}</b>, ends {c.number.slice(-3)}, paid {mk(c.total)}</p>
      <label className="mt-2 block"><span className="eyebrow">Prize (up to {mk(WINNER_CAP)} list value)</span><select value={prize[c.number] ?? "Stock stickers"} onChange={(e) => setPrize({ ...prize, [c.number]: e.target.value })} className={`${sel} mt-1 w-full`}><option>Stock stickers</option><option>One custom sticker</option></select></label>
      <label className="mt-2 flex gap-2"><input type="checkbox" checked={!!agreed[c.number]} onChange={(e) => setAgreed({ ...agreed, [c.number]: e.target.checked })} />Buyer agreed to appear</label>
      <Btn className="mt-2" disabled={!agreed[c.number]} onClick={() => publishWinner({ month: monthName(), name: c.name.split(" ")[0], prize: `Prize: ${prize[c.number] ?? "Stock stickers"}, up to ${mk(WINNER_CAP)}` })}>Show on Winners page</Btn></li>)}</ul>}</section>
    {won.length > 0 && <section><h2 className="t-section">On the Winners page</h2><ul className="mt-2 space-y-2">{won.map((w) => <li key={w.id} className="flex items-center gap-3 border border-border p-3"><span className="flex-1">{w.month}: {w.name}</span><Btn variant="secondary" onClick={() => removeWinner(w.id)}>Remove</Btn></li>)}</ul></section>}</div>)
}
function Posts({ orders, reload }: { orders: AdminOrder[]; reload: () => Promise<void> }) {
  const reviews = orders.filter((o) => o.review)
  const [ideas, setIdeas] = useState<{ id: string; body: string; state: string; mark: string | null; idea_comments: { id: string; body: string }[] }[]>([])
  const load = async () => { const { data } = await adminDb?.from("ideas").select("id,body,state,mark,idea_comments(id,body)").order("created_at", { ascending: false }) ?? {}; if (data) setIdeas(data) }
  useEffect(() => { load() }, [])
  const set = async (id: string, f: Record<string, string>) => { await adminDb?.from("ideas").update(f).eq("id", id); load() }
  return (<div className="grid gap-8 md:grid-cols-2"><section><h2 className="t-section">Reviews</h2>{!reviews.length ? <p className="mt-2 text-muted-foreground">None yet.</p> : <ul className="mt-2 space-y-2">{reviews.map((o) => <li key={o.id} className="border border-border p-3"><p>{"★".repeat(o.review!.stars)} {o.review!.text}</p><Btn variant="secondary" className="mt-2" onClick={() => editOrder(o.id, { review: { ...o.review!, hidden: !o.review!.hidden } }).then(reload)}>{o.review!.hidden ? "Show" : "Hide"}</Btn></li>)}</ul>}</section>
    <section><h2 className="t-section">Suggestions</h2>{!ideas.length ? <p className="mt-2 text-muted-foreground">None yet.</p> : <ul className="mt-2 space-y-2">{ideas.map((i) => <li key={i.id} className="border border-border p-3"><p>{i.body}</p><p className="text-[12px] text-muted-foreground">{i.state}{i.mark ? `, ${i.mark}` : ""}</p>
      {i.idea_comments.map((c) => <p key={c.id} className="border-l-2 border-border pl-3">{c.body} <button className="underline" onClick={async () => { await adminDb?.from("idea_comments").delete().eq("id", c.id); load() }}>Delete</button></p>)}
      <div className="mt-2 flex flex-wrap gap-2"><Btn variant="secondary" onClick={() => set(i.id, { state: "posted" })}>Approve</Btn><Btn variant="secondary" onClick={() => set(i.id, { state: "hidden" })}>Hide</Btn><Btn variant="secondary" onClick={() => set(i.id, { mark: "Planned" })}>Planned</Btn><Btn variant="secondary" onClick={() => set(i.id, { mark: "Added" })}>Added</Btn></div></li>)}</ul>}</section></div>)
}
