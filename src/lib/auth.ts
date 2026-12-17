import { read, write } from "./store"
import { saveName, saveNumber } from "./server"
import { db, live } from "./supabase"
// With Supabase keys set, accounts are real. Without them this is TEST MODE and accounts live on this phone only.
// Supabase's phone login needs a paid SMS provider, so the number is carried as a private login address instead.
const loginEmail = (number: string) => `${number}@phone.princesstore.app`
type Me = { name: string; number: string }
type User = { name: string; number: string; salt: string; hash: string }
type Tries = { n: number; until: number }
const MAX_TRIES = 5, LOCK_MS = 15 * 60000
// 0890..., 890... and +265 890... are all the same person
export const normalise = (raw: string): string | null => {
  let d = raw.replace(/\D/g, "")
  if (d.startsWith("00265")) d = d.slice(5)
  else if (d.startsWith("265")) d = d.slice(3)
  if (d.startsWith("0")) d = d.slice(1)
  return d.length === 9 ? "265" + d : null
}
const users = () => read<User[]>("users", [])
const hex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("")
const hashOf = async (password: string, salt: string) => {
  if (!crypto.subtle) throw new Error("Logging in needs a secure (https) address.")
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"])
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(salt), iterations: 210000 }, key, 256)
  return hex(new Uint8Array(bits))
}
const start = (u: User) => { write("session", u.number); saveName(u.name); saveNumber("0" + u.number.slice(3)) }
export const currentUser = (): Me | null => {
  if (live) return read<Me | null>("liveUser", null)
  const n = read<string>("session", ""); return users().find((u) => u.number === n) ?? null
}
export const logOut = async () => {
  if (!db) { write("session", ""); return }
  await db.auth.signOut({ scope: "local" })
  write("liveUser", null); write("verify", { code: "", status: "none", number: "" }); saveName(""); saveNumber("")
}
// Reads the logged-in customer's profile from the database, including whether the store has verified their number.
export async function refreshUser() {
  if (!db) return
  const { data: { session } } = await db.auth.getSession()
  if (!session) { if (read<Me | null>("liveUser", null)) write("liveUser", null); return }
  const { data: p } = await db.from("profiles").select("name,phone,verified,verify_code").eq("id", session.user.id).maybeSingle()
  if (!p) return
  const local = "0" + p.phone.slice(3), v = read("verify", { code: "", status: "none", number: "" })
  write("liveUser", { name: p.name, number: p.phone }); saveName(p.name); saveNumber(local)
  write("verify", { code: p.verify_code, number: local, status: p.verified ? "verified" : v.code === p.verify_code && v.status === "sent" ? "sent" : "none" })
}
export async function signUp(name: string, rawNumber: string, password: string) {
  const number = normalise(rawNumber)
  if (name.trim().length < 2) throw new Error("Enter your name.")
  if (!number) throw new Error("Enter a Malawi number, like 0890 123 456.")
  if (password.length < 8) throw new Error("Use a password of at least 8 characters.")
  if (db) {
    const { data, error } = await db.auth.signUp({ email: loginEmail(number), password, options: { data: { name: name.trim() } } })
    if (error) throw new Error(error.code === "user_already_exists" ? "That number already has an account. Log in instead." : error.code === "weak_password" ? "That password is too easy to guess. Try a longer one." : "Could not create the account. Check your internet and try again.")
    if (!data.session) throw new Error("Accounts are not open yet. Message us on WhatsApp.")
    return refreshUser()
  }
  if (users().some((u) => u.number === number)) throw new Error("That number already has an account. Log in instead.")
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)))
  const u = { name: name.trim(), number, salt, hash: await hashOf(password, salt) }
  if (!write("users", [...users(), u])) throw new Error("This browser would not save your account.")
  start(u)
}
export async function logIn(rawNumber: string, password: string) {
  const number = normalise(rawNumber)
  if (!number) throw new Error("Enter a Malawi number, like 0890 123 456.")
  if (db) {
    const { error } = await db.auth.signInWithPassword({ email: loginEmail(number), password })
    if (error) throw new Error(error.code === "invalid_credentials" ? "Wrong number or password." : error.status === 429 ? "Too many tries. Wait a bit and try again." : "Could not log in. Check your internet and try again.")
    return refreshUser()
  }
  const key = "tries." + number
  let t = read<Tries>(key, { n: 0, until: 0 })
  if (t.until > Date.now()) throw new Error(`Too many tries. Try again in ${Math.ceil((t.until - Date.now()) / 60000)} minutes.`)
  if (t.until) t = { n: 0, until: 0 }
  const u = users().find((x) => x.number === number)
  if (!u || (await hashOf(password, u.salt)) !== u.hash) {
    const n = t.n + 1
    write(key, { n, until: n >= MAX_TRIES ? Date.now() + LOCK_MS : 0 })
    throw new Error(n >= MAX_TRIES ? "Too many tries. Try again in 15 minutes." : "Wrong number or password.")
  }
  write(key, { n: 0, until: 0 }); start(u)
}
