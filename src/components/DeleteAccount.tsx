import { useState } from "react"
import { Btn } from "../app/ui"
import { logOut } from "../lib/auth"
import { db } from "../lib/supabase"

export function DeleteAccount() {
  const [word, setWord] = useState(""), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false)
  const go = async () => {
    setBusy(true); setMsg("")
    const { error } = await db!.rpc("delete_me")
    if (!error) return logOut()
    setMsg(error.code === "P0001" ? error.message : "That did not work. Try again."); setBusy(false)
  }
  if (!db) return null
  return (<div className="space-y-2 border border-destructive p-4"><p className="font-semibold">Delete my account</p>
    <p className="text-muted-foreground">This cannot be undone. Rewards and streaks are lost. Type DELETE to confirm.</p>
    <input aria-label="Type DELETE to confirm" value={word} onChange={(e) => setWord(e.target.value)} className="h-11 w-full border border-border bg-card px-3" />
    <Btn variant="secondary" disabled={busy || word !== "DELETE"} onClick={go}>Delete account</Btn>
    {msg && <p role="alert" className="text-destructive">{msg}</p>}</div>)
}
