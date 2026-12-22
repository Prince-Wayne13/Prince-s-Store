import { read, write } from "./store"
import { saveName, saveNumber } from "./server"
import { db } from "./supabase"
type Me = { name: string; admin: boolean }
// 0890..., 890... and +265 890... are all the same person
export const normalise = (raw: string): string | null => {
  let d = raw.replace(/\D/g, "")
  if (d.startsWith("00265")) d = d.slice(5)
  else if (d.startsWith("265")) d = d.slice(3)
  if (d.startsWith("0")) d = d.slice(1)
  return d.length === 9 ? "265" + d : null
}
const need = () => { if (!db) throw new Error("Accounts need the database. See SETUP.md."); return db }
const home = () => location.origin + location.pathname
const say = (e: { code?: string; status?: number }) => new Error(
  e.code === "invalid_credentials" ? "Wrong email or password." : e.code === "user_already_exists" ? "That email already has an account. Log in instead."
  : e.code === "weak_password" || e.code === "same_password" ? "Choose a different, longer password." : e.code === "email_not_confirmed" ? "Open the link we emailed you, then log in."
  : e.status === 429 ? "Too many tries. Wait a bit and try again." : "That did not work. Check your internet and try again.")
export const currentUser = (): Me | null => (db ? read<Me | null>("liveUser", null) : null)
export async function logOut() {
  await db?.auth.signOut({ scope: "local" })
  write("liveUser", null); write("play", null); write("guest", false); write("orders", []); write("pending", null); write("verify", { code: "", status: "none", number: "" }); saveName(""); saveNumber("")
  location.hash = "/start"
}
// Answers are saved on the phone, so a brand new account on a used phone would skip the questions. Clear them once for it.
function startFresh(u: { id: string; created_at: string; user_metadata?: { onboarded?: boolean } }) {
  if (read("tasteOwner", "") === u.id) return
  write("tasteOwner", u.id)
  if (u.user_metadata?.onboarded || Date.now() - Date.parse(u.created_at) > 7 * 86400000) return
  for (const k of ["taste", "events", "tasteSig", "tasteCheck", "toured", "tourAt"]) write(k, null)
}
export const markOnboarded = () => { if (currentUser()) db?.auth.updateUser({ data: { onboarded: true } }).catch(() => {}) }
export async function refreshUser() {
  if (!db) return
  const { data: { session } } = await db.auth.getSession()
  if (!session) { if (read("liveUser", null)) write("liveUser", null); return }
  const [{ data: p }, { data: admin }] = await Promise.all([db.from("profiles").select("name,phone,verified,verify_code").eq("id", session.user.id).maybeSingle(), db.rpc("is_admin_account")])
  startFresh(session.user)
  write("liveUser", { name: p?.name ?? "Customer", admin: !!admin }); if (p) saveName(p.name)
  if (p?.phone) { const local = "0" + p.phone.slice(3); saveNumber(local); write("verify", { code: p.verify_code, number: local, status: p.verified ? "verified" : "none" }) }
}
export async function signUp(name: string, email: string, password: string) {
  if (name.trim().length < 2) throw new Error("Enter your name.")
  if (password.length < 8) throw new Error("Use a password of at least 8 characters.")
  const { data, error } = await need().auth.signUp({ email: email.trim(), password, options: { data: { name: name.trim() }, emailRedirectTo: home() } })
  if (error) throw say(error)
  if (!data.session) return "Check your email and open the link to finish."
  await refreshUser()
}
export async function logIn(email: string, password: string) {
  const { error } = await need().auth.signInWithPassword({ email: email.trim(), password })
  if (error) throw say(error)
  await refreshUser()
}
export async function google() {
  const { error } = await need().auth.signInWithOAuth({ provider: "google", options: { redirectTo: home() } })
  if (error) throw say(error)
}
export async function forgot(email: string) {
  const { error } = await need().auth.resetPasswordForEmail(email.trim(), { redirectTo: home() + "?reset=1" })
  if (error) throw say(error)
  return "If that email has an account, a reset link is on its way."
}
export async function newPassword(password: string) {
  if (password.length < 8) throw new Error("Use a password of at least 8 characters.")
  const { error } = await need().auth.updateUser({ password })
  if (error) throw say(error)
  history.replaceState(null, "", home() + "#/account")
}
