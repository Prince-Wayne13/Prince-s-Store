import { LIST_PRICE, PACK_PRICE, type Sticker, type Tier } from "../data/stickers"
import { findSticker } from "./catalog"
import { dateOf, dayNo, read, write } from "./store"
import { favTop3, getTaste } from "./taste"
export { useTick } from "./store"
// Spins, streaks, rewards and winners are decided on the server (see lib/play.ts and supabase/migrations/0006_rewards.sql).
// The functions below only read the last copy the server sent, so the screens can stay simple.
export const MAX_SPINS = 2, REST_DAYS = 2, PITY_AT = 20, ROUNDS_BEFORE_PAUSE = 3, PAUSE_DAYS = 7, MIN_DELIVERY = 5000, WINNER_CAP = 3000, WINNER_MIN = 5000
export const listValue = (cards: Sticker[]) => cards.reduce((n, c) => n + LIST_PRICE[c.tier], 0)
export const digits = (s: string) => s.replace(/\D/g, "")

// ---------- spins, streaks, rewards: the last copy the server sent ----------
export type Reward = { id: string; text: string; used: boolean }
export type Play = {
  today: string; bonus: number; pity: number; paused: string | null; left5: number; left10: number; rest5: string | null; rest10: string | null
  streak: { n: number; best: number; today: boolean; last: string | null }; orders: { n: number; start: number }
  claimed: string[]; rewards: Reward[]; month: { total: number; ranked: boolean }; named_ok: boolean
}
const NONE: Play = { today: "", bonus: 0, pity: 0, paused: null, left5: 0, left10: 0, rest5: null, rest10: null, streak: { n: 0, best: 0, today: false, last: null }, orders: { n: 0, start: 0 }, claimed: [], rewards: [], month: { total: 0, ranked: false }, named_ok: false }
export const getPlay = (): Play => read<Play | null>("play", null) ?? NONE
// Days are counted from the server's date (Malawi time), so a changed phone clock changes nothing.
const dn = (s: string | null) => (s ? Math.floor(Date.parse(s + "T00:00:00Z") / 86400000) : 0)
export const playDay = () => dn(getPlay().today) || dayNo()
const later = (s: string | null) => { const d = dn(s); return d > playDay() ? d : 0 }
export const restUntil = (size: number) => later(size === 5 ? getPlay().rest5 : getPlay().rest10)
export const pausedUntil = () => dn(getPlay().paused)
export const bonusSpins = () => getPlay().bonus
export const spinsLeft = (size: number) => (size === 5 ? getPlay().left5 : getPlay().left10)
export const streakInfo = () => { const s = getPlay().streak; return { n: s.n, best: s.best, today: s.today, last: dn(s.last) } }
export const streak = () => streakInfo().n
export const pity = () => getPlay().pity
export const savedNumber = () => read<string>("number", "")
export const saveNumber = (n: string) => write("number", n)
export const favouritesReady = () => favTop3(getTaste()).length > 0
export type PackMode = "random" | "favourites"

// ---------- cart ----------
export type CartPack = { key: string; size: number; ids: string[] }
export const getCart = (): CartPack[] => read<CartPack[]>("cart", [])
export const putInCart = (draw: string, cards: Sticker[]) => write("cart", [...getCart().filter((p) => p.key !== draw), { key: draw, size: cards.length, ids: cards.map((c) => c.id) }])
export const removeFromCart = (key: string) => write("cart", getCart().filter((p) => p.key !== key))
export type Single = { id: string; size: string; qty: number }
export const getSingles = () => read<Single[]>("singles", [])
export const addSingle = (id: string, size: string, by = 1) => {
  const all = getSingles(), hit = all.find((x) => x.id === id && x.size === size)
  if (hit) hit.qty += by; else all.push({ id, size, qty: by })
  write("singles", all.filter((x) => x.qty > 0))
}
export const cartCount = () => getCart().length + getSingles().reduce((n, x) => n + x.qty, 0)
export const packTotal = () => getCart().reduce((n, p) => n + PACK_PRICE[p.size], 0)

// ---------- orders ----------
export type Status = "Sent" | "Paid" | "Delivered" | "Cancelled"
export type CustomJob = { size: string; text: string; preview?: string; approval: "waiting" | "ready" | "approved" | "changes"; note?: string }
export type Review = { stars: number; text: string; hidden?: boolean }
export type Order = { id: string; date: number; paidAt?: number; lines: string[]; status: Status; total: number; name: string; number: string; place: string; branch?: string; custom?: CustomJob; review?: Review; message?: string; token: string; fee?: number }
export const PLACES = [{ id: "mubas", label: "Hand over at MUBAS", cts: false }, { id: "kuhes", label: "Hand over at KUHES", cts: false }, { id: "cts-bt", label: "CTS, in Blantyre", cts: true }, { id: "cts-other", label: "CTS, another town", cts: true }]
// The database holds the orders. This is the copy last loaded on this phone (see lib/orders.ts).
export const getOrders = (): Order[] => read<Order[]>("orders", [])
export const getOrder = (id: string) => getOrders().find((o) => o.id === id)
export const afterOrder = (keepCart: boolean) => {
  // A custom-only order keeps the cart. The server marks the packs and rewards it used.
  if (!keepCart) { write("cart", []); write("singles", []) }
}

// ---------- order streak and rewards: paid orders within 30 days of each other ----------
export const REWARD_STEPS = [{ at: 2, label: "1 extra spin" }, { at: 3, label: "1 free random sticker" }, { at: 5, label: "1 free custom sticker" }]
export const orderStreak = (): { n: number; start: number } => getPlay().orders
export const getRewards = (): Reward[] => getPlay().rewards
export const claims = () => getPlay().claimed
export const claimKey = (at: number, start: number) => `${at}:${start}`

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

// ---------- monthly winners: the server ranks the top 2 by paid total, above the minimum, tie goes to whoever got there first ----------
export type Winner = { id: string; month: string; name: string; prize: string }
export const getWinners = () => read<Winner[]>("winners", [])
export const prizeText = (p: string) => `Prize: ${p}, up to MK ${WINNER_CAP.toLocaleString("en-US")} at list price`

export { dateOf, findSticker }
