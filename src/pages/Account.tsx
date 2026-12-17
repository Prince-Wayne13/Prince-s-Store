import { Btn, Page } from "../app/ui"
import { claimKey, claimReward, claims, consent, digits, getRewards, getVerify, isVerified, orderStreak, REWARD_STEPS, savedNumber, setConsent, startVerify, streakInfo, useTick, getOrders } from "../lib/server"
import { dateOf } from "../lib/store"
import { mk } from "../data/sizes"
export default function Account() {
  useTick(); const v = getVerify(), ok = isVerified(), num = savedNumber(), s = streakInfo(), os = orderStreak(), rewards = getRewards().filter((r) => !r.used), orders = getOrders()
  const spent = orders.filter((o) => o.status === "Paid" || o.status === "Delivered").reduce((n, o) => n + o.total, 0)
  const need = digits(num).length >= 9
  return (<Page title="Account" lead="No password. Your number is your account once we check it."><div className="grid max-w-[900px] gap-10 md:grid-cols-2">
    <section aria-label="Your number"><h2 className="t-section">Your number</h2>
      <p className="mt-1 text-muted-foreground">{need ? `Saved: ${"•".repeat(Math.max(0, digits(num).length - 3))}${digits(num).slice(-3)}` : "Enter your number on the Packs or Cart page first."}</p>
      {need && (ok ? <p className="mt-2 font-semibold">Verified. Your streak, orders and suggestions are linked to this number.</p> :
        v.status === "sent" && v.number === digits(num) ? <p className="mt-2">Waiting for us to confirm your message. This can take a little while.</p> :
        <><p className="mt-2">Check your number so you can keep a streak and post suggestions straight away.</p>
          <Btn className="mt-3" onClick={() => { startVerify(num); const c = getVerify().code; window.open("https://wa.me/?text=" + encodeURIComponent(`Verify my number: ${c}`), "_blank") }}>Verify on WhatsApp</Btn></>)}
      {v.status === "sent" && v.number === digits(num) && <p className="mt-2 text-[13px] text-muted-foreground">Your code: <b className="mono">{v.code}</b>. Send it to us on WhatsApp if you have not yet.</p>}
      <label className="mt-6 flex gap-2"><input type="checkbox" checked={consent()} onChange={(e) => setConsent(e.target.checked)} />If I win Customer of the Month, my first name may appear on the Winners page.</label>
      <p className="mt-6 text-[13px] text-muted-foreground">We store your number, name, orders and choices to run your orders. Delete everything on request:{" "}
        <button className="underline" onClick={() => { if (confirm("Delete everything saved on this phone?")) { Object.keys(localStorage).filter((k) => k.startsWith("ps.")).forEach((k) => localStorage.removeItem(k)); location.hash = "/"; location.reload() } }}>clear this phone</button>.</p></section>
    <section aria-label="Streaks"><h2 className="t-section">Day streak</h2>
      <p className="mt-1"><b className="display !text-[44px]">{s.n}</b> {s.n === 1 ? "day" : "days"} in a row with a spin. Best: {s.best}.</p>
      <p className="mt-1 text-[13px] text-muted-foreground">{s.today ? "You spun today." : s.n > 0 ? "Spin today to keep it going." : "Spin a pack to start one."}</p>
      <h2 className="t-section mt-8">Order streak</h2><p className="mt-1 text-muted-foreground">Paid orders no more than 30 days apart. You have {os.n}.{os.n > 0 ? ` Your streak started ${dateOf(Math.floor(os.start / 86400000))}.` : ""}</p>
      <ul className="mt-3 space-y-2">{REWARD_STEPS.map((r) => { const got = claims().includes(claimKey(r.at, os.start)), can = os.n >= r.at && !got
        return <li key={r.at} className={`flex items-center gap-3 border p-3 ${os.n >= r.at ? "border-[var(--flame)]" : "border-border text-muted-foreground"}`}><b className="mono w-14">{r.at} orders</b><span className="flex-1">{r.label}</span>
          {got ? <span className="font-semibold">Claimed</span> : <Btn variant={can ? "flame" : "secondary"} disabled={!can} className="!h-11" onClick={() => claimReward(r.at)}>{can ? "Claim" : `${r.at - os.n} to go`}</Btn>}</li> })}</ul>
      {rewards.length > 0 && <p className="mt-3 font-semibold">Waiting in your next order: {rewards.map((r) => r.text).join(", ")}.</p>}
      <p className="mt-6 text-muted-foreground">Paid so far: {mk(spent)} across {orders.filter((o) => o.status === "Paid" || o.status === "Delivered").length} orders. <a href="#/orders" className="font-semibold text-accent underline">All orders</a></p></section>
  </div></Page>)
}
