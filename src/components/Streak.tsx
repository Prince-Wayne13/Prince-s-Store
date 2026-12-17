import { claimKey, claimReward, claims, orderStreak, pity, PITY_AT, REWARD_STEPS, streakInfo } from "../lib/server"
import { dayNo } from "../lib/store"
import { session } from "../lib/auth"
import { Btn } from "../app/ui"
// Order streak ladder with claim buttons. Used by the nav meter and the profile.
export function Rewards() {
  const os = orderStreak()
  return (<ul className="space-y-2">{REWARD_STEPS.map((r) => { const got = os.n > 0 && claims().includes(claimKey(r.at, os.start)), can = os.n >= r.at && !got
    return <li key={r.at} className="border border-border p-3"><div className="flex items-center gap-3"><span className="flex-1"><b>{r.label}</b><br /><span className="text-[12px] text-muted-foreground">at {r.at} paid orders</span></span>
      {got ? <b>Claimed</b> : can && !session() ? <a href="#/login" className="font-semibold text-accent underline">Log in to claim</a> : can ? <Btn variant="flame" onClick={() => claimReward(r.at)}>Claim</Btn> : <span className="mono text-[12px]">{r.at - os.n} to go</span>}</div>
      <div className="mt-2 h-1.5 bg-muted"><div className="h-1.5 bg-[var(--flame)]" style={{ width: `${Math.min(100, (os.n / r.at) * 100)}%` }} /></div></li> })}</ul>)
}
export function Week() {
  const s = streakInfo(), today = dayNo()
  return (<ol aria-label="Last 7 days" className="grid grid-cols-7 gap-1">{Array.from({ length: 7 }, (_, i) => { const d = today - 6 + i, lit = s.n > 0 && d <= s.last && d > s.last - s.n
    return <li key={d} aria-label={lit ? "spun" : "no spin"} className={`grid h-8 place-items-center border text-[11px] font-semibold ${lit ? "border-[var(--flame)] bg-[var(--flame)] text-[var(--deep)]" : "border-border text-muted-foreground"}`}>{"TFSSMTW"[((d % 7) + 7) % 7]}</li> })}</ol>)
}
export function StreakPanel() {
  const s = streakInfo()
  return (<div className="space-y-4">
    <div><p className="eyebrow">Day streak</p><p><b className="text-[28px]">{s.n}</b> {s.n === 1 ? "day" : "days"} in a row. Best {s.best}.</p><div className="mt-2"><Week /></div>
      <p className="mt-1 text-[12px] text-muted-foreground">{s.today ? "Done for today." : "Spin a pack today to keep it going."} For bragging rights, no reward yet.</p></div>
    <div><p className="eyebrow">Order streak (orders within 30 days)</p><div className="mt-2"><Rewards /></div></div>
    <p className="text-[12px] text-muted-foreground">Guaranteed Legendary: {pity()} of {PITY_AT} packs.</p></div>)
}
