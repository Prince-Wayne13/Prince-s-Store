import { say } from "../lib/errors"
import { useState } from "react"
import { Btn } from "../app/ui"
import { logOut } from "../lib/auth"
import { db } from "../lib/supabase"

export function DeleteAccount() {
  const [word, setWord] = useState(""), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false)
  const go = async () => {
    setBusy(true); setMsg("")
    // Uploaded pictures and voice notes go first, then the account.
    const files = await db!.rpc("my_upload_paths")
    if (files.error) { setMsg(say(files.error)); return setBusy(false) }
    if (files.data.length) {
      const gone = await db!.storage.from("custom").remove(files.data)
      if (gone.error) { setMsg("Your files could not be removed. Try again."); return setBusy(false) }
    }
    const { error } = await db!.rpc("delete_me")
    if (!error) return logOut()
    setMsg(say(error)); setBusy(false)
  }
  if (!db) return null
  return (<div className="soft-card space-y-2 border border-destructive p-5"><p className="font-semibold">Delete my account</p>
    <p className="text-muted-foreground">This cannot be undone. Rewards and streaks are lost. Type DELETE to confirm.</p>
    <input aria-label="Type DELETE to confirm" value={word} onChange={(e) => setWord(e.target.value)} className="h-11 w-full border border-border bg-card px-3" />
    <Btn variant="secondary" disabled={busy || word !== "DELETE"} onClick={go}>Delete account</Btn>
    {msg && <p role="alert" className="text-destructive">{msg}</p>}</div>)
}
