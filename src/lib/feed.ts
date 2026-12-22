import { read, write } from "./store"
import { getTaste, keyOf, score, weights, type Taste } from "./taste"
import type { Sticker } from "../data/stickers"

// ONE place decides what the buyer sees first. Every screen (shop grid, scroll feed, walls, home sheet) calls rank().
// Three layers, each with one job, and nothing else is allowed to sort stickers:
//   1. taste.ts   what they TOLD us (topics, gender, ranked anime, swipes)      -> weights()
//   2. here       what they DO (look, like, wish, cart, buy), fading over time   -> learned()
//   3. here       rank() = score both, spread the topics out, add a few surprises

// Points earned by what the buyer does. Points lose half their weight every 14 days.
export const POINTS = { look: 0.5, like: 1, wish: 2, cart: 4, bought: 6, less: -3 }
const HALF_LIFE_DAYS = 14, KEEP_EVENTS = 300
// Roughly 1 sticker in 6 comes from outside what they like, first one in third place. Controlled here only.
export const SURPRISE_EVERY = 6, SURPRISE_FIRST = 2

type Event = { k: string; p: number; t: number }

// Layer 2: record one thing the buyer did. A sticker teaches us its topic (or anime) and, lightly, its gender.
export function learn(s: Sticker, what: keyof typeof POINTS) {
  const p = POINTS[what], now = Date.now(), add: Event[] = [{ k: keyOf(s), p, t: now }]
  if (s.gender && p > 0) add.push({ k: "g:" + s.gender, p: p * 0.25, t: now })
  write("events", [...read<Event[]>("events", []), ...add].slice(-KEEP_EVENTS))
}
const learned = () => read<Event[]>("events", []).reduce((w, e) => { w[e.k] = (w[e.k] ?? 0) + e.p * 0.5 ** ((Date.now() - e.t) / (HALF_LIFE_DAYS * 86400000)); return w }, {} as Record<string, number>)

// Told + done, as one set of weights. Pass it to score() from taste.ts.
export const profile = (t: Taste = getTaste()) => { const w = weights(t), l = learned(); for (const k in l) w[k] = (w[k] ?? 0) + l[k]; return w }

// A number for today, stable for the whole day and different for every sticker, so surprises change daily but never flicker.
const day = () => Math.floor(Date.now() / 86400000)
const daily = (id: string, seed = 0) => [...(id + day() + ":" + seed)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7)

// Changes on every screen change, so the boards are arranged differently each time you come back, but never move while you look.
let visit = Math.floor(Math.random() * 1e9)
if (typeof window !== "undefined") window.addEventListener("hashchange", () => visit++)
const jitter = (id: string) => { let h = visit; for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 2654435761); h ^= h >>> 15; return (Math.imul(h, 2246822519) >>> 0) / 2 ** 32 }

// No more than two in a row from the same topic or anime, so the top of the list is never one wall of the same thing.
function spread(list: Sticker[]): Sticker[] {
  const out: Sticker[] = [], rest = [...list]
  while (rest.length) {
    const last = out.slice(-2), blocked = last.length === 2 && keyOf(last[0]) === keyOf(last[1]) ? keyOf(last[0]) : ""
    const i = blocked ? rest.findIndex((s) => keyOf(s) !== blocked) : 0
    out.push(...rest.splice(i < 0 ? 0 : i, 1))
  }
  return out
}

// Order any list of stickers for this buyer. Same call everywhere.
//   surprise:false  for searches and filters, where the buyer asked for something specific.
//   seed            pull-to-refresh bumps it: same taste, fresh order among equals, new surprises.
export function rank(list: Sticker[], { surprise = true, seed = 0 }: { surprise?: boolean; seed?: number } = {}): Sticker[] {
  const t = getTaste(), w = profile(t), pop = (s: Sticker) => (s.hot ?? 0) * 2 + (s.likes ?? 0)
  const pool = list.filter((s) => !t.less.includes(s.id)).map((s) => ({ s, v: surprise ? Math.min(score(w, s), 6) + jitter(s.id) * 4 : score(w, s) })).sort((a, b) => b.v - a.v || pop(b.s) - pop(a.s) || daily(a.s.id, seed) - daily(b.s.id, seed)).map((x) => x.s)
  const mine = pool.filter((s) => score(w, s) > 0)
  if (!surprise || !mine.length) return spread(pool)
  const other = pool.filter((s) => score(w, s) <= 0).sort((a, b) => daily(a.id, seed) - daily(b.id, seed)), out = spread(mine)
  for (let at = SURPRISE_FIRST; other.length && at <= out.length; at += SURPRISE_EVERY) out.splice(at, 0, other.shift()!)
  return [...out, ...other]
}

// A refresh in the scroll view: random, but leaning towards what they like, with some pure luck mixed in.
// Every 3rd refresh shows only things outside their likes. Stickers already seen go to the back.
export function remix(list: Sticker[], count: number, seen: Set<string>): Sticker[] {
  const w = profile(), outside = count % 3 === 0
  const chance = (s: Sticker) => (Math.random() < 0.2 ? 1 : Math.exp(1.2 * Math.min(score(w, s), 6)))
  const group = (s: Sticker) => (seen.has(s.id) ? 2 : outside && score(w, s) > 0 ? 1 : 0)
  return list.map((s) => ({ s, g: group(s), key: Math.random() ** (1 / (outside ? 1 : chance(s))) }))
    .sort((a, b) => a.g - b.g || b.key - a.key).map((x) => x.s)
}
