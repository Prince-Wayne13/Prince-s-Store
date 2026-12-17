import { useEffect, useState } from "react"
export type Route = { path: string; query: URLSearchParams; segs: string[] }
const parse = (): Route => {
  const h = location.hash.replace(/^#/, "") || "/"
  const [p, q] = h.split("?")
  const path = (p || "/").replace(/\/+$/, "") || "/"
  return { path, query: new URLSearchParams(q || ""), segs: path.split("/").filter(Boolean) }
}
export const useRoute = () => {
  const [r, set] = useState<Route>(parse)
  useEffect(() => { const f = () => set(parse()); window.addEventListener("hashchange", f); return () => window.removeEventListener("hashchange", f) }, [])
  return r
}
export const go = (to: string) => { location.hash = to.replace(/^#/, "") }
