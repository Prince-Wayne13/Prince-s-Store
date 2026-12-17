import { read, write } from "./store"
import { saveName, saveNumber } from "./server"
import { db, live } from "./supabase"
export type Session = { name: string; phone: string }
export const session = () => read<Session | null>("session", null)
// One format for every way of typing a Malawi number: 265 followed by 9 digits.
export const phone = (s: string) => { const d = s.replace(/\D/g, "").replace(/^(265|0)/, ""); return d.length === 9 ? "265" + d : "" }
const start = (s: Session) => { write("session", s); saveName(s.name); saveNumber("0" + s.phone.slice(3)) }
// TEST MODE (no Supabase keys): the account stays on this phone. The password is still only stored hashed.
type Local = { name: string; salt: string; hash: string }
const hex = (b: ArrayBuffer | Uint8Array) => Array.from(new Uint8Array(b as ArrayBuffer), (x) => x.toString(16).padStart(2, "0")).join("")
const hash = async (pw: string, salt: string) => {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveBits"])
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", salt: new TextEncoder().encode(salt), iterations: 200000, hash: "SHA-256" }, k, 256))
}
const accounts = () => read<Record<string, Local>>("accounts", {})
export async function signUp(name: string, number: string, password: string) {
  const p = phone(number)
  if (name.trim().length < 2) throw new Error("Enter your name.")
  if (!p) throw new Error("Enter a Malawi number, for example 0999 123 456.")
  if (password.length < 8) throw new Error("Use at least 8 characters for your password.")
  if (live) {
    const { data, error } = await (await db()).auth.signUp({ phone: "+" + p, password, options: { data: { name: name.trim() } } })
    if (error) throw new Error(error.message)
    if (!data.session) throw new Error("Account made, but sign-in is not open yet. Message us on WhatsApp.")
  } else {
    if (accounts()[p]) throw new Error("This number already has an account. Log in instead.")
    const salt = hex(crypto.getRandomValues(new Uint8Array(16)))
    write("accounts", { ...accounts(), [p]: { name: name.trim(), salt, hash: await hash(password, salt) } })
  }
  start({ name: name.trim(), phone: p })
}
export async function signIn(number: string, password: string) {
  const p = phone(number), wrong = new Error("Wrong number or password.")
  if (!p) throw wrong
  if (live) {
    const { data, error } = await (await db()).auth.signInWithPassword({ phone: "+" + p, password })
    if (error) throw wrong
    start({ name: data.user.user_metadata.name ?? "Customer", phone: p })
  } else {
    const t = read("tries", { n: 0, until: 0 })
    if (Date.now() < t.until) throw new Error("Too many tries. Wait 15 minutes.")
    const a = accounts()[p]
    if (!a || (await hash(password, a.salt)) !== a.hash) { write("tries", t.n >= 4 ? { n: 0, until: Date.now() + 900000 } : { n: t.n + 1, until: 0 }); throw wrong }
    write("tries", { n: 0, until: 0 }); start({ name: a.name, phone: p })
  }
}
export async function signOut() {
  if (live) await (await db()).auth.signOut()
  write("session", null); saveName(""); saveNumber("")
}
export async function isAdmin() {
  if (!live) return false
  const { data } = await (await db()).rpc("is_admin")
  return data === true
}
