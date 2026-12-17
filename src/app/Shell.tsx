import { cx } from "../lib/cx"
import { useRoute } from "./router"
import { getCart, useTick } from "../lib/server"
const LINKS = [["Home", "/"], ["Packs", "/packs"], ["Sizes", "/sizes"], ["Winners", "/winners"], ["Cart", "/cart"]] as const
export function Nav() {
  const r = useRoute(); useTick(); const n = getCart().length
  const on = (p: string) => (p === "/" ? r.path === "/" : r.path.startsWith(p))
  return (<>
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur"><div className="wrap flex h-14 items-center gap-6 md:h-16">
      <a href="#/" className="font-[var(--font-display)] text-[18px] font-extrabold uppercase tracking-tight">Prince's <span className="text-accent">Store</span></a>
      <nav className="ml-auto hidden gap-1 md:flex" aria-label="Main">{LINKS.map(([l, p]) => <a key={p} href={"#" + p} aria-current={on(p) ? "page" : undefined} className={cx("relative px-3 py-2 text-[14px] font-semibold", on(p) ? "text-foreground" : "text-muted-foreground hover:text-foreground")}>{l}{p === "/cart" && n > 0 && <b className="ml-1 text-accent">{n}</b>}{on(p) && <span className="absolute inset-x-3 bottom-0 h-[2px] bg-[var(--flame)]" />}</a>)}</nav>
    </div></header>
    <nav aria-label="Main (phone)" className="fixed inset-x-0 bottom-0 z-40 flex border-t border-border bg-background pb-[env(safe-area-inset-bottom)] md:hidden">
      {LINKS.filter(([l]) => l !== "Sizes").map(([l, p]) => <a key={p} href={"#" + p} aria-current={on(p) ? "page" : undefined} className={cx("flex h-14 flex-1 items-center justify-center text-[13px] font-semibold", on(p) ? "bg-primary text-primary-foreground" : "text-muted-foreground")}>{l}{p === "/cart" && n > 0 ? ` (${n})` : ""}</a>)}
    </nav></>)
}
export const Footer = () => (<footer className="deep-panel mt-16"><div className="wrap flex flex-col gap-2 py-10 text-[14px]"><div className="font-[var(--font-display)] text-[20px] font-extrabold uppercase">Prince's Store</div><p className="text-[var(--oat)]">Anime stickers. Open a pack, find your favourites.</p><p className="text-[12px] text-[var(--oat)]/70">Demo version. Prices and the shop number are not set yet.</p></div></footer>)
