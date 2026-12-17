import { read, write } from "./store"
// TEST MODE: edits made in Admin are saved on this phone. They move to the database with Supabase.
export type PayMethod = { id: string; label: string; number: string; name: string }
const DEFAULTS: PayMethod[] = [
  { id: "mpamba", label: "TNM Mpamba", number: "0990456890", name: "" },
  { id: "nb", label: "National Bank", number: "1011004772", name: "" },
]
export const getPayMethods = () => read<PayMethod[]>("payMethods", DEFAULTS)
export const savePayMethods = (l: PayMethod[]) => write("payMethods", l)
