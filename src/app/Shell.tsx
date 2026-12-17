import { useState } from "react"
import { cx } from "../lib/cx"
import { useRoute } from "./router"
import { cartCount, useTick } from "../lib/server"
import { Icon, type IconName } from "../ui/icons"
const LINKS: [string, string, IconName][] = [["Home", "/", "home"], ["Shop", "/shop", "box"], ["Packs", "/packs", "box"], ["Sizes", "/sizes", "file"], ["Custom", "/custom", "file"], ["Orders", "/orders", "receipt"], ["Winners", "/winners", "file"], ["FAQ", "/faq", "receipt"], ["Cart", "/cart", "truck"], ["Board", "/board", "file"], ["Ideas", "/ideas", "receipt"], ["My anime", "/my-anime", "user"], ["Account", "/account", "user"], ["Pick your style", "/welcome", "home"]]
const TOP = ["Home", "Shop", "Packs", "My anime", "Orders", "Account", "Cart"]
const Name = () => <a href="#/" className="display !text-[20px] !leading-none">Prince's</a>
export function Nav() {
  const r = useRoute(); useTick(); const n = cartCount(); const [min, setMin] = useState(false)
  const on = (p: string) => (p === "/" ? r.path === "/" : r.path.startsWith(p))
  return (<>
    {min && <header className="sticky top-0 z-40 hidden h-16 justify-center pt-3 md:flex"><nav aria-label="Main (minimised)" className="nav-in flex items-center gap-1 rounded-ctl border border-border bg-card p-1 shadow-lg">
      {LINKS.map(([l, p, i]) => <a key={p} href={"#" + p} title={l} aria-label={l} className={cx("grid size-9 place-items-center", on(p) && "bg-black/[.08]")}><Icon name={i} size={18} /></a>)}
      <button aria-label="Expand the menu" onClick={() => setMin(false)} className="grid size-9 place-items-center"><Icon name="expand" size={18} /></button></nav></header>}
    <header className={cx("sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur", min && "md:hidden")}><div className="wrap nav-in flex h-14 items-center gap-4 md:h-16"><Name />
      <nav aria-label="Main" className="mx-auto hidden gap-1 md:flex">{LINKS.filter(([l]) => TOP.includes(l)).map(([l, p, i]) => <a key={p} href={"#" + p} aria-current={on(p) ? "page" : undefined} className={cx("relative inline-flex h-9 items-center gap-2 px-3.5 font-semibold", on(p) ? "text-foreground" : "text-muted-foreground")}><Icon name={i} size={16} />{l}{p === "/cart" && n > 0 && ` (${n})`}{on(p) && <span className="absolute inset-x-3 -bottom-[13px] h-[2px] bg-accent" />}</a>)}</nav>
      <button aria-label="Minimise the menu" onClick={() => setMin(true)} className="hidden size-9 place-items-center md:grid"><Icon name="collapse" size={18} /></button></div></header>
    <nav aria-label="Main (phone)" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] md:hidden">
      {LINKS.filter(([l]) => ["Home", "Shop", "Packs", "Account", "Cart"].includes(l)).map(([l, p, i]) => <a key={p} href={"#" + p} className={cx("relative flex h-14 flex-col items-center justify-center gap-1 text-[11px] font-semibold", on(p) ? "text-foreground" : "text-muted-foreground")}><Icon name={i} size={18} />{l}{on(p) && <span className="absolute inset-x-4 top-0 h-[3px] bg-accent" />}</a>)}
    </nav></>)
}
export const Footer = () => (<footer className="mt-24 bg-footer text-[var(--palladian)]"><div className="wrap pb-10 pt-16">
  <p aria-hidden="true" className="display select-none !text-[clamp(56px,15vw,200px)] !leading-[0.8]">Prince's</p>
  <div className="mt-12 flex flex-wrap gap-x-10 gap-y-3 border-t border-footer-line pt-6">{[...LINKS, ["Admin", "/admin"]].map(([l, p]) => <a key={p} href={"#" + p} className="hover:underline">{l}</a>)}</div>
  <p className="mt-6 text-[12px] text-footer-muted">© {new Date().getFullYear()} Prince's Store</p></div></footer>)
