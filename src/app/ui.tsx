import type { ReactNode, ButtonHTMLAttributes } from "react"
import { cx } from "../lib/cx"
export const Btn = ({ variant = "primary", className, ...r }: { variant?: "primary" | "secondary" | "flame" } & ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button {...r} className={cx("inline-flex h-11 items-center justify-center gap-2 rounded-ctl px-5 text-[14px] font-semibold transition-colors disabled:opacity-40",
    variant === "primary" && "bg-primary text-primary-foreground hover:bg-[var(--deep)]", variant === "secondary" && "border border-foreground/60 hover:bg-muted", variant === "flame" && "bg-[var(--flame)] text-[var(--deep)] hover:brightness-95", className)} />)
export const Link = ({ href, children, variant = "primary" }: { href: string; children: ReactNode; variant?: "primary" | "secondary" | "flame" }) => (
  <a href={href} className={cx("inline-flex h-11 items-center justify-center rounded-ctl px-5 text-[14px] font-semibold transition-colors",
    variant === "primary" && "bg-primary text-primary-foreground", variant === "secondary" && "border border-foreground/60 hover:bg-muted", variant === "flame" && "bg-[var(--flame)] text-[var(--deep)] hover:brightness-95")}>{children}</a>)
export const Page = ({ title, lead, children }: { title: string; lead?: string; children: ReactNode }) => (
  <main id="main" className="wrap py-10 md:py-14"><h1 className="t-page" tabIndex={-1}>{title}</h1>{lead && <p className="mt-3 max-w-[60ch] text-[16px] text-muted-foreground">{lead}</p>}<div className="mt-8">{children}</div></main>)
