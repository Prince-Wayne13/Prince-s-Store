import { useEffect, useState } from "react"
import { currentUser } from "../lib/auth"
import { cx } from "../lib/cx"
import { useRoute } from "./router"
import { cartCount, orderStreak, REWARD_STEPS, streak, useTick } from "../lib/server"
import { read, write } from "../lib/store"
import { Icon, type IconName } from "../ui/icons"
import { StreakPanel } from "../components/Streak"
type L = [string, string, IconName]
const MAIN: L[] = [["Home", "/", "home"], ["Shop", "/shop", "box"], ["Packs", "/packs", "gift"], ["Custom", "/custom", "image"], ["Orders", "/orders", "receipt"]]
const MORE: L[] = [["Sizes", "/sizes", "sliders"], ["My interests", "/interests", "heart"], ["Winners", "/winners", "trophy"], ["Pulls board", "/board", "file"], ["Suggestions", "/ideas", "chat"], ["FAQ", "/faq", "help"], ["Log in", "/login", "user"]]
const theme = () => document.documentElement.dataset.theme ?? "light"
export const toggleTheme = () => { const t = theme() === "dark" ? "light" : "dark"; document.documentElement.dataset.theme = t; write("theme", t) }
export const isDark = () => (read("theme", theme()) === "dark")
const icon = "grid size-11 shrink-0 place-items-center"
export function Nav() {
  const r = useRoute(); useTick(); const me = currentUser(); const n = cartCount(), days = streak(), os = orderStreak(), [open, setOpen] = useState<"" | "streak" | "more">("")
  useEffect(() => setOpen(""), [r.path])
  useEffect(() => { const f = (e: KeyboardEvent) => e.key === "Escape" && setOpen(""); addEventListener("keydown", f); return () => removeEventListener("keydown", f) }, [])
  const on = (p: string) => (p === "/" ? r.path === "/" : r.path.startsWith(p))
  const next = REWARD_STEPS.find((s) => s.at > os.n)?.at ?? 5, toggle = (k: "streak" | "more") => setOpen(open === k ? "" : k)
  const item = ([l, p, i]: L) => <a key={p} href={"#" + p} className={cx("flex h-11 items-center gap-3 px-3 font-semibold hover:bg-muted", on(p) && "bg-muted")}><Icon name={i} />{l}</a>
  return (<>
    {open && <div className="modal fixed inset-0 z-30" onClick={() => setOpen("")} />}
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur"><div className="wrap relative flex h-16 items-center gap-1 !px-3 md:!px-6">
      <a href="#/" className="display mr-auto !text-[20px] !leading-none">Prince's</a>
      <nav aria-label="Main" className="mr-auto hidden items-center lg:flex">{MAIN.map(([l, p]) => <a key={p} href={"#" + p} aria-current={on(p) ? "page" : undefined} className={cx("relative px-3 py-2 font-semibold", !on(p) && "text-muted-foreground")}>{l}{on(p) && <span className="absolute inset-x-3 bottom-0 h-[2px] bg-accent" />}</a>)}
        <button data-tour="more" aria-expanded={open === "more"} onClick={() => toggle("more")} className="flex items-center gap-1 px-3 py-2 font-semibold text-muted-foreground">More <Icon name="chevDown" size={14} /></button></nav>
      {me && <button aria-expanded={open === "streak"} aria-label={`${days}-day streak, ${os.n} order streak. Show details`} onClick={() => toggle("streak")} className="flex h-11 items-center gap-2 px-2">
        <Icon name="flame" size={20} className={days > 0 ? "fill-[var(--flame)] text-accent" : "text-muted-foreground"} />
        <span className="flex flex-col gap-1"><b className="text-left leading-none">{days}</b><span className="block h-1.5 w-10 bg-muted sm:w-16"><span className="block h-1.5 bg-[var(--flame)]" style={{ width: `${Math.min(100, (os.n / next) * 100)}%` }} /></span></span></button>}
      {me?.admin && <a href="#/admin" className="px-2 font-semibold text-accent">Admin</a>}
      <button aria-label="Switch light or dark" onClick={toggleTheme} className={icon}><Icon name={theme() === "dark" ? "sun" : "moon"} size={20} /></button>
      <a href="#/account" aria-label="Your profile" className={cx(icon, on("/account") && "text-accent")}><Icon name="user" size={20} /></a>
      <a href="#/cart" aria-label={`Cart, ${n} items`} className={cx(icon, "relative hidden lg:grid", on("/cart") && "text-accent")}><Icon name="cart" size={20} />{n > 0 && <b className="round absolute right-0 top-1 min-w-4 bg-[var(--flame)] px-1 text-center text-[10px] text-[var(--deep)]">{n}</b>}</a>
      {open === "streak" && <div role="dialog" aria-label="Your streaks" className="absolute right-3 top-[66px] max-h-[75dvh] w-[min(360px,calc(100vw-24px))] overflow-y-auto border border-border p-4 shadow-xl"><StreakPanel /><a href="#/account" className="mt-3 inline-block font-semibold text-accent underline">Open your profile</a></div>}
    </div></header>
    {open === "more" && <div data-tour="menu" className="fixed bottom-14 right-0 z-40 w-full border border-border p-2 shadow-xl lg:bottom-auto lg:right-[max(24px,calc((100vw-1200px)/2))] lg:top-16 lg:w-60"><div className="lg:hidden">{[MAIN[3], MAIN[4]].map(item)}</div>{MORE.filter(([l]) => !me || l !== "Log in").map(item)}<button className="flex h-11 w-full items-center gap-3 px-3 font-semibold hover:bg-muted" onClick={() => { setOpen(""); dispatchEvent(new Event("ps-tour")) }}><Icon name="help" />Take the tour</button></div>}
    <nav aria-label="Main (phone)" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] lg:hidden">
      {[...MAIN.slice(0, 3), ["Cart", "/cart", "cart"] as L].map(([l, p, i]) => <a key={p} href={"#" + p} className={cx("flex h-14 flex-col items-center justify-center gap-1 text-[11px] font-semibold", on(p) ? "text-accent" : "text-muted-foreground")}><Icon name={i} size={18} />{l}{p === "/cart" && n > 0 ? ` (${n})` : ""}</a>)}
      <button data-tour="more" aria-expanded={open === "more"} onClick={() => toggle("more")} className="flex h-14 flex-col items-center justify-center gap-1 text-[11px] font-semibold text-muted-foreground"><Icon name="menu" size={18} />More</button></nav></>)
}
const COLS: [string, L[]][] = [["Buy", [...MAIN.slice(1, 4), MORE[0]]], ["Yours", [["Profile", "/account", "user"], MAIN[4], MORE[1], ["Cart", "/cart", "cart"], MORE[6]]], ["Community", MORE.slice(2, 6)]]
export const Footer = () => (<footer className="mt-16 bg-footer text-[var(--palladian)]"><div className="wrap pb-8 pt-10">
  <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">{COLS.map(([h, ls]) => <div key={h}><p className="eyebrow !text-[var(--flame)]">{h}</p><ul className="mt-2">{ls.filter(([l]) => l !== "Log in" || !currentUser()).map(([l, p]) => <li key={p}><a href={"#" + p} className="inline-block py-1.5 hover:underline">{l}</a></li>)}</ul></div>)}</div>
  <p aria-hidden="true" className="display mt-6 select-none !text-[clamp(56px,15vw,200px)] !leading-[0.8]">Prince's</p>
  <p className="mt-6 text-[12px] text-footer-muted">© {new Date().getFullYear()} Prince's Store · <a href="#/privacy" className="underline">Privacy</a></p></div></footer>)
