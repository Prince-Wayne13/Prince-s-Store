import { db } from "./supabase"
import { read, write } from "./store"
import { customCard, type Sticker } from "../data/stickers"
import { findSticker, loadStickers } from "./catalog"
import { favTop3, getTaste } from "./taste"
import { putInCart, type PackMode } from "./server"

// Spins, streaks, rewards and winners. The phone only asks; the database draws, counts and checks (migration 0006).
const need = () => { if (!db) throw new Error("This needs the database. See SETUP.md."); return db }
const fail = (e: { message: string; code?: string }) => new Error(e.code === "P0001" ? e.message : "That did not work. Check your internet and try again.")

// Loads the signed-in person's streaks, spins left, rewards and month total. Run after anything that could change them.
export async function refreshPlay() {
  if (!db) return
  const { data: { session } } = await db.auth.getSession()
  if (!session) { if (read("play", null)) write("play", null); return }
  const { data, error } = await db.rpc("my_play")
  if (error || !data) return
  write("play", data); write("consent", !!data.named_ok)
}

export type Draw = { draw: string; cards: Sticker[]; size: number; pityHit: boolean }
type Raw = { draw: string; ids: string[]; size: number; pityHit: boolean }
async function toDraw(r: Raw): Promise<Draw> {
  if (r.ids.some((id) => !id.startsWith("custom-") && !findSticker(id))) await loadStickers()
  const cards = r.ids.map((id) => (id.startsWith("custom-") ? customCard(Number(id.slice(7))) : findSticker(id))).filter((c): c is Sticker => !!c)
  return { draw: r.draw, cards, size: r.size, pityHit: r.pityHit }
}

export async function spinPack(size: 5 | 10, mode: PackMode): Promise<Draw> {
  const fav = mode === "favourites" ? favTop3(getTaste()) : []
  const { data, error } = await need().rpc("spin_pack", { size, mode, fav })
  if (error) throw fail(error)
  const d = await toDraw(data)
  await refreshPlay()
  return d
}
// A spin that was cut off (page closed, phone died) is held for 24 hours.
export async function heldDraw(): Promise<Draw | null> {
  if (!db) return null
  const { data, error } = await db.rpc("held_draw")
  return error || !data ? null : toDraw(data)
}
export async function keepPack(d: Draw) {
  const { error } = await need().rpc("keep_pack", { draw: d.draw })
  if (error) throw fail(error)
  putInCart(d.draw, d.cards)
  await refreshPlay()
}
export async function claimReward(at: number) {
  const { error } = await need().rpc("claim_reward", { which: at })
  if (error) throw fail(error)
  await refreshPlay()
}
export async function saveConsent(v: boolean) {
  write("consent", v)
  if (db) await db.rpc("set_consent", { v })
}

// ---------- winners ----------
export async function loadWinners() {
  if (!db) return
  const { data } = await db.rpc("public_winners")
  if (data) write("winners", data)
}
export type Rank = { user: string; name: string; ends: string | null; total: number; named_ok: boolean; picked: boolean }
export type WinnerRow = { id: string; month: string; name: string; total: number; prize: string; show: boolean; claim_by: string }
// back: 0 is this month, 1 is last month. The month comes from the server's clock.
export async function adminRanking(back: number): Promise<Rank[]> {
  const { data, error } = await need().rpc("admin_ranking", { back })
  if (error) throw fail(error)
  return data
}
export async function pickWinner(back: number, user: string, prize: string) {
  const { error } = await need().rpc("pick_winner", { back, who: user, prize })
  if (error) throw fail(error)
}
export async function adminWinners(): Promise<WinnerRow[]> {
  const { data, error } = await need().from("winners").select("id,month,name,total,prize,show,claim_by").order("month", { ascending: false }).order("created_at")
  if (error) throw fail(error)
  return data
}
export async function removeWinner(id: string) {
  const { error } = await need().from("winners").delete().eq("id", id)
  if (error) throw fail(error)
}
export async function liftPauses() {
  const { error } = await need().rpc("admin_lift_pauses")
  if (error) throw fail(error)
}
