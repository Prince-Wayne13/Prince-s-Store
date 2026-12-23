import { useEffect, useState } from "react"
import { adminDb } from "../lib/supabase"
type Row = { id: string; message: string; page: string; created_at: string }
export function AdminProblems() {
  const [rows, setRows] = useState<Row[] | null>(null), [bad, setBad] = useState(false)
  useEffect(() => { adminDb?.from("site_errors").select("*").order("created_at", { ascending: false }).limit(50).then(({ data, error }) => { setBad(!!error); setRows(data ?? []) }) }, [])
  if (!rows) return <p>One moment...</p>
  if (bad) return <p role="alert">Could not load the list. Try again.</p>
  if (!rows.length) return <p>No problems recorded.</p>
  return <ul className="space-y-2">{rows.map((r) => <li key={r.id} className="border border-border p-3"><p className="break-words font-semibold">{r.message}</p><p className="text-[13px] text-muted-foreground">{new Date(r.created_at).toLocaleString("en-GB")} · {r.page || "home"}</p></li>)}</ul>
}
