import { useEffect, useRef, type ReactNode } from "react"
import { cx } from "../lib/cx"

/**
 * Section band (PROPOSED). A patterned strip behind one section so sections read as separate areas.
 * It never fills the whole width: `cover` is 80 to 100 (percent) and is different on each section,
 * anchored to one side so the page colour shows on the other. Pattern is a grid or a plain colour wash, and a
 * brighter copy of the pattern follows the pointer (mouse only, off for touch and reduced motion).
 */
export function Band({ kind = "grid", tone = "paper", cover = 88, side = "left", tint = true, className, children, as: Tag = "div", ...rest }: { kind?: "grid" | "wash"; tone?: "sky" | "stone" | "sage" | "paper"; cover?: number; side?: "left" | "right"; tint?: boolean; className?: string; children: ReactNode; as?: any; [k: string]: any }) {
  const box = useRef<HTMLElement>(null), hi = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!matchMedia("(hover: hover)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const el = box.current, h = hi.current; if (!el || !h) return
    let tx = -999, ty = -999, x = -999, y = -999, raf = 0
    const tick = () => { x += (tx - x) * 0.14; y += (ty - y) * 0.14; el.style.setProperty("--mx", x + "px"); el.style.setProperty("--my", y + "px"); raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(tick) : 0 }
    const mv = (e: PointerEvent) => { const r = h.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; if (x === -999) { x = tx; y = ty } if (!raf) raf = requestAnimationFrame(tick) }
    el.addEventListener("pointermove", mv); return () => { el.removeEventListener("pointermove", mv); cancelAnimationFrame(raf) }
  }, [])
  const c = Math.max(80, Math.min(100, cover))
  return (
    <Tag ref={box} className={cx("band relative isolate", className)} {...rest}>
      <div aria-hidden="true" data-kind={kind} data-tone={tone} data-side={side} data-tint={tint ? "1" : "0"} className="band-bg" style={{ width: c + "%" }} />
      <div aria-hidden="true" data-side={side} className="band-glow" style={{ width: c + "%" }} />
      <div ref={hi} aria-hidden="true" data-kind={kind} data-side={side} className="band-hi" style={{ width: c + "%" }} />
      <div className="relative z-10">{children}</div>
    </Tag>
  )
}
