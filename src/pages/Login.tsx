import { useState, type FormEvent } from "react"
import { Btn, Page } from "../app/ui"
import { go } from "../app/router"
import { session, signIn, signOut, signUp } from "../lib/auth"
import { useTick } from "../lib/store"
import { live } from "../lib/supabase"
import { wa } from "../lib/whatsapp"
const field = "mt-1 block h-11 w-full border border-border bg-card px-3 text-[16px]"
export default function Login() {
  useTick(); const me = session()
  const [mode, setMode] = useState<"in" | "up">("in"), [name, setName] = useState(""), [num, setNum] = useState(""), [pw, setPw] = useState(""), [show, setShow] = useState(false), [err, setErr] = useState(""), [busy, setBusy] = useState(false)
  if (me) return <Page title="You are logged in" lead={`Signed in as ${me.name}.`}><div className="flex gap-2"><Btn onClick={() => go("/account")}>Open your profile</Btn><Btn variant="secondary" onClick={() => signOut()}>Log out</Btn></div></Page>
  const send = async (e: FormEvent) => {
    e.preventDefault(); setErr(""); setBusy(true)
    try { await (mode === "in" ? signIn(num, pw) : signUp(name, num, pw)); go("/account") } catch (x) { setErr((x as Error).message) }
    setBusy(false)
  }
  return (<Page title={mode === "in" ? "Log in" : "Create an account"} lead="An account keeps your order history, streaks and rewards. To just buy something, you do not need one.">
    <div className="max-w-[420px] border border-border p-5">
      <div role="tablist" className="grid grid-cols-2 gap-2">{([["in", "Log in"], ["up", "Create account"]] as const).map(([k, l]) => <Btn key={k} role="tab" aria-selected={mode === k} variant={mode === k ? "primary" : "secondary"} onClick={() => { setMode(k); setErr("") }}>{l}</Btn>)}</div>
      <form onSubmit={send} className="mt-4 space-y-3">
        {mode === "up" && <label className="block">Name<input autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={field} /></label>}
        <label className="block">WhatsApp number<input inputMode="tel" autoComplete="username" value={num} onChange={(e) => setNum(e.target.value)} placeholder="0999 123 456" className={field} /></label>
        <label className="block">Password<input type={show ? "text" : "password"} autoComplete={mode === "in" ? "current-password" : "new-password"} value={pw} onChange={(e) => setPw(e.target.value)} className={field} /></label>
        <label className="flex gap-2 text-[13px]"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />Show password</label>
        {err && <p role="alert" className="text-destructive">{err}</p>}
        <Btn type="submit" variant="flame" className="w-full" disabled={busy}>{busy ? "Please wait" : mode === "in" ? "Log in" : "Create account"}</Btn>
      </form>
      {mode === "in" && <a className="mt-3 inline-block underline" target="_blank" rel="noreferrer" href={wa("I forgot my password. My number is ")}>Forgot your password?</a>}
      <a href="#/shop" className="mt-3 block font-semibold text-accent underline">Continue as a guest</a>
      {!live && <p className="mt-4 text-[12px] text-muted-foreground">Test mode: the account is saved on this phone only.</p>}
    </div></Page>)
}
