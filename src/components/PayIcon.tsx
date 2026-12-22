import { useState } from "react"
import { getPayMethods } from "../lib/payments"
import { useTick } from "../lib/store"
import { Icon } from "../ui/icons"
export const PAY_CHOICES = ["TNM Mpamba", "Airtel Money", "National Bank", "FDH Bank", "First Capital Bank", "Standard Bank"]
// Logo pictures live in public/pay. Until a picture is there, a simple bank or phone shows instead.
const LOGOS: [RegExp, string][] = [[/tnm|mpamba/i, "tnm"], [/airtel/i, "airtel"], [/national|\bnb\b/i, "nb"], [/fdh/i, "fdh"], [/first capital|\bfcb\b/i, "fcb"], [/standard/i, "standard"]]
export function PayIcon({ label }: { label: string }) {
  const file = LOGOS.find(([re]) => re.test(label))?.[1], [missing, setMissing] = useState("")
  if (file && missing !== file) return <img src={`/pay/${file}.jpg`} alt="" onError={() => setMissing(file)} className="size-9 shrink-0 rounded-ctl bg-white object-contain" />
  return <span className="grid size-9 shrink-0 place-items-center rounded-ctl bg-[var(--flame)] text-[var(--deep)]"><Icon name={/bank|\bfcb\b|\bnb\b/i.test(label) ? "bank" : "phone"} size={18} /></span>
}
export function PayRow() {
  useTick(); const list = getPayMethods()
  if (!list.length) return null
  return (<div><p className="text-[13px] text-muted-foreground">You can pay with</p>
    <ul className="mt-2 flex flex-wrap gap-3">{list.map((m) => <li key={m.id} className="flex items-center gap-2 text-[13px] font-semibold"><PayIcon label={m.label} />{m.label}</li>)}</ul></div>)
}
