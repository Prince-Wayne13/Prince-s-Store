import { read, write } from "./store"
import { db, live } from "./supabase"
export type Pay = { id: string; label: string; number: string; holder: string }
const DEFAULTS: Pay[] = [{ id: "mpamba", label: "TNM Mpamba", number: "0990456890", holder: "" }, { id: "nb", label: "National Bank", number: "1011004772", holder: "" }]
export const getPayments = () => read<Pay[]>("payments", DEFAULTS)
export async function loadPayments() {
  if (!live) return
  const { data } = await (await db()).from("payment_methods").select("id,label,number,holder").order("position")
  if (data) write("payments", data)
}
export async function savePayment(p: Pay) {
  if (live) { const { error } = await (await db()).from("payment_methods").upsert(p); if (error) throw new Error("Not saved. Log in with your admin account.") }
  write("payments", [...getPayments().filter((x) => x.id !== p.id), p])
}
export async function removePayment(id: string) {
  if (live) { const { error } = await (await db()).from("payment_methods").delete().eq("id", id); if (error) throw new Error("Not removed. Log in with your admin account.") }
  write("payments", getPayments().filter((x) => x.id !== id))
}
