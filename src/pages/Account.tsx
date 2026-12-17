import { useState, type ReactNode } from "react"
import { Btn, Page } from "../app/ui"
import { Rewards, Week } from "../components/Streak"
import { toggleTheme, isDark } from "../app/Shell"
import { consent, digits, getRewards, getVerify, getOrders, isVerified, monthCandidates, savedName, saveName, savedNumber, saveNumber, setConsent, startVerify, streakInfo, useTick, WINNER_MIN } from "../lib/server"
import { getTaste, saveTaste } from "../lib/taste"
import { findSticker } from "../lib/catalog"
import { mk } from "../data/sizes"
import { STATUS_STYLE } from "./Orders"
import { currentUser, logOut, refreshUser } from "../lib/auth"
import { setPhone } from "../lib/orders"
import { waLink } from "../lib/wa"
import { live } from "../lib/supabase"
const TABS = ["Overview", "Orders", "Wishlist", "Settings"] as const
const field = "mt-1 block h-11 w-full border border-border bg-card px-3"
const Card = ({ title, children }: { title: string; children: ReactNode }) => <section className="border border-border p-4"><h2 className="t-section">{title}</h2><div className="mt-3">{children}</div></section>
export default function Account() {
  useTick(); const [tab, setTab] = useState<(typeof TABS)[number]>("Overview")
  const v = getVerify(), ok = isVerified(), num = savedNumber(), name = savedName(), s = streakInfo(), orders = getOrders(), taste = getTaste(), rewards = getRewards().filter((r) => !r.used)
  const paid = orders.filter((o) => o.status === "Paid" || o.status === "Delivered"), now = new Date()
  const month = paid.filter((o) => { const d = new Date(o.paidAt ?? o.date); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear() }).reduce((n, o) => n + o.total, 0)
  const hasNum = digits(num).length >= 9, waiting = v.status === "sent" && v.number === digits(num), ranked = monthCandidates().some((c) => c.number === digits(num))
  const stats: [string, ReactNode][] = [["Orders", orders.length], ["Paid so far", mk(paid.reduce((n, o) => n + o.total, 0))], ...(currentUser() ? [["Day streak", s.n] as [string, ReactNode]] : []), ["Wishlist", taste.wish.length]]
  return (<Page title="Profile" lead="Your streaks, rewards, orders, wishlist and details in one place. You can order as a guest, or log in with email or Google.">
    <header className="flex flex-wrap items-center gap-4 border border-border p-4">
      <span aria-hidden="true" className="round display grid size-16 place-items-center bg-[var(--flame)] !text-[26px] text-[var(--deep)]">{(name.trim()[0] ?? "?").toUpperCase()}</span>
      <div className="mr-auto"><p className="t-section">{name || "Add your name"}</p><p className="text-muted-foreground">{hasNum ? `Number ending ${digits(num).slice(-3)}` : "No number yet"} · {ok ? "Verified" : waiting ? "Waiting for confirmation" : "Not verified"}</p>
        {taste.topics.length > 0 && <p className="mt-1 text-[12px]">Into {taste.topics.join(", ")}</p>}</div>
      <div className="flex flex-wrap gap-2">{currentUser() ? <Btn variant="secondary" onClick={logOut}>Log out</Btn> : <><a href="#/login" className="inline-flex h-11 items-center bg-primary px-5 text-[14px] font-semibold text-primary-foreground">Log in</a><a href="#/signup" className="inline-flex h-11 items-center border border-foreground/60 px-5 text-[14px] font-semibold">Create account</a></>}
      {!ok && <Btn variant="flame" onClick={() => setTab("Settings")}>{hasNum ? "Verify number" : "Set up profile"}</Btn>}</div>
    </header>
    <dl className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">{stats.map(([k, x]) => <div key={k} className="border border-border p-4"><dt className="eyebrow">{k}</dt><dd className="mt-1 text-[24px] font-semibold">{x}</dd></div>)}</dl>
    <div role="tablist" className="mt-6 flex gap-2 overflow-x-auto">{TABS.map((t) => <Btn key={t} role="tab" aria-selected={tab === t} variant={tab === t ? "primary" : "secondary"} onClick={() => setTab(t)}>{t}</Btn>)}</div>
    <div className="mt-4">
      {tab === "Overview" && !currentUser() && <p>Create an account to get streaks, rewards and the monthly prize.</p>}
      {tab === "Overview" && currentUser() && <div className="grid gap-4 md:grid-cols-2">
        <Card title="Order streak and rewards"><Rewards />{rewards.length > 0 && <p className="mt-3 font-semibold">In your next order: {rewards.map((r) => r.text).join(", ")}.</p>}</Card>
        <div className="space-y-4"><Card title="Day streak"><Week /><p className="mt-2 text-muted-foreground">{s.n} now, best {s.best}. Spin a pack each day to keep it.</p></Card>
          <Card title="Customer of the Month"><p>{mk(month)} paid this month.</p><div className="mt-2 h-2 bg-muted"><div className="h-2 bg-[var(--flame)]" style={{ width: `${Math.min(100, (month / WINNER_MIN) * 100)}%` }} /></div>
            <p className="mt-2 text-muted-foreground">{ranked ? "You are in the top two right now." : month > WINNER_MIN ? "You qualify. The top two totals win." : `Go above ${mk(WINNER_MIN)} to qualify.`}</p></Card></div></div>}
      {tab === "Orders" && (!orders.length ? <p>No orders yet. <a href="#/shop" className="font-semibold text-accent underline">Browse stickers</a></p> :
        <ul className="space-y-3">{orders.map((o) => <li key={o.id}><a href={`#/order/${o.id}`} className="lift flex flex-wrap items-center gap-3 border border-border p-4"><b className="mono mr-auto">{o.id}</b><span>{mk(o.total)}</span><span className={`px-3 py-1 text-[12px] font-semibold ${STATUS_STYLE[o.status]}`}>{o.status}</span></a></li>)}</ul>)}
      {tab === "Wishlist" && (!taste.wish.length ? <p>Nothing saved yet. Tap a sticker in the <a href="#/shop" className="font-semibold text-accent underline">Shop</a> and add it to your wishlist.</p> :
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">{taste.wish.map((id) => { const st = findSticker(id); return st && <li key={id}><div className={`r-${st.tier} pcard !h-auto aspect-[3/4]`}><img src={st.src} alt={st.name} /></div><button className="mt-1 h-11 underline" onClick={() => saveTaste({ ...taste, wish: taste.wish.filter((x) => x !== id) })}>Remove</button></li> })}</ul>)}
      {tab === "Settings" && <div className="grid gap-4 md:grid-cols-2">
        <Card title="Your details"><label className="block">Name<input readOnly={live && !!currentUser()} value={name} onChange={(e) => saveName(e.target.value)} className={field} /></label>
          <label className="mt-3 block">WhatsApp number<input inputMode="tel" value={num} onChange={(e) => saveNumber(e.target.value)} className={field} /></label>
          {ok ? <p className="mt-3 font-semibold">Verified. Your suggestions post straight away.</p> : waiting ? <p className="mt-3">Send code <b className="mono">{v.code}</b> to us on WhatsApp. We then confirm your number.</p> :
            <Btn className="mt-3" disabled={!hasNum} onClick={async () => {
              if (!currentUser()) { startVerify(num); window.open(waLink(`Verify my number: ${getVerify().code}`), "_blank"); return }
              // The code comes from the account, so it matches what Admin sees.
              const chat = window.open("", "_blank")
              try { await setPhone(num); await refreshUser(); startVerify(num); const code = getVerify().code; if (chat) chat.location.href = waLink(`Verify my number: ${code}`) }
              catch (x) { chat?.close(); alert((x as Error).message) }
            }}>Verify on WhatsApp</Btn>}</Card>
        <Card title="Preferences"><Btn variant="secondary" onClick={toggleTheme}>Switch to {isDark() ? "light" : "dark"} theme</Btn>
          <p className="mt-3"><a href="#/interests" className="font-semibold text-accent underline">Change what you are into</a></p>
          <label className="mt-3 flex gap-2"><input type="checkbox" checked={consent()} onChange={(e) => setConsent(e.target.checked)} />If I win, my first name may appear on the Winners page.</label></Card>
        <Card title="Your data"><p className="text-muted-foreground">We keep your name, number, orders and choices to run your orders.</p>
          <Btn variant="secondary" className="mt-3" onClick={() => { if (confirm("Delete everything saved on this phone?")) { Object.keys(localStorage).filter((k) => k.startsWith("ps.")).forEach((k) => localStorage.removeItem(k)); location.hash = "/"; location.reload() } }}>Delete everything on this phone</Btn></Card></div>}
    </div></Page>)
}
