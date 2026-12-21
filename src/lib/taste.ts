import { read, write } from "./store"
import { liveStickers, visitor } from "./catalog"
import { db } from "./supabase"
import type { Sticker } from "../data/stickers"
// Taste: what the buyer told us (ranking, watched) and what they reacted to (like, see less, wishlist, not sure).
// Every reaction changes the weights, and the weights choose the next sticker shown, so the feed adapts while you feed it.
export type Taste = { rank: string[]; watched: string[]; likes: string[]; less: string[]; wish: string[]; neutral: string[]; topics: string[]; gender: "" | "girls" | "guys"; done: boolean }
const EMPTY: Taste = { rank: [], watched: [], likes: [], less: [], wish: [], neutral: [], topics: [], gender: "", done: false }
export const getTaste = (): Taste => ({ ...EMPTY, ...read<Partial<Taste>>("taste", {}) })
// The admin sees what people chose (counts only). Topics, ranked anime and watched anime go up under the random visitor number, never a name.
// Only after onboarding is finished, only when they changed, and one second after the last tap so a burst of taps is one save.
let timer = 0
export function syncTaste(t: Taste) {
  if (!db || !t.done) return
  const body = { topic_list: t.topics, rank_list: t.rank, watched_list: t.watched }, sig = JSON.stringify(body)
  if (read("tasteSig", "") === sig) return
  clearTimeout(timer)
  timer = window.setTimeout(() => { db!.rpc("save_taste", { who: visitor(), ...body }).then(({ error }) => { if (!error) write("tasteSig", sig) }, () => {}) }, 1000)
}
export const saveTaste = (t: Taste) => { write("taste", t); syncTaste(t) }
// Anime stickers are learned by title, everything else by topic.
export const keyOf = (s: Sticker) => (s.topic === "Anime" ? s.anime : s.topic)
export const weights = (t: Taste): Record<string, number> => {
  const w: Record<string, number> = {}, add = (a: string, n: number) => { if (a !== "Other" && a !== "Quotes") w[a] = (w[a] ?? 0) + n }
  t.topics.forEach((a) => add(a, 2))
  t.rank.slice(0, 10).forEach((a, i) => add(a, 3 - i * 0.25))
  t.watched.forEach((a) => add(a, 0.6))
  if (t.gender) w["g:" + t.gender] = 0.8
  for (const s of liveStickers()) { const k = keyOf(s); if (t.likes.includes(s.id)) add(k, 1); if (t.wish.includes(s.id)) add(k, 1.5); if (t.less.includes(s.id)) add(k, -1.25) }
  return w
}
export const score = (w: Record<string, number>, s: Sticker) => (w[s.anime] ?? 0) + (w[s.topic] ?? 0) + (s.gender ? w["g:" + s.gender] ?? 0 : 0)
export const topAnime = (t: Taste, n = 3) => Object.entries(weights(t)).filter(([k, v]) => v > 0 && !k.startsWith("g:")).sort((a, b) => b[1] - a[1]).slice(0, n)
// 25% of picks ignore the weights, so a neutral buyer still sees variety and the feed cannot lock in.
export function nextCard(t: Taste, seen: string[]): Sticker | null {
  const pool = liveStickers().filter((s) => !seen.includes(s.id))
  if (!pool.length) return null
  const w = weights(t)
  if (Math.random() < 0.25 || !Object.keys(w).length) return pool[Math.floor(Math.random() * pool.length)]
  const ws = pool.map((s) => Math.exp(0.7 * score(w, s)))
  let r = Math.random() * ws.reduce((a, b) => a + b, 0)
  for (let i = 0; i < pool.length; i++) { r -= ws[i]; if (r <= 0) return pool[i] }
  return pool[pool.length - 1]
}
export const favTop3 = (t: Taste) => [...t.rank, ...t.topics.filter((x) => x !== "Anime" || !t.rank.length)].slice(0, 3)
