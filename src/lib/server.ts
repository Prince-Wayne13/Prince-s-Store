import { useSyncExternalStore } from "react"
import { STICKERS, TIERS, customCard, type Sticker, type Tier } from "../data/stickers"
// DEMO ONLY: everything here runs in the browser and is saved on the phone.
// The real version moves these functions to the server so a buyer cannot cheat. The screens stay the same.
export const MAX_SPINS = 2, PITY_AT = 10
export const CAP: Record<Tier, number> = { common: 99, rare: 2, epic: 2, legendary: 1 } // most of each tier in one pack
const read = <T,>(k: string, d: T): T => { try { const v = localStorage.getItem("ps." + k); return v ? JSON.parse(v) : d } catch { return d } }
const write = (k: string, v: unknown) => { try { localStorage.setItem("ps." + k, JSON.stringify(v)); window.dispatchEvent(new Event("ps")) } catch {} }
const day = () => new Date().toISOString().slice(0, 10)
export const spinsLeft = (size: number) => MAX_SPINS - read<number>(`spins.${size}.${day()}`, 0)
export const useTick = () => useSyncExternalStore((cb) => { window.addEventListener("ps", cb); return () => window.removeEventListener("ps", cb) }, () => (localStorage.getItem("ps.cart") ?? "") + (localStorage.getItem("ps.pity") ?? "") + (localStorage.getItem("ps.singles") ?? "") + (localStorage.getItem("ps.orders") ?? "") + ["board", "ideas", "taste"].map((k) => localStorage.getItem("ps." + k) ?? "").join("") + day())
const dayNo = () => Math.floor(Date.now() / 86400000)
export const streak = () => { const s = read("streak", { d: 0, n: 0 }); return dayNo() - s.d <= 1 ? s.n : 0 }
export const pity = () => read<number>("pity", 0)
export const savedNumber = () => read<string>("number", "")
export const saveNumber = (n: string) => write("number", n)
const pickTier = (): Tier => { let r = Math.random(); for (const t of TIERS) { if (r < t.chance) return t.tier; r -= t.chance } return "common" }
export function spin(size: 5 | 10): { cards: Sticker[]; pityHit: boolean } {
  write(`spins.${size}.${day()}`, read<number>(`spins.${size}.${day()}`, 0) + 1)
  if (read("streak", { d: 0, n: 0 }).d !== dayNo()) write("streak", { d: dayNo(), n: streak() + 1 })
  const pityHit = pity() >= PITY_AT, slot = pityHit ? Math.floor(Math.random() * size) : -1, out: Sticker[] = []
  for (let i = 0; i < size; i++) {
    let t: Tier = i === slot ? "legendary" : pickTier()
    const used = out.filter((c) => c.tier === t).length + (t === "legendary" && slot > i ? 1 : 0)
    if (i !== slot && used >= CAP[t]) t = "common"
    if (t === "legendary") { out.push(customCard(i)); continue }
    const pool = STICKERS.filter((s) => s.tier === t && !out.includes(s))
    const any = pool.length ? pool : STICKERS.filter((s) => !out.includes(s))
    out.push(any[Math.floor(Math.random() * any.length)])
  }
  return { cards: out, pityHit }
}
export type CartPack = { key: string; size: number; ids: string[] }
export const getCart = (): CartPack[] => read<CartPack[]>("cart", [])
export const addToCart = (cards: Sticker[]) => {
  write("cart", [...getCart(), { key: Math.random().toString(36).slice(2, 8), size: cards.length, ids: cards.map((c) => c.id) }])
  write("pity", cards.some((c) => c.tier === "legendary") ? 0 : pity() + 1)
}
export const removeFromCart = (key: string) => write("cart", getCart().filter((p) => p.key !== key))
export const clearCart = () => write("cart", [])
export type Single = { id: string; size: string; qty: number }
export const getSingles = () => read<Single[]>("singles", [])
export const addSingle = (id: string, size: string, by = 1) => {
  const all = getSingles(), hit = all.find((x) => x.id === id && x.size === size)
  if (hit) hit.qty += by; else all.push({ id, size, qty: by })
  write("singles", all.filter((x) => x.qty > 0))
}
export type Order = { id: string; date: number; lines: string[]; status: "Sent" | "Cancelled" }
export const getOrders = () => read<Order[]>("orders", []).map((o) => (o.status === "Sent" && Date.now() - o.date > 7 * 86400000 ? { ...o, status: "Cancelled" as const } : o))
export const saveOrder = (id: string, lines: string[]) => { write("orders", [{ id, date: Date.now(), lines, status: "Sent" }, ...getOrders()]); write("cart", []); write("singles", []) }
export const cartCount = () => getCart().length + getSingles().reduce((n, x) => n + x.qty, 0)
export const newOrderId = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(36).padStart(2, "0")).join("").slice(0, 12).toUpperCase()

export type Share = { id: string; ids: string[]; liked: boolean }
export const getShares = () => read<Share[]>("board", [])
export const sharePack = (cards: Sticker[]) => write("board", [{ id: Date.now().toString(36), ids: cards.map((c) => c.id), liked: false }, ...getShares()].slice(0, 30))
export const likeShare = (id: string) => write("board", getShares().map((p) => (p.id === id ? { ...p, liked: !p.liked } : p)))
export type Idea = { id: string; text: string; liked: boolean; comments: string[] }
export const getIdeas = () => read<Idea[]>("ideas", [])
export const addIdea = (text: string) => write("ideas", [{ id: Date.now().toString(36), text, liked: false, comments: [] }, ...getIdeas()])
export const likeIdea = (id: string) => write("ideas", getIdeas().map((i) => (i.id === id ? { ...i, liked: !i.liked } : i)))
export const commentIdea = (id: string, c: string) => write("ideas", getIdeas().map((i) => (i.id === id ? { ...i, comments: [...i.comments, c] } : i)))
export type Taste = { rank: string[]; watched: string[]; likes: string[]; less: string[]; wish: string[]; done: boolean }
export const getTaste = () => read<Taste>("taste", { rank: [], watched: [], likes: [], less: [], wish: [], done: false })
export const saveTaste = (t: Taste) => write("taste", t)
