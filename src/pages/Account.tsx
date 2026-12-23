import { toast } from "../components/Toast"
import { say } from "../lib/errors"
import { DeleteAccount } from "../components/DeleteAccount"
import { useState, type ReactNode } from "react"
import { Btn, Page } from "../app/ui"
import { Rewards, Week } from "../components/Streak"
import { toggleTheme, isDark } from "../lib/theme"
import { wipeDevice } from "../lib/store"
import { go, useRoute } from "../app/router"
import { consent, digits, getPlay, getRewards, getVerify, getOrders, isVerified, savedName, saveName, savedNumber, saveNumber, startVerify, streakInfo, useTick, WINNER_MIN } from "../lib/server"
import { getTaste, saveTaste } from "../lib/taste"
import { findSticker } from "../lib/catalog"
import { mk } from "../data/sizes"
import { STATUS_STYLE } from "./Orders"
import { currentUser, logOut, refreshUser } from "../lib/auth"
import { setPhone } from "../lib/orders"
import { saveConsent } from "../lib/play"
import { waLink } from "../lib/wa"
import { live } from "../lib/supabase"
const TABS = ["Overview", "Orders", "Wishlist", "Settings"] as const
const field = "mt-1 block h-11 w-full border border-border bg-card px-3"
const Card = ({ title, children }: { title: string; children: ReactNode }) => <section className="soft-card p-5"><h2 className="t-section">{title}</h2><div className="mt-3">{children}</div></section>
export default function Account() {
  useTick(); const q = useRoute().query.get("tab"), [busy, setBusy] = useState(false)
  const tab = TABS.find((t) => t.toLowerCase() === q) ?? "Overview"
  const setTab = (t: (typeof TABS)[number]) => go(`/account?tab=${t.toLowerCase()}`)
  const v = getVerify(), ok = isVerified(), num = savedNumber(), name = savedName(), s = streakInfo(), orders = getOrders(), taste = getTaste(), rewards = getRewards().filter((r) => !r.used)
  const paid = orders.filter((o) => o.status === "Paid" || o.status === "Delivered"), month = getPlay().month.total
  const hasNum = digits(num).length >= 9, waiting = v.status === "sent" && v.number === digits(num), ranked = getPlay().month.ranked
  const stats: [string, ReactNode][] = [["Orders", orders.length], ["Paid so far", mk(paid.reduce((n, o) => n + o.total, 0))], ...(currentUser() ? [["Day streak", s.n] as [string, ReactNode]] : []), ["Wishlist", taste.wish.length]]
  return (<Page title="Profile" lead="Your streaks, rewards, orders, wishlist and details in one place. You can order as a guest, or log in with email or Google.">
    <div className="soft">
    <header className="soft-card flex flex-wrap items-center gap-4 p-5">
      <span aria-hidden="true" className="round display grid size-16 place-items-center bg-[var(--flame)] !text-[26px] text-[var(--deep)]">{(name.trim()[0] ?? "?").toUpperCase()}</span>
      <div className="mr-auto"><p className="t-section">{name || "Add your name"}</p><p className="text-muted-foreground">{hasNum ? `Number ending ${digits(num).slice(-3)}` : "No number yet"} · {ok ? "Verified" : waiting ? "Waiting for confirmation" : "Not verified"}</p>
        {taste.topics.length > 0 && <p className="mt-1 text-[12px]">Into {taste.topics.join(", ")}</p>}</div>
      <div className="flex flex-wrap gap-2">{currentUser() ? <Btn variant="secondary" onClick={logOut}>Log out</Btn> : <><a href="#/login" className="inline-flex h-11 items-center rounded-ctl bg-primary px-5 text-[14px] font-semibold text-primary-foreground">Log in</a><a href="#/signup" className="inline-flex h-11 items-center rounded-ctl border border-foreground/60 px-5 text-[14px] font-semibold">Create account</a></>}
      {!ok && <Btn variant={currentUser() ? "flame" : "secondary"} onClick={() => setTab("Settings")}>{hasNum ? "Verify number" : "Set up profile"}</Btn>}</div>
    </header>
    <dl className={`mt-3 grid gap-3 ${stats.length === 3 ? "grid-cols-3" : "grid-cols-2 md:grid-cols-4"}`}>{stats.map(([k, x]) => <div key={k} className="soft-card p-4"><dt className="eyebrow">{k}</dt><dd className="mt-1 text-[24px] font-semibold">{x}</dd></div>)}</dl>
    <div role="tablist" aria-label="Profile sections" onKeyDown={(e) => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return
      const n = TABS[(TABS.indexOf(tab) + d + TABS.length) % TABS.length]; setTab(n); document.getElementById(`tab-${n}`)?.focus() }} className="mt-6 grid grid-cols-4 gap-2 sm:flex">{TABS.map((t) => <Btn key={t} id={`tab-${t}`} role="tab" aria-selected={tab === t} aria-controls="tab-panel" tabIndex={tab === t ? 0 : -1} className="!px-1 sm:!px-5" variant={tab === t ? "primary" : "secondary"} onClick={() => setTab(t)}>{t}</Btn>)}</div>
    <div id="tab-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="mt-4">
      {tab === "Overview" && !currentUser() && <p>Create an account to get streaks, rewards and the monthly prize.</p>}
      {tab === "Overview" && currentUser() && <div className="grid gap-4 md:grid-cols-2">
        <Card title="Order streak and rewards"><Rewards />{rewards.length > 0 && <p className="mt-3 font-semibold">In your next order: {rewards.map((r) => r.text).join(", ")}.</p>}</Card>
        <div className="space-y-4"><Card title="Day streak"><Week /><p className="mt-2 text-muted-foreground">{s.n} now, best {s.best}. Spin a pack each day to keep it.</p></Card>
          <Card title="Customer of the Month"><p>{mk(month)} paid this month.</p><div className="mt-2 h-2 bg-muted"><div className="h-2 bg-[var(--flame)]" style={{ width: `${Math.min(100, (month / WINNER_MIN) * 100)}%` }} /></div>
            <p className="mt-2 text-muted-foreground">{ranked ? "You are in the top two right now." : month > WINNER_MIN ? "You qualify. The top two totals win." : `Go above ${mk(WINNER_MIN)} to qualify.`}</p></Card></div></div>}
      {tab === "Orders" && (!orders.length ? <p>No orders yet. <a href="#/shop" className="font-semibold text-accent underline">Browse stickers</a></p> :
        <ul className="space-y-3">{orders.map((o) => <li key={o.id}><a href={`#/order/${o.id}`} className="soft-card lift flex flex-wrap items-center gap-3 p-4"><b className="mono mr-auto">{o.id}</b><span>{mk(o.total)}</span><span className={`px-3 py-1 text-[12px] font-semibold ${STATUS_STYLE[o.status]}`}>{o.status}</span></a></li>)}</ul>)}
      {tab === "Wishlist" && (!taste.wish.length ? <p>Nothing saved yet. Tap a sticker in the <a href="#/shop" className="font-semibold text-accent underline">Shop</a> and tap the heart.</p> :
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">{taste.wish.map((id) => { const st = findSticker(id); return st && <li key={id}><div className={`r-${st.tier} pcard !h-auto aspect-[3/4]`}><img src={st.src} alt={st.name} /></div><button className="mt-1 h-11 underline" onClick={() => saveTaste({ ...taste, wish: taste.wish.filter((x) => x !== id) })}>Remove</button></li> })}</ul>)}
      {tab === "Settings" && <div className="grid gap-4 md:grid-cols-2">
        <Card title="Your details"><label className="block">Name<input readOnly={live && !!currentUser()} value={name} onChange={(e) => saveName(e.target.value)} className={field} /></label>
          <label className="mt-3 block">WhatsApp number<input inputMode="tel" value={num} onChange={(e) => saveNumber(e.target.value)} className={field} /></label>
          {ok ? <p className="mt-3 font-semibold">Verified. Your suggestions post straight away.</p> : waiting ? <p className="mt-3">Send code <b className="mono">{v.code}</b> to us on WhatsApp. We then confirm your number.</p> :
            <Btn className="mt-3" disabled={!hasNum || busy} onClick={async () => {
              if (!currentUser()) { startVerify(num); window.open(waLink(`Verify my number: ${getVerify().code}`), "_blank"); return }
              // The code comes from the account, so it matches what Admin sees.
              const chat = window.open("", "_blank")
              setBusy(true)
              try { await setPhone(num); await refreshUser(); startVerify(num); const code = getVerify().code; if (chat) chat.location.href = waLink(`Verify my number: ${code}`) }
              catch (x) { chat?.close(); toast(say(x), "info") }
              finally { setBusy(false) }
            }}>{busy ? "Checking..." : "Verify on WhatsApp"}</Btn>}
          {num && !hasNum && <p role="alert" className="mt-2 text-destructive">Enter at least 9 digits.</p>}</Card>
        <Card title="Preferences"><Btn variant="secondary" onClick={toggleTheme}>Switch to {isDark() ? "light" : "dark"} theme</Btn>
          <p className="mt-3"><a href="#/interests" className="font-semibold text-accent underline">Change what you are into</a></p>
          <label className="mt-3 flex gap-2"><input type="checkbox" checked={consent()} onChange={(e) => saveConsent(e.target.checked)} />If I win, my first name may appear on the Winners page.</label></Card>
        <Card title="Your data"><p className="text-muted-foreground">We keep your name, number, orders and choices to run your orders.</p>
          <Btn variant="secondary" className="mt-3" onClick={() => { if (confirm("Delete everything saved on this phone?")) { wipeDevice(); location.hash = "/"; location.reload() } }}>Delete everything on this phone</Btn></Card>
        {currentUser() && <DeleteAccount />}</div>}
    </div></div></Page>)
}
