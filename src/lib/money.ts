import { adminDb } from "./supabase"

// Admin only. The database refuses all of this without the authenticator code.
const need = () => { if (!adminDb) throw new Error("This needs the database. See SETUP.md."); return adminDb }
type Res = { data: any; error: { message: string; code?: string } | null }
async function ok(q: PromiseLike<Res>) {
  const { data, error } = await q
  if (error) throw new Error(error.code === "P0001" ? error.message : "That did not work. Check your internet, or log in to admin again.")
  return data
}
// Reads every row, 1000 at a time.
async function all(table: string, cols: string) {
  const rows: any[] = []
  for (let i = 0; ; i += 1000) {
    const part = await ok(need().from(table).select(cols).order("id").range(i, i + 999))
    rows.push(...part)
    if (part.length < 1000) return rows
  }
}
export const CATEGORIES = ["Paper and ink", "Delivery", "Packaging", "Marketing", "Tools", "Other"] as const
export type Period = "day" | "month" | "all"
export const malawiDay = (t: string | number = Date.now()) => new Date(new Date(t).getTime() + 2 * 3600000).toISOString().slice(0, 10)

export async function load(period: Period) {
  await ok(need().rpc("post_monthly"))
  const [sum, rep, expenses, monthly, partners, closes] = await Promise.all([
    ok(need().rpc("money_summary", { period })), ok(need().rpc("money_report", { period })),
    ok(need().from("expenses").select("*").order("spent_on", { ascending: false }).limit(50)),
    ok(need().from("monthly_costs").select("*").order("day")),
    ok(need().from("partners").select("*").order("name")),
    ok(need().from("closes").select("month,profit,payouts(*)").order("month", { ascending: false })),
  ])
  return { sum, rep, expenses, monthly, partners, closes }
}
export type Data = Awaited<ReturnType<typeof load>>
export const add = (table: string, row: object) => ok(need().from(table).insert(row))
export const remove = (table: string, id: string) => ok(need().from(table).delete().eq("id", id))
export const markPayout = (id: string) => ok(need().from("payouts").update({ paid_on: malawiDay() }).eq("id", id))
export const closeMonth = (month: string) => ok(need().rpc("close_month", { month }))

// The cash book: money actually received and paid out, oldest first, with a running balance.
export async function cashBook() {
  const [p, e, o] = await Promise.all([all("payments", "created_at,amount,method,reference,order_id"), all("expenses", "spent_on,category,amount,note"), all("payouts", "paid_on,name,amount")])
  const rows = [
    ...p.map((x) => ({ at: malawiDay(x.created_at), what: `${x.amount < 0 ? "Refund" : "Payment"} ${x.order_id}, ${x.method}${x.reference ? ", ref " + x.reference : ""}`, amount: x.amount as number })),
    ...e.map((x) => ({ at: x.spent_on as string, what: `${x.category}${x.note ? ": " + x.note : ""}`, amount: -x.amount })),
    ...o.filter((x) => x.paid_on && x.amount).map((x) => ({ at: x.paid_on as string, what: `Profit paid to ${x.name}`, amount: -x.amount })),
  ].sort((a, b) => a.at.localeCompare(b.at))
  let bal = 0
  const q = (s: string) => `"${(/^[=+\-@]/.test(s) ? "'" + s : s).replace(/"/g, '""')}"`
  return ["Date,What,In or out (MK),Balance (MK)", ...rows.map((r) => [r.at, q(r.what), r.amount, (bal += r.amount)].join(","))].join("\n")
}
