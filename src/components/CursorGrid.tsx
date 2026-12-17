import { useEffect } from "react"
// One grid behind every page; a brighter copy and a soft glow follow the pointer or finger.
export function CursorGrid() {
  useEffect(() => {
    let raf = 0, x = 0, y = 0
    const mv = (e: PointerEvent) => { x = e.clientX; y = e.clientY; raf ||= requestAnimationFrame(() => { raf = 0; const s = document.documentElement.style; s.setProperty("--mx", x + "px"); s.setProperty("--my", y + "px") }) }
    addEventListener("pointermove", mv); addEventListener("pointerdown", mv)
    return () => { removeEventListener("pointermove", mv); removeEventListener("pointerdown", mv); cancelAnimationFrame(raf) }
  }, [])
  return <div aria-hidden="true" className="cgrid"><div className="cgrid-wash" /><div className="cgrid-base" /><div className="cgrid-glow" /><div className="cgrid-hi" /></div>
}
