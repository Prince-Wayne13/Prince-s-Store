import { Oops } from "./errors"
import { read, write } from "./store"
import { adminDb, db } from "./supabase"
// TEST MODE: edits made in Admin are saved on this phone. They move to the database with Supabase.
export type PayMethod = { id: string; label: string; number: string; name: string }
const DEFAULTS: PayMethod[] = [
  { id: "mpamba", label: "TNM Mpamba", number: "0890794873", name: "" },
  { id: "airtel", label: "Airtel Money", number: "0990456890", name: "" },
  { id: "nb", label: "National Bank", number: "1011004772", name: "" },
]
export const getPayMethods = () => read<PayMethod[]>("payMethods", DEFAULTS)
export async function loadPayMethods() {
  if (!db) return
  const { data } = await db.from("payment_methods").select("id,label,number,name").order("position")
  if (data) write("payMethods", data)
}
export async function savePayMethods(l: PayMethod[]) {
  if (!adminDb) { if (!write("payMethods", l)) throw new Oops("This browser would not save it."); return }
  const { error } = await adminDb.rpc("set_payment_methods", { items: l })
  if (error) throw new Oops("Not saved. Check your internet, or log out of admin and in again.")
  await loadPayMethods()
}
