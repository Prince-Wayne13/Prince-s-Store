export const cx = (...p: Array<string | false | null | undefined>) => p.filter(Boolean).join(" ")
export const uid = (p = "id") => `${p}_${Math.random().toString(36).slice(2, 9)}`
export const mwk = (n: number) => "MWK " + Math.round(n).toLocaleString("en-US")
export const fmtDate = (iso: string | number | Date, withTime = false) => {
  const d = new Date(iso)
  if (isNaN(+d)) return ""
  const base = d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
  return withTime ? `${base}, ${d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}` : base
}
export const fmtBytes = (b: number) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`)
export const clock = (ms: number) => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` }
export const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
