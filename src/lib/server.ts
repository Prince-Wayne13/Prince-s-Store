import { customCard, LIST_PRICE, PACK_PRICE, TIERS, type Sticker, type Tier } from "../data/stickers"
import { findSticker, liveStickers } from "./catalog"
import { dateOf, dayNo, day, read, write } from "./store"
import { favTop3, getTaste } from "./taste"
export { useTick } from "./store"
// DEMO ONLY: everything here runs in the browser and is saved on the phone.
// The real version moves these functions to the server so a buyer cannot cheat. The screens stay the same.
export const MAX_SPINS = 2, REST_DAYS = 2, PITY_AT = 20, ROUNDS_BEFORE_PAUSE = 3, PAUSE_DAYS = 7, MIN_DELIVERY = 5000, WINNER_CAP = 3000, WINNER_MIN = 5000
export const CAP: Record<Tier, number> = { common: 99, rare: 2, epic: 2, legendary: 1 } // most of each tier in one pack
export const listValue = (cards: Sticker[]) => cards.reduce((n, c) => n + LIST_PRICE[c.tier], 0)
export const digits = (s: string) => s.replace(/\D/g, "")

// ---------- spins ----------
const used = (size: number) => read<number>(`spins.${size}.${day()}`, 0)
export const restUntil = (size: number) => read<number>(`rest.${size}`, 0)
export const restLeft = (size: number) => Math.max(0, restUntil(size) - dayNo())
export const bonusSpins = () => read<number>("bonus", 0)
// 3 days with spins and no order: spinning pauses for a week. A day with spins is a "round".
const rounds = () => { const r = read("rounds", { n: 0, last: 0 }); return r.n >= ROUNDS_BEFORE_PAUSE && dayNo() >= r.last + 1 + PAUSE_DAYS ? { n: 0, last: 0 } : r }
export const pausedUntil = () => { const r = rounds(); return r.n >= ROUNDS_BEFORE_PAUSE && dayNo() > r.last ? r.last + 1 + PAUSE_DAYS : 0 }
export const roundsSinceOrder = () => rounds().n
export const spinsLeft = (size: number) => (pausedUntil() ? 0 : (restLeft(size) ? 0 : Math.max(0, MAX_SPINS - used(size))) + bonusSpins())
export const liftPauses = () => { write("rounds", { n: 0, last: 0 }); write("rest.5", 0); write("rest.10", 0) }

// ---------- streaks ----------
export const streakInfo = () => { const s = read("streak", { d: 0, n: 0, best: 0 }); return { n: dayNo() - s.d <= 1 ? s.n : 0, best: Math.max(s.best ?? 0, s.n), today: s.d === dayNo(), last: s.d } }
export const streak = () => streakInfo().n
export const pity = () => read<number>("pity", 0)
export const savedNumber = () => read<string>("number", "")
export const saveNumber = (n: string) => write("number", n)

// ---------- the draw ----------
const pickTier = (): Tier => { let r = Math.random(); for (const t of TIERS) { if (r < t.chance) return t.tier; r -= t.chance } return "common" }
export type PackMode = "random" | "favourites"
export const favouritesReady = () => favTop3(getTaste()).length > 0
export function spin(size: 5 | 10, mode: PackMode = "random"): { cards: Sticker[]; pityHit: boolean } {
  if (used(size) < MAX_SPINS) { write(`spins.${size}.${day()}`, used(size) + 1); if (used(size) >= MAX_SPINS) write(`rest.${size}`, dayNo() + 1 + REST_DAYS) }
  else write("bonus", Math.max(0, bonusSpins() - 1))
  const r = rounds(); if (r.last !== dayNo()) write("rounds", { n: r.n + 1, last: dayNo() })
  const sk = read("streak", { d: 0, n: 0, best: 0 })
  if (sk.d !== dayNo()) { const n = (dayNo() - sk.d <= 1 ? sk.n : 0) + 1; write("streak", { d: dayNo(), n, best: Math.max(sk.best ?? 0, n) }) }
  const all = liveStickers(), fav = mode === "favourites" ? favTop3(getTaste()) : [], w = [0.5, 0.3, 0.2].slice(0, fav.length)
  const pickAnime = () => { let x = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) { x -= w[i]; if (x <= 0) return fav[i] } return fav[0] }
  const pityHit = pity() >= PITY_AT, slot = pityHit ? Math.floor(Math.random() * size) : -1, out: Sticker[] = []
  for (let i = 0; i < size; i++) {
    let t: Tier = i === slot ? "legendary" : pickTier()
    const count = out.filter((c) => c.tier === t).length + (t === "legendary" && slot > i ? 1 : 0)
    if (i !== slot && count >= CAP[t]) t = "common"
    if (t === "legendary") { out.push(customCard(i)); continue }
    let pool = all.filter((s) => s.tier === t && !out.includes(s))
    if (fav.length) { const a = pickAnime(), sub = pool.filter((s) => s.anime === a || s.topic === a); if (sub.length) pool = sub }
    if (!pool.length) pool = all.filter((s) => !out.includes(s))
    out.push(pool[Math.floor(Math.random() * pool.length)])
  }
  return { cards: out, pityHit }
}

// ---------- cart ----------
export type CartPack = { key: string; size: number; ids: string[] }
export const getCart = (): CartPack[] => read<CartPack[]>("cart", [])
export const addToCart = (cards: Sticker[]) => {
  write("cart", [...getCart(), { key: Math.random().toString(36).slice(2, 8), size: cards.length, ids: cards.map((c) => c.id) }])
  write("pity", cards.some((c) => c.tier === "legendary") ? 0 : pity() + 1)
}
export const removeFromCart = (key: string) => write("cart", getCart().filter((p) => p.key !== key))
export type Single = { id: string; size: string; qty: number }
export const getSingles = () => read<Single[]>("singles", [])
export const addSingle = (id: string, size: string, by = 1) => {
  const all = getSingles(), hit = all.find((x) => x.id === id && x.size === size)
  if (hit) hit.qty += by; else all.push({ id, size, qty: by })
  write("singles", all.filter((x) => x.qty > 0))
}
export const cartCount = () => getCart().length + getSingles().reduce((n, x) => n + x.qty, 0)
export const newOrderId = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(36).padStart(2, "0")).join("").slice(0, 12).toUpperCase()
export const packTotal = () => getCart().reduce((n, p) => n + PACK_PRICE[p.size], 0)

// ---------- orders ----------
export type Status = "Sent" | "Paid" | "Delivered" | "Cancelled"
export type CustomJob = { size: string; text: string; preview?: string; approval: "waiting" | "ready" | "approved" | "changes"; note?: string }
export type Review = { stars: number; text: string; hidden?: boolean }
export type Order = { id: string; date: number; paidAt?: number; lines: string[]; status: Status; total: number; name: string; number: string; place: string; branch?: string; custom?: CustomJob; review?: Review; message?: string }
export const PLACES = [{ id: "mubas", label: "Hand over at MUBAS", cts: false }, { id: "kuhes", label: "Hand over at KUHES", cts: false }, { id: "cts-bt", label: "CTS, in Blantyre", cts: true }, { id: "cts-other", label: "CTS, another town", cts: true }]
export const getOrders = (): Order[] => read<Order[]>("orders", []).map((o) => (o.status === "Sent" && Date.now() - o.date > 7 * 86400000 ? { ...o, status: "Cancelled" as const } : o))
export const getOrder = (id: string) => getOrders().find((o) => o.id === id)
const putOrders = (list: Order[]) => write("orders", list)
export const patchOrder = (id: string, p: Partial<Order>) => putOrders(getOrders().map((o) => (o.id === id ? { ...o, ...p } : o)))
export const setStatus = (id: string, status: Status) => patchOrder(id, { status, ...(status === "Paid" ? { paidAt: Date.now() } : {}) })
export const patchCustom = (id: string, p: Partial<CustomJob>) => { const o = getOrder(id); if (o?.custom) patchOrder(id, { custom: { ...o.custom, ...p } }) }
export const saveOrder = (o: Omit<Order, "date" | "status">, keepCart = false) => {
  putOrders([{ ...o, date: Date.now(), status: "Sent" }, ...getOrders()])
  write("rounds", { n: 0, last: 0 })
  // A custom-only order keeps the cart, so it must not use up cart rewards.
  if (!keepCart) { write("rewards", getRewards().map((r) => (r.used ? r : { ...r, used: true }))); write("cart", []); write("singles", []) }
}

// ---------- order streak and rewards: paid orders within 30 days of each other ----------
export const REWARD_STEPS = [{ at: 2, label: "1 extra spin" }, { at: 3, label: "1 free random sticker" }, { at: 5, label: "1 free custom sticker" }]
const DAY30 = 30 * 86400000
export const orderStreak = (): { n: number; start: number } => {
  const paid = getOrders().filter((o) => o.status === "Paid" || o.status === "Delivered").map((o) => o.paidAt ?? o.date).sort((a, b) => b - a)
  if (!paid.length || Date.now() - paid[0] > DAY30) return { n: 0, start: 0 }
  let n = 1; while (n < paid.length && paid[n - 1] - paid[n] <= DAY30) n++
  return { n, start: paid[n - 1] }
}
export type Reward = { id: string; text: string; used: boolean }
export const getRewards = () => read<Reward[]>("rewards", [])
export const claims = () => read<string[]>("claims", [])
export const claimKey = (at: number, start: number) => `${at}:${start}`
export const claimReward = (at: number) => {
  const { n, start } = orderStreak(), step = REWARD_STEPS.find((s) => s.at === at)
  if (!step || n < at || claims().includes(claimKey(at, start))) return
  write("claims", [...claims(), claimKey(at, start)])
  if (at === 2) write("bonus", bonusSpins() + 1)
  else write("rewards", [...getRewards(), { id: claimKey(at, start), text: step.label.replace("1 ", "Free "), used: false }])
}

// ---------- number check by WhatsApp ----------
export type Verify = { code: string; status: "none" | "sent" | "verified"; number: string }
export const getVerify = (): Verify => read<Verify>("verify", { code: "", status: "none", number: "" })
export const startVerify = (number: string) => { const v = getVerify(); write("verify", { code: v.code || "PS-" + Math.random().toString(36).slice(2, 7).toUpperCase(), status: "sent", number: digits(number) }) }
export const adminVerify = () => { const v = getVerify(); if (v.status === "sent") write("verify", { ...v, status: "verified" }) }
export const isVerified = () => { const v = getVerify(); return v.status === "verified" && v.number === digits(savedNumber()) }
export const savedName = () => read<string>("name", "")
export const saveName = (n: string) => write("name", n)
export const consent = () => read<boolean>("consent", false)
export const setConsent = (v: boolean) => write("consent", v)

// ---------- board, ideas, anime requests ----------
export type Share = { id: string; ids: string[]; liked: boolean }
export const getShares = () => read<Share[]>("board", [])
export const sharePack = (cards: Sticker[]) => write("board", [{ id: Date.now().toString(36), ids: cards.map((c) => c.id), liked: false }, ...getShares()].slice(0, 30))
export const likeShare = (id: string) => write("board", getShares().map((p) => (p.id === id ? { ...p, liked: !p.liked } : p)))
export type IdeaState = "pending" | "posted" | "hidden"
export type Idea = { id: string; text: string; liked: boolean; comments: string[]; state: IdeaState; mark?: "Planned" | "Added" }
export const getIdeas = () => read<Idea[]>("ideas", []).map((i) => ({ ...i, state: i.state ?? "pending" }))
const putIdeas = (l: Idea[]) => write("ideas", l)
export const addIdea = (text: string) => putIdeas([{ id: Date.now().toString(36), text, liked: false, comments: [], state: isVerified() ? "posted" : "pending" }, ...getIdeas()])
export const likeIdea = (id: string) => putIdeas(getIdeas().map((i) => (i.id === id ? { ...i, liked: !i.liked } : i)))
export const commentIdea = (id: string, c: string) => putIdeas(getIdeas().map((i) => (i.id === id ? { ...i, comments: [...i.comments, c] } : i)))
export const patchIdea = (id: string, p: Partial<Idea>) => putIdeas(getIdeas().map((i) => (i.id === id ? { ...i, ...p } : i)))
export type AnimeRequest = { name: string; number: string; date: number; added?: boolean }
export const getAnimeRequests = () => read<AnimeRequest[]>("animeReq", [])
export const requestAnime = (name: string) => { const n = name.trim(); if (n.length > 1 && !getAnimeRequests().some((r) => r.name.toLowerCase() === n.toLowerCase())) write("animeReq", [{ name: n, number: digits(savedNumber()), date: Date.now() }, ...getAnimeRequests()]) }
export const markRequestAdded = (name: string) => write("animeReq", getAnimeRequests().map((r) => (r.name === name ? { ...r, added: true } : r)))

// ---------- monthly winners: top 2 by paid total, above the minimum, tie goes to whoever got there first ----------
export type Candidate = { number: string; name: string; total: number; reachedAt: number }
export const monthCandidates = (): Candidate[] => {
  const now = new Date(), m = now.getFullYear() * 12 + now.getMonth(), by: Record<string, Candidate> = {}
  const paid = getOrders().filter((o) => (o.status === "Paid" || o.status === "Delivered") && (() => { const d = new Date(o.paidAt ?? o.date); return d.getFullYear() * 12 + d.getMonth() === m })()).sort((a, b) => (a.paidAt ?? a.date) - (b.paidAt ?? b.date))
  for (const o of paid) { const k = digits(o.number), c = by[k] ?? { number: k, name: o.name, total: 0, reachedAt: 0 }; c.total += o.total; c.reachedAt = o.paidAt ?? o.date; by[k] = c }
  return Object.values(by).filter((c) => c.total > WINNER_MIN).sort((a, b) => b.total - a.total || a.reachedAt - b.reachedAt).slice(0, 2)
}
export type Winner = { id: string; month: string; name: string; prize: string }
export const getWinners = () => read<Winner[]>("winners", [])
export const publishWinner = (w: Omit<Winner, "id">) => write("winners", [{ ...w, id: Date.now().toString(36) }, ...getWinners()])
export const removeWinner = (id: string) => write("winners", getWinners().filter((w) => w.id !== id))
export const monthName = () => new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" })

export { dateOf, findSticker }
