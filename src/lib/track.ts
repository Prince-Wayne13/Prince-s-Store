import { db } from "./supabase"

// Counts one visitor once a day for each step. No outside tracker.
export function track(step: "visit" | "view" | "cart" | "order") {
  if (!db) return
  let who = ""
  try { who = JSON.parse(localStorage.getItem("ps.visitor") || '""'); if (!who) localStorage.setItem("ps.visitor", JSON.stringify((who = crypto.randomUUID()))) } catch { return }
  db.rpc("track", { who, step }).then(() => {}, () => {})
}
