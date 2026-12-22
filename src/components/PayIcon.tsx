import { getPayMethods } from "../lib/payments"
import { useTick } from "../lib/store"
import { Icon } from "../ui/icons"
// Simple pictures: a bank building for banks, a phone for mobile money.
export const PayIcon = ({ label }: { label: string }) => (
  <span className="grid size-9 shrink-0 place-items-center rounded-ctl bg-[var(--flame)] text-[var(--deep)]"><Icon name={/bank/i.test(label) ? "bank" : "phone"} size={18} /></span>)
export function PayRow() {
  useTick(); const list = getPayMethods()
  if (!list.length) return null
  return (<div><p className="text-[13px] text-muted-foreground">You can pay with</p>
    <ul className="mt-2 flex flex-wrap gap-3">{list.map((m) => <li key={m.id} className="flex items-center gap-2 text-[13px] font-semibold"><PayIcon label={m.label} />{m.label}</li>)}</ul></div>)
}
