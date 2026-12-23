import { say } from "../lib/errors"
import { useEffect, useRef, useState, type FormEvent } from "react"
import { Btn } from "../app/ui"
import { currentUser, forgot, google, logIn, newPassword, signUp } from "../lib/auth"
import { write } from "../lib/store"
import { Logo } from "../ui/Logo"
const field = "mt-1 block h-11 w-full rounded-ctl border border-neutral-300 bg-white px-3 text-[16px] text-neutral-900"
export type Mode = "start" | "login" | "signup" | "reset"
const TITLE: Record<Mode, string> = { start: "Welcome to Prince's Store", login: "Log in", signup: "Create account", reset: "Choose a new password" }
export default function Login({ mode }: { mode: Mode }) {
  const pwRef = useRef<HTMLInputElement>(null), [shake, setShake] = useState(0), [name, setName] = useState(""), [email, setEmail] = useState(""), [pw, setPw] = useState(""), [msg, setMsg] = useState(() => { const p = new URLSearchParams(location.hash.split("?")[1]).get("problem"); return p ? say({ code: p }) : "" }), [busy, setBusy] = useState(false)
  const run = async (f: () => Promise<string | void>, done = false) => {
    setMsg(""); setBusy(true)
    try { const m = await f(); if (m) setMsg(m); else if (done) location.hash = currentUser()?.admin ? "/admin" : "/" }
    catch (x) { setMsg(say(x)); setShake((n) => n + 1); if (/password/i.test(say(x))) pwRef.current?.focus() }
    setBusy(false)
  }
  // Coming back with the phone's Back button must not leave the buttons stuck.
  useEffect(() => { const f = () => setBusy(false); addEventListener("pageshow", f); return () => removeEventListener("pageshow", f) }, [])
  const goodEmail = /^\S+@\S+\.\S+$/.test(email)
  const gap = () => mode === "signup" && name.trim().length < 2 ? "Type your name." : mode !== "reset" && !goodEmail ? (email ? "That email address does not look right. Check the spelling." : "Type your email.") : !pw ? "Type your password." : ""
  const submit = (e: FormEvent) => { e.preventDefault(); const g = gap(); if (g) { setMsg(g); setShake((n) => n + 1); return } run(() => (mode === "signup" ? signUp(name, email, pw) : mode === "reset" ? newPassword(pw) : logIn(email, pw)), true) }
  const guest = () => { write("guest", true); location.hash = "/" }
  const link = "inline-flex min-h-11 items-center font-semibold text-[#1F5FAD] underline-offset-4 hover:underline"
  const bad = !!msg && !/^(Check your email|If that email)/.test(msg)
  // Only the box that has the problem turns red.
  const red = (re: RegExp) => (bad && re.test(msg) ? " !border-[#B3261E] !border-2" : "")
  const or = <div className="flex items-center gap-3 text-[13px] text-neutral-500"><span className="h-px flex-1 bg-neutral-300" />or<span className="h-px flex-1 bg-neutral-300" /></div>
  const googleBtn = <Btn type="button" variant="secondary" className="w-full" disabled={busy} onClick={() => run(google)}><img src="/google.svg" alt="" className="size-5" />Continue with Google</Btn>
  const guestBtn = <button type="button" onClick={guest} className="h-11 w-full rounded-ctl bg-neutral-100 text-[14px] font-semibold text-neutral-800 hover:bg-neutral-200">Continue as guest</button>
  const note = msg && (bad
    ? <p key={shake} role="alert" className="shake flex gap-2 rounded-ctl border border-[#B3261E] bg-[#FDECEA] p-3 text-[#8C1D18]"><b aria-hidden="true">⚠</b>{msg}</p>
    : <p role="status" className="flex gap-2 rounded-ctl border border-[#1E6B45] bg-[#E7F4EC] p-3 text-[#1E6B45]"><b aria-hidden="true">✓</b>{msg}</p>)
  return (<main id="main" className="fixed inset-0 z-50 overflow-y-auto bg-neutral-200">
    <div aria-hidden="true" className="fixed inset-0 grid scale-110 grid-cols-4 opacity-60 blur-xl">{["03", "11", "22", "39", "18", "15", "28", "44"].map((n) => <img key={n} src={`/stickers/s${n}.jpg`} alt="" className="h-full w-full object-cover" />)}</div>
    <div className="relative grid min-h-full place-items-center p-4"><div className="soft soft-card w-full max-w-[400px] space-y-4 p-7">
      <Logo className="mx-auto h-16 w-auto" />
      <h1 className="text-[24px] font-semibold">{TITLE[mode]}</h1>
      {mode === "start" ? <>
        {googleBtn}{or}
        <Btn className="w-full" onClick={() => (location.hash = "/login")}>Log in with email</Btn>
        <Btn className="w-full" variant="secondary" onClick={() => (location.hash = "/signup")}>Create account</Btn>
        {guestBtn}{note}</> : <form noValidate onSubmit={submit} className="space-y-4">
        {mode !== "reset" && <>{googleBtn}{or}</>}
        {mode === "signup" && <label className="block">Your name<input autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={field + red(/your name/i)} /></label>}
        {mode !== "reset" && <label className="block">Email<input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value.trim())} className={field + red(/email address|type your email|email or password|already has an account/i)} /></label>}
        <div><label className="block">{mode === "reset" ? "New password" : "Password"}<input ref={pwRef} type="password" aria-invalid={!!red(/password/i) || undefined} autoComplete={mode === "login" ? "current-password" : "new-password"} value={pw} onChange={(e) => setPw(e.target.value)} className={field + red(/password/i)} /></label>
          {mode !== "login" && <p className="mt-1 text-[13px] text-neutral-500">At least 8 letters or numbers.</p>}
          {mode === "login" && <div className="text-right"><button type="button" className={link + " text-[14px]"} disabled={busy} onClick={() => run(async () => (goodEmail ? forgot(email) : "Type your email above first, then tap Forgot password."))}>Forgot password?</button></div>}</div>
        {note}
        <Btn type="submit" className="w-full" disabled={busy}>{busy ? "One moment..." : mode === "reset" ? "Save password" : TITLE[mode]}</Btn>
        {mode !== "reset" && <div className="space-y-3 border-t border-neutral-200 pt-3">
          <p className="text-center text-[14px]">{mode === "signup" ? "Already have an account?" : "New here?"} <a className={link} href={mode === "signup" ? "#/login" : "#/signup"}>{mode === "signup" ? "Log in" : "Create account"}</a></p>
          {guestBtn}</div>}
      </form>}

    </div></div></main>)
}
