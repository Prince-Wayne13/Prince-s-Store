import { useEffect, useState, type FormEvent } from "react"
import { Btn, Page } from "../app/ui"
import { adminDb } from "../lib/supabase"
type Step = { at: "loading" } | { at: "password" } | { at: "code"; factorId: string; qr?: string; secret?: string }
const field = "mt-1 block h-11 w-full border border-border bg-card px-3 text-[16px]"
export function AdminLogin({ onIn }: { onIn: () => void }) {
  const auth = adminDb!.auth
  const [step, setStep] = useState<Step>({ at: "loading" }), [email, setEmail] = useState(""), [pw, setPw] = useState(""), [code, setCode] = useState(""), [err, setErr] = useState(""), [busy, setBusy] = useState(false)
  // Works out what is still needed: a password, a first-time authenticator setup, a code, or nothing.
  const next = async () => {
    const { data: { session } } = await auth.getSession()
    if (!session) return setStep({ at: "password" })
    const { data: listed, error } = await adminDb!.rpc("is_admin_account")
    if (error) { setErr("Could not reach the server. Check your internet."); return setStep({ at: "password" }) }
    if (!listed) { await auth.signOut({ scope: "local" }); setErr("This account is not an admin."); return setStep({ at: "password" }) }
    const { data: aal } = await auth.mfa.getAuthenticatorAssuranceLevel()
    if (aal?.currentLevel === "aal2") return onIn()
    const { data: f, error: fe } = await auth.mfa.listFactors()
    if (fe) { setErr(fe.message); return setStep({ at: "password" }) }
    if (f.totp[0]) return setStep({ at: "code", factorId: f.totp[0].id })
    for (const old of f.all.filter((x) => x.status === "unverified")) await auth.mfa.unenroll({ factorId: old.id })
    const { data: e, error: ee } = await auth.mfa.enroll({ factorType: "totp" })
    if (ee) { setErr(ee.message); return setStep({ at: "password" }) }
    setStep({ at: "code", factorId: e.id, qr: e.totp.qr_code, secret: e.totp.secret })
  }
  useEffect(() => { next() }, [])
  const submit = async (ev: FormEvent) => {
    ev.preventDefault(); setErr(""); setBusy(true)
    if (step.at === "password") {
      const { error } = await auth.signInWithPassword({ email: email.trim(), password: pw })
      if (error) setErr(error.code === "invalid_credentials" ? "Wrong email or password." : "Could not log in. Check your internet and try again.")
      else await next()
    } else if (step.at === "code") {
      const { error } = await auth.mfa.challengeAndVerify({ factorId: step.factorId, code: code.replace(/\s/g, "") })
      if (error) setErr("That code did not work. Use the newest one in your app.")
      else onIn()
    }
    setBusy(false)
  }
  if (step.at === "loading") return <Page title="Admin"><p>One moment...</p></Page>
  return (<Page title="Admin" lead={step.at === "password" ? "Log in with your admin email and password." : step.qr ? "First time: scan this in Google Authenticator, then type the 6-digit code it shows." : "Type the 6-digit code from your authenticator app."}>
    <form onSubmit={submit} className="max-w-[360px] space-y-4">
      {step.at === "password" ? <>
        <label className="block"><span className="eyebrow">Email</span><input required type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className={field} /></label>
        <label className="block"><span className="eyebrow">Password</span><input required type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} className={field} /></label></> : <>
        {step.qr && <><img src={step.qr} alt="QR code for your authenticator app" className="size-48 bg-white p-2" /><p className="text-[13px]">On this same phone? Add this key to the app instead:<br /><b className="mono break-all">{step.secret}</b></p></>}
        <label className="block"><span className="eyebrow">Code</span><input required inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value)} className={field} /></label></>}
      {err && <p role="alert" className="text-destructive">{err}</p>}
      <Btn type="submit" disabled={busy}>{busy ? "One moment..." : step.at === "password" ? "Log in" : "Confirm"}</Btn>
    </form></Page>)
}
