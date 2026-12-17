import type { ReactNode, ButtonHTMLAttributes } from "react"
import { cx } from "../lib/cx"
export const Btn = ({ variant = "primary", className, ...r }: { variant?: "primary" | "secondary" | "flame" } & ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button {...r} className={cx("inline-flex h-11 items-center justify-center gap-2 rounded-ctl px-5 text-[14px] font-semibold transition-colors disabled:opacity-40",
    variant === "primary" && "bg-primary text-primary-foreground hover:opacity-90", variant === "secondary" && "border border-foreground/60 hover:bg-muted", variant === "flame" && "bg-[var(--flame)] text-[var(--deep)] hover:brightness-95", className)} />)
export const Link = ({ href, children, variant = "primary" }: { href: string; children: ReactNode; variant?: "primary" | "secondary" | "flame" }) => (
  <a href={href} className={cx("inline-flex h-11 items-center justify-center rounded-ctl px-5 text-[14px] font-semibold transition-colors",
    variant === "primary" && "bg-primary text-primary-foreground", variant === "secondary" && "border border-foreground/60 hover:bg-muted", variant === "flame" && "bg-[var(--flame)] text-[var(--deep)] hover:brightness-95")}>{children}</a>)
export const Page = ({ title, lead, children, steps }: { title: string; lead?: string; steps?: string[]; children: ReactNode }) => (
  <main id="main" className="wrap py-8 md:py-10"><h1 className="t-page" tabIndex={-1}>{title}</h1>{lead && <p className="mt-2 max-w-[60ch] text-[16px] text-muted-foreground">{lead}</p>}{steps && <details className="mt-3"><summary className="hit cursor-pointer font-semibold underline">How it works</summary><ol className="mt-3 grid gap-3 sm:grid-cols-3">{steps.map((s, i) => <li key={s} className="flex gap-3 border border-border p-3"><b className="mono text-accent">{i + 1}</b><span>{s}</span></li>)}</ol></details>}<div className="mt-6">{children}</div></main>)
