import { db } from "./supabase"
import { Oops } from "./errors"
// Saves a note when something breaks on a visitor's phone, so Admin can see it.
let sent = 0
export function report(x: unknown) {
  const e = x as { message?: string }
  if (!db || sent >= 3 || x instanceof Oops) return
  sent++
  db.rpc("report_error", { message: String(e?.message ?? x), page: location.hash.split("?")[0] }).then(() => {}, () => {})
}
