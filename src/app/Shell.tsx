import { useEffect, useRef, useState, type KeyboardEvent as ReactKey, type MouseEvent } from "react"
import { currentUser } from "../lib/auth"
import { cx } from "../lib/cx"
import { useRoute } from "./router"
import { cartCount, orderStreak, REWARD_STEPS, streak, useTick } from "../lib/server"
import { read } from "../lib/store"
import { theme, toggleTheme } from "../lib/theme"
import { Icon, type IconName } from "../ui/icons"
import { Logo } from "../ui/Logo"
import { StreakPanel } from "../components/Streak"
import { useScrollLock } from "../lib/lock"
import { guideLabel } from "../components/Tour"
type L = [string, string, IconName]
const MAIN: L[] = [["Home", "/", "home"], ["Shop", "/shop", "box"], ["Packs", "/packs", "gift"], ["Custom", "/custom", "image"], ["Orders", "/orders", "receipt"]]
const MORE: L[] = [["Sizes", "/sizes", "sliders"], ["My interests", "/interests", "heart"], ["Winners", "/winners", "trophy"], ["Pulls board", "/board", "file"], ["Suggestions", "/ideas", "chat"], ["FAQ", "/faq", "help"], ["Log in", "/login", "user"]]
const icon = "grid size-11 shrink-0 place-items-center"
// One line under the names a tester did not understand (Test 1, issue 6)
const SUB: Record<string, string> = { "/winners": "Top 2 buyers each month win a prize", "/board": "Packs buyers showed off", "/interests": "Sorts the shop for you" }
export function Nav() {
  const r = useRoute(); useTick(); const me = currentUser(), n = cartCount(), days = streak(), os = orderStreak(), [open, setOpen] = useState<"" | "streak" | "more">("")
  const trigger = useRef<HTMLElement | null>(null), menu = useRef<HTMLDivElement>(null), was = useRef("")
  // Phones: the page behind a menu must not move. Desktop dropdowns do not need it.
  useScrollLock(!!open && !matchMedia("(min-width: 1024px)").matches)
  useEffect(() => setOpen(""), [r.path])
  useEffect(() => { const f = (e: KeyboardEvent) => e.key === "Escape" && setOpen(""); addEventListener("keydown", f); return () => removeEventListener("keydown", f) }, [])
  // Focus moves into the menu when it opens and returns to the button that opened it when it closes.
  useEffect(() => {
    if (open === "more") menu.current?.querySelector<HTMLElement>("a,button")?.focus()
    else if (was.current === "more" && trigger.current && (!document.activeElement || document.activeElement === document.body || menu.current?.contains(document.activeElement))) trigger.current.focus()
    was.current = open
  }, [open])
  const trap = (e: ReactKey<HTMLDivElement>) => {
    if (e.key !== "Tab") return
    const all = [...e.currentTarget.querySelectorAll<HTMLElement>("a,button")].filter((x) => x.offsetParent), first = all[0], last = all[all.length - 1]
    if (document.activeElement === (e.shiftKey ? first : last)) { e.preventDefault(); (e.shiftKey ? last : first)?.focus() }
  }
  // On a phone only Home shows the top bar. Every other page has the bottom bar, so the top one only took space.
  const bare = r.path !== "/"
  const on = (p: string) => (p === "/" ? r.path === "/" : r.path.startsWith(p))
  const next = REWARD_STEPS.find((s) => s.at > os.n)?.at ?? 5
  const toggle = (k: "streak" | "more", e: MouseEvent<HTMLElement>) => { trigger.current = e.currentTarget; setOpen(open === k ? "" : k) }
  // State isolation: while a menu is open, a link first closes it, then navigates. The page behind never changes underneath it.
  const to = (e: MouseEvent<HTMLAnchorElement>, p: string) => {
    if (!open || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    e.preventDefault(); setOpen("")
    requestAnimationFrame(() => requestAnimationFrame(() => { if (location.hash.replace(/^#/, "") === p || (p === "/" && !location.hash)) window.scrollTo(0, 0); else location.hash = p }))
  }
  const item = ([l, p, i]: L) => <a key={p} href={"#" + p} onClick={(e) => to(e, p)} aria-current={on(p) ? "page" : undefined} className={cx("flex min-h-12 items-center gap-3 rounded-ctl px-3 py-1 font-semibold hover:bg-muted active:bg-muted lg:min-h-11", on(p) && "bg-muted")}><Icon name={i} /><span className="leading-tight">{l}{SUB[p] && <span className="block text-[12px] font-normal text-muted-foreground">{SUB[p]}</span>}</span></a>
  const nav = (p: string) => (e: MouseEvent<HTMLAnchorElement>) => to(e, p)
  return (<>
    {open && <div className="modal fixed inset-0 z-30 bg-black/20" onClick={() => setOpen("")} />}
    <header className={cx("sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur", bare && "nav-bare max-lg:hidden")}><div className="wrap relative flex h-16 items-center gap-1 !px-3 md:!px-6">
      <a href="#/" onClick={nav("/")} className="display mr-auto flex items-center gap-2 whitespace-nowrap !text-[20px] !leading-none"><Logo className="h-8 w-auto" />Prince's Store</a>
      <nav aria-label="Main" className="mr-auto hidden items-center lg:flex">{MAIN.map(([l, p]) => <a key={p} href={"#" + p} onClick={nav(p)} aria-current={on(p) ? "page" : undefined} className={cx("relative px-3 py-2 font-semibold", !on(p) && "text-muted-foreground")}>{l}{on(p) && <span className="absolute inset-x-3 bottom-0 h-[2px] bg-accent" />}</a>)}
        <button data-tour="more" aria-expanded={open === "more"} aria-haspopup="true" onClick={(e) => toggle("more", e)} className="flex items-center gap-1 px-3 py-2 font-semibold text-muted-foreground">More <Icon name="chevDown" size={14} /></button></nav>
      {me && <button aria-expanded={open === "streak"} aria-label={`${days}-day streak, ${os.n} order streak. Show details`} onClick={(e) => toggle("streak", e)} className="flex h-11 items-center gap-2 px-2">
        <Icon name="flame" size={20} className={days > 0 ? "fill-[var(--flame)] text-accent" : "text-muted-foreground"} />
        <span className="flex flex-col gap-1"><b className="text-left leading-none">{days}</b><span className="block h-1.5 w-10 bg-muted sm:w-16"><span className="block h-1.5 bg-[var(--flame)]" style={{ width: `${Math.min(100, (os.n / next) * 100)}%` }} /></span></span></button>}
      {me?.admin && <a href="#/admin" className="px-2 font-semibold text-accent">Admin</a>}
      <button aria-label={theme() === "dark" ? "Switch to light mode" : "Switch to dark mode"} onClick={toggleTheme} className={icon}><Icon name={theme() === "dark" ? "sun" : "moon"} size={20} /></button>
      <a href="#/account" onClick={nav("/account")} aria-label="Your profile" className={cx(icon, on("/account") && "text-accent")}><Icon name="user" size={20} /></a>
      <a href="#/cart" onClick={nav("/cart")} aria-label={`Cart, ${n} items`} className={cx(icon, "relative hidden lg:grid", on("/cart") && "text-accent")}><Icon name="cart" size={20} />{n > 0 && <b className="round absolute right-0 top-1 min-w-4 bg-[var(--flame)] px-1 text-center text-[10px] text-[var(--deep)]">{n}</b>}</a>
      {open === "streak" && <div role="dialog" aria-label="Your streaks" className="absolute right-3 top-[66px] max-h-[75dvh] w-[min(360px,calc(100vw-24px))] overflow-y-auto overscroll-contain border border-border p-4 shadow-xl"><StreakPanel /><a href="#/account" className="mt-3 inline-block font-semibold text-accent underline">Open your profile</a></div>}
    </div></header>
    {open === "more" && <div ref={menu} data-tour="menu" role="dialog" aria-modal="true" aria-label="More" onKeyDown={trap} className="more-menu soft soft-card fixed inset-x-0 z-40 flex flex-col overflow-hidden lg:inset-x-auto lg:right-[max(24px,calc((100vw-1200px)/2))] lg:top-16 lg:w-60">
      <div className="flex shrink-0 items-center justify-between !rounded-none border-b border-border pl-5 pr-2 lg:hidden"><p className="t-section">More</p><button aria-label="Close menu" onClick={() => setOpen("")} className={cx(icon, "text-[24px]")}>×</button></div>
      <div className="grid min-h-0 flex-1 grid-cols-2 overflow-y-auto overscroll-contain p-2 lg:block"><div className="contents lg:hidden">{[MAIN[3], MAIN[4], ["Profile", "/account", "user"] as L].map(item)}<button onClick={toggleTheme} className="flex min-h-12 items-center gap-3 rounded-ctl px-3 py-1 text-left font-semibold hover:bg-muted active:bg-muted"><Icon name={theme() === "dark" ? "sun" : "moon"} />{theme() === "dark" ? "Light mode" : "Dark mode"}</button></div>{MORE.filter(([l]) => !me || l !== "Log in").map(item)}</div>
      <button className="flex min-h-12 w-full items-center gap-3 !rounded-none border-t border-border px-5 font-semibold hover:bg-muted active:bg-muted lg:min-h-11 lg:px-5" onClick={() => { setOpen(""); dispatchEvent(new Event("ps-tour")) }}><Icon name="help" />{guideLabel()}</button></div>}
    {/* Phone: the cart floats at the top right, always one tap away, and never takes a slot from the bottom bar. */}
    {!open && r.path !== "/cart" && r.path !== "/welcome" && <nav aria-label="Cart" className={cx("cart-fab fixed right-3 z-40 lg:hidden", bare ? "top-3" : "top-[4.75rem]")}>
      <a href="#/cart" onClick={nav("/cart")} aria-label={`Cart, ${n} items`} className="relative grid size-12 place-items-center rounded-full border border-border bg-card shadow-lg active:scale-95"><Icon name="cart" size={22} />
        {n > 0 && <b className="round absolute -right-1 -top-1 min-w-5 bg-[var(--flame)] px-1 text-center text-[11px] text-[var(--deep)]">{n}</b>}</a></nav>}
    <nav aria-label="Main (phone)" className="bottom-bar fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-border bg-card lg:hidden">
      {MAIN.slice(0, 3).map(([l, p, i]) => <a key={p} href={"#" + p} onClick={nav(p)} className={cx("flex h-14 flex-col items-center justify-center gap-1 text-[11px] font-semibold", on(p) ? "text-accent" : "text-muted-foreground")}><Icon name={i} size={18} />{l}</a>)}
      <button data-tour="more" aria-expanded={open === "more"} aria-haspopup="true" onClick={(e) => toggle("more", e)} className="flex h-14 flex-col items-center justify-center gap-1 text-[11px] font-semibold text-muted-foreground"><Icon name="menu" size={18} />More</button></nav></>)
}
const COLS: [string, L[]][] = [["Buy", [...MAIN.slice(1, 4), MORE[0]]], ["Yours", [["Profile", "/account", "user"], MAIN[4], MORE[1], ["Cart", "/cart", "cart"], MORE[6]]], ["Community", MORE.slice(2, 6)]]
export const Footer = () => (<footer className="relative mt-16 overflow-hidden border-t-4 border-[var(--flame)] bg-footer text-[var(--palladian)]">
  <img src="/hero/levi.webp" alt="" loading="lazy" className="absolute inset-y-0 right-0 hidden h-full w-1/2 object-cover opacity-25 [mask-image:linear-gradient(to_right,transparent,black)] md:block" />
  <svg aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 h-full w-1/5 text-[var(--flame)] opacity-40 [mask-image:linear-gradient(to_right,transparent,black_60%)]">
    <defs><pattern id="hex" width="42" height="72.75" patternUnits="userSpaceOnUse"><path d="M21 0 42 12.12V36.37L21 48.5 0 36.37V12.12ZM21 48.5V72.75" fill="none" stroke="currentColor" strokeWidth="1.5" /></pattern></defs>
    <rect width="100%" height="100%" fill="url(#hex)" />
  </svg>
  <div className="wrap relative pb-8 pt-10">
  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-8"><p className="display !text-[clamp(28px,5vw,44px)] !leading-none">Stick what you love.</p>
    <div className="flex flex-wrap gap-3"><a href="#/shop" className="inline-flex h-11 items-center gap-2 rounded-ctl bg-[var(--flame)] px-5 font-semibold text-[var(--deep)]"><Icon name="box" />Shop stickers</a>
      <a href="#/packs" className="inline-flex h-11 items-center gap-2 rounded-ctl border border-white/50 px-5 font-semibold"><Icon name="gift" />Open a pack</a></div></div>
  <div className="mt-8 grid grid-cols-2 gap-8 sm:grid-cols-3">{COLS.map(([h, ls]) => <div key={h}><p className="eyebrow !text-[var(--flame)]">{h}</p><ul className="mt-2">{ls.filter(([l]) => l !== "Log in" || !currentUser()).map(([l, p, i]) => <li key={p}><a href={"#" + p} className="inline-flex items-center gap-2 py-2 hover:text-[var(--flame)]"><Icon name={i} />{l}</a></li>)}</ul></div>)}</div>
  <p aria-hidden="true" className="display mt-8 flex select-none items-center gap-[0.25em] whitespace-nowrap !text-[clamp(32px,8vw,104px)] !leading-none"><Logo className="h-[1.1em] w-auto shrink-0" />Prince's Store</p>
  <p className="mt-6 text-[12px] text-footer-muted">© {new Date().getFullYear()} Prince's Store · <a href="#/privacy" className="underline">Privacy</a></p></div>
  {["left-3 top-3 border-l border-t", "right-3 top-3 border-r border-t", "bottom-3 left-3 border-b border-l", "bottom-3 right-3 border-b border-r"].map((c) => <span key={c} aria-hidden="true" className={`absolute size-4 text-white/50 ${c}`} />)}
</footer>)
