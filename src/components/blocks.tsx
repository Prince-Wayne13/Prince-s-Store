import { useEffect, useState, type ReactNode } from "react"
import { Icon } from "../ui/icons"
const SLIDES = ["law", "itachi", "levi", "ace"]
const corners = ["left-3 top-3 border-l border-t", "right-3 top-3 border-r border-t", "bottom-3 left-3 border-b border-l", "bottom-3 right-3 border-b border-r"]
export function HeroSlides({ children }: { children: ReactNode }) {
  const [i, set] = useState(0), [paused, pause] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches)
  useEffect(() => { if (paused) return; const t = setTimeout(() => set((i + 1) % SLIDES.length), 5000); return () => clearTimeout(t) }, [i, paused])
  return (<section className="relative overflow-hidden border border-border bg-[var(--deep)] text-[var(--palladian)]">
    <div aria-hidden="true" className="relative aspect-[4/5] md:absolute md:inset-0 md:aspect-auto">
      {SLIDES.map((n, j) => <picture key={n} className="slide" data-on={i === j}><source media="(max-width: 767px)" srcSet={`/hero/${n}-m.webp`} /><img src={`/hero/${n}.webp`} alt="" /></picture>)}
      <div className="absolute inset-0 bg-gradient-to-t from-[var(--deep)] via-transparent to-transparent md:bg-gradient-to-r md:via-[var(--deep)]/55" />
    </div>
    <div className="relative px-5 pb-16 pt-2 sm:px-10 md:flex md:min-h-[540px] md:flex-col md:justify-center md:pt-10">{children}
      <div className="mt-6 flex items-center gap-2">{SLIDES.map((n, j) => <button key={n} aria-label={`Picture ${j + 1}`} aria-pressed={i === j} onClick={() => set(j)} className="grid h-8 w-8 place-items-center"><span className={`h-1 w-8 ${i === j ? "bg-[var(--flame)]" : "bg-white/40"}`} /></button>)}
        <button onClick={() => pause(!paused)} aria-label={paused ? "Play the pictures" : "Pause the pictures"} title={paused ? "Play" : "Pause"} className="ml-2 grid size-11 place-items-center"><Icon name={paused ? "play" : "pause"} size={18} /></button></div></div>
    {corners.map((c) => <span key={c} aria-hidden="true" className={`absolute size-4 text-white/50 ${c}`} />)}
  </section>)
}
export function CutoutCard({ src, pin, label, title, description, cta, href }: { src: string; pin: string; label: string; title: string; description: string; cta: string; href: string }) {
  return (<a href={href} className="lift flex w-full flex-col overflow-hidden rounded-ctl border border-border bg-card hover:border-foreground/60">
    <div className="relative h-20 overflow-hidden sm:h-28"><img src={src} alt="" className="size-full object-cover" />
      <span className="absolute bottom-0 left-0 bg-card px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{label}</span>
      <span className="absolute right-0 top-0 bg-primary px-3 py-1.5 text-[12px] font-semibold text-primary-foreground">{pin}</span></div>
    <div className="flex flex-1 flex-col px-3 pb-4 pt-3 sm:px-5 sm:pb-5 sm:pt-4"><h3 className="t-section !text-[18px]">{title}</h3><p className="mt-1.5 text-[13px] text-muted-foreground sm:text-[14px]">{description}</p>
      <span className="mt-auto inline-flex items-center gap-2 pt-4 font-semibold">{cta}<Icon name="arrowRight" /></span></div></a>)
}
