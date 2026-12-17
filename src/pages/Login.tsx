import { useState } from "react"
import { Btn, Page } from "../app/ui"
import { logIn, signUp } from "../lib/auth"
import { savedName, savedNumber } from "../lib/server"
import { waLink } from "../lib/wa"
import { live } from "../lib/supabase"
const field = "mt-1 block h-11 w-full border border-border bg-card px-3"
export default function Login({ create }: { create: boolean }) {
  const [name, setName] = useState(savedName()), [num, setNum] = useState(savedNumber()), [pw, setPw] = useState(""), [show, setShow] = useState(false), [err, setErr] = useState(""), [busy, setBusy] = useState(false)
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(""); setBusy(true)
    try { await (create ? signUp(name, num, pw) : logIn(num, pw)); location.hash = "/account" }
    catch (x) { setErr((x as Error).message); setBusy(false) }
  }
  return (<Page title={create ? "Create account" : "Log in"} lead={create ? "An account keeps your orders, streaks and rewards under your name." : "Welcome back. Use your WhatsApp number and password."}>
    <form onSubmit={submit} className="max-w-[420px] space-y-4">
      {create && <label className="block"><span className="eyebrow">Your name</span><input required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={field} /></label>}
      <label className="block"><span className="eyebrow">WhatsApp number</span><input required type="tel" autoComplete="username" placeholder="0890 123 456" value={num} onChange={(e) => setNum(e.target.value)} className={field} /></label>
      <label className="block"><span className="eyebrow">Password</span><input required type={show ? "text" : "password"} autoComplete={create ? "new-password" : "current-password"} value={pw} onChange={(e) => setPw(e.target.value)} className={field} />
        {create && <span className="mt-1 block text-[12px] text-muted-foreground">At least 8 characters.</span>}</label>
      <label className="flex items-center gap-2"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />Show password</label>
      {err && <p role="alert" className="text-destructive">{err}</p>}
      <Btn type="submit" className="w-full" disabled={busy}>{busy ? "One moment..." : create ? "Create account" : "Log in"}</Btn>
      <p>{create ? "Already have an account? " : "New here? "}<a className="font-semibold text-accent underline" href={create ? "#/login" : "#/signup"}>{create ? "Log in" : "Create an account"}</a></p>
      {!create && <p><a className="underline" target="_blank" rel="noreferrer" href={waLink("I forgot my Prince's Store password.")}>Forgot your password? Message us</a></p>}
      <p><a className="underline" href="#/shop">Continue as a guest</a></p>
      {!live && <p className="border-t border-border pt-3 text-[12px] text-muted-foreground">Test mode: accounts are saved on this phone only until the database is connected.</p>}
    </form></Page>)
}
