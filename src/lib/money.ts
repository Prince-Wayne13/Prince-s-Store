import { adminDb } from "./supabase"

// Admin only. The database refuses all of this without the authenticator code.
const need = () => { if (!adminDb) throw new Error("This needs the database. See SETUP.md."); return adminDb }
const fail = (e: { message: string; code?: string }) => new Error(e.code === "P0001" ? e.message : "That did not work. Check your internet, or log in to admin again.")

export const CATEGORIES = ["Paper and ink", "Delivery", "Packaging", "Marketing", "Tools", "Other"] as const
export type Period = "day" | "month" | "all"
export type Summary = {
  from: string; delivery_fees: number; received: number; refunded: number
  orders: { status: string; n: number; total: number }[]; places: { place: string; branch: string; n: number }[]; spent: { category: string; total: number }[]
}
export type Expense = { id: string; spent_on: string; category: string; amount: number; note: string }

export async function summary(period: Period): Promise<Summary> {
  const { data, error } = await need().rpc("money_summary", { period })
  if (error) throw fail(error)
  return data
}
export async function expenses(): Promise<Expense[]> {
  const { data, error } = await need().from("expenses").select("id,spent_on,category,amount,note").order("spent_on", { ascending: false }).order("created_at", { ascending: false }).limit(500)
  if (error) throw fail(error)
  return data
}
export async function addExpense(category: string, amount: number, note: string) {
  const { error } = await need().from("expenses").insert({ category, amount, note: note.trim().slice(0, 200) })
  if (error) throw fail(error)
}
export async function removeExpense(id: string) {
  const { error } = await need().from("expenses").delete().eq("id", id)
  if (error) throw fail(error)
}

// The cash book: money actually received and paid out, oldest first, with a running balance.
export async function cashBook(): Promise<string> {
  const db = need()
  const [p, e] = await Promise.all([
    db.from("payments").select("created_at,amount,method,reference,order_id").order("created_at"),
    db.from("expenses").select("spent_on,category,amount,note,created_at").order("created_at"),
  ])
  if (p.error || e.error) throw fail((p.error ?? e.error)!)
  const rows = [
    ...p.data.map((x) => ({ at: x.created_at as string, what: `${x.amount < 0 ? "Refund" : "Payment"} ${x.order_id}, ${x.method}${x.reference ? ", ref " + x.reference : ""}`, amount: x.amount as number })),
    ...e.data.map((x) => ({ at: x.created_at as string, what: `${x.category}${x.note ? ": " + x.note : ""}`, amount: -(x.amount as number) })),
  ].sort((a, b) => a.at.localeCompare(b.at))
  let bal = 0
  const q = (s: string) => `"${s.replace(/"/g, '""')}"`
  return ["Date,What,In or out (MK),Balance (MK)", ...rows.map((r) => { bal += r.amount; return [r.at.slice(0, 10), q(r.what), r.amount, bal].join(",") })].join("\n")
}
