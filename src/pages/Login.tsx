import { useRef, useState, type FormEvent } from "react"
import { Btn } from "../app/ui"
import { currentUser, forgot, google, logIn, newPassword, signUp } from "../lib/auth"
import { write } from "../lib/store"
const field = "mt-1 block h-11 w-full rounded-ctl border border-neutral-300 bg-white px-3 text-[16px] text-neutral-900"
export type Mode = "start" | "login" | "signup" | "reset"
const TITLE: Record<Mode, string> = { start: "Welcome to Prince's", login: "Log in", signup: "Create account", reset: "Choose a new password" }
export default function Login({ mode }: { mode: Mode }) {
  const pwRef = useRef<HTMLInputElement>(null), [shake, setShake] = useState(0), [name, setName] = useState(""), [email, setEmail] = useState(""), [pw, setPw] = useState(""), [msg, setMsg] = useState(() => { const p = new URLSearchParams(location.hash.split("?")[1]).get("problem"); return p ? `Sign-in did not finish. Please try once more. (${p})` : "" }), [busy, setBusy] = useState(false)
  const run = async (f: () => Promise<string | void>, done = false) => {
    setMsg(""); setBusy(true)
    try { const m = await f(); if (m) setMsg(m); else if (done) location.hash = currentUser()?.admin ? "/admin" : "/" }
    catch (x) { setMsg((x as Error).message); setShake((n) => n + 1); pwRef.current?.focus() }
    setBusy(false)
  }
  const submit = (e: FormEvent) => { e.preventDefault(); run(() => (mode === "signup" ? signUp(name, email, pw) : mode === "reset" ? newPassword(pw) : logIn(email, pw)), true) }
  const guest = () => { write("guest", true); location.hash = "/" }
  const link = "inline-flex min-h-11 items-center font-semibold text-[#1F5FAD] underline"
  const bad = !!msg && !/^(Check your email|If that email)/.test(msg)
  return (<main id="main" className="fixed inset-0 z-50 overflow-y-auto bg-neutral-200">
    <div aria-hidden="true" className="fixed inset-0 grid scale-110 grid-cols-4 opacity-60 blur-xl">{["03", "11", "22", "39", "18", "15", "28", "44"].map((n) => <img key={n} src={`/stickers/s${n}.jpg`} alt="" className="h-full w-full object-cover" />)}</div>
    <div className="relative grid min-h-full place-items-center p-4"><div className="w-full max-w-[400px] space-y-4 rounded-2xl bg-white p-7 text-neutral-900 shadow-2xl">
      {/* logo goes here */}
      <h1 className="text-[24px] font-semibold">{TITLE[mode]}</h1>
      {mode === "start" ? <>
        <Btn className="w-full" onClick={() => (location.hash = "/login")}>Log in</Btn>
        <Btn className="w-full" variant="secondary" onClick={() => (location.hash = "/signup")}>Create account</Btn>
        <button className={link + " w-full justify-center"} onClick={guest}>Continue as guest</button>{msg && <p role="alert" className="flex gap-2 border border-[#B3261E] bg-[#FDECEA] p-3 text-[#B3261E]"><b aria-hidden="true">⚠</b>{msg}</p>}</> : <form onSubmit={submit} className="space-y-4">
        {mode !== "reset" && <Btn type="button" variant="secondary" className="w-full" disabled={busy} onClick={() => run(google)}>Continue with Google</Btn>}
        {mode === "signup" && <label className="block">Your name<input required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={field} /></label>}
        {mode !== "reset" && <label className="block">Email<input required type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value.trim())} className={field} /></label>}
        <label className="block">{mode === "reset" ? "New password" : "Password"}<input ref={pwRef} required type="password" aria-invalid={bad || undefined} autoComplete={mode === "login" ? "current-password" : "new-password"} value={pw} onChange={(e) => setPw(e.target.value)} className={field + (bad ? " !border-[#B3261E] !border-2" : "")} /></label>
        {msg && (/^(Check your email|If that email)/.test(msg)
          ? <p role="status" className="flex gap-2 border border-[#1E6B45] bg-[#E7F4EC] p-3 text-[#1E6B45]"><b aria-hidden="true">✓</b>{msg}</p>
          : <p key={shake} role="alert" className="shake flex gap-2 border-2 border-[#B3261E] bg-[#FDECEA] p-3 font-semibold text-[#B3261E]"><b aria-hidden="true">⚠</b>{msg}</p>)}
        <Btn type="submit" className="w-full" disabled={busy}>{busy ? "One moment..." : mode === "reset" ? "Save password" : TITLE[mode]}</Btn>
        {mode === "login" && <button type="button" className={link} onClick={() => run(async () => (email ? forgot(email) : "Type your email first."))}>Forgot password?</button>}
        {mode !== "reset" && <p className="flex justify-between"><a className={link} href={mode === "signup" ? "#/login" : "#/signup"}>{mode === "signup" ? "Log in instead" : "Create account"}</a><button type="button" className={link} onClick={guest}>Continue as guest</button></p>}
      </form>}

    </div></div></main>)
}
