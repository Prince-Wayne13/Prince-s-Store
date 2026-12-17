import { read, write } from "./store"
import { saveName, saveNumber } from "./server"
// TEST MODE: accounts live on this phone only. Supabase Auth replaces these functions once a project is connected.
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
export const currentUser = () => { const n = read<string>("session", ""); return users().find((u) => u.number === n) ?? null }
export const logOut = () => { write("session", "") }
export async function signUp(name: string, rawNumber: string, password: string) {
  const number = normalise(rawNumber)
  if (name.trim().length < 2) throw new Error("Enter your name.")
  if (!number) throw new Error("Enter a Malawi number, like 0890 123 456.")
  if (password.length < 8) throw new Error("Use a password of at least 8 characters.")
  if (users().some((u) => u.number === number)) throw new Error("That number already has an account. Log in instead.")
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)))
  const u = { name: name.trim(), number, salt, hash: await hashOf(password, salt) }
  if (!write("users", [...users(), u])) throw new Error("This browser would not save your account.")
  start(u)
}
export async function logIn(rawNumber: string, password: string) {
  const number = normalise(rawNumber)
  if (!number) throw new Error("Enter a Malawi number, like 0890 123 456.")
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
