import { read, write } from "./store"
import { getTaste, keyOf, score, weights } from "./taste"
import type { Sticker } from "../data/stickers"
// What the buyer does earns points for the sticker's topic or anime. Points lose half their weight every 14 days.
export const POINTS = { look: 0.5, like: 1, wish: 2, cart: 4, bought: 6, less: -3 }
type Event = { k: string; p: number; t: number }
export const learn = (s: Sticker, what: keyof typeof POINTS) => write("events", [...read<Event[]>("events", []), { k: keyOf(s), p: POINTS[what], t: Date.now() }].slice(-300))
export const markSeen = (id: string) => write("seen", [...read<string[]>("seen", []).filter((x) => x !== id), id].slice(-200))
const learned = () => read<Event[]>("events", []).reduce((w, e) => { w[e.k] = (w[e.k] ?? 0) + e.p * 0.5 ** ((Date.now() - e.t) / (14 * 86400000)); return w }, {} as Record<string, number>)
// Each screenful of 10: 6 from their taste, 2 popular, 1 new, 1 surprise. No topic more than twice in a row.
export function buildFeed(all: Sticker[]): string[] {
  const t = getTaste(), base = weights(t), l = learned(), seen = new Set(read<string[]>("seen", []))
  const mine = (s: Sticker) => score(base, s) + (l[keyOf(s)] ?? 0)
  const order = (f: (s: Sticker) => number) => all.filter((s) => !t.less.includes(s.id)).map((s) => ({ s, v: f(s) - (seen.has(s.id) ? 1000 : 0) + Math.random() * 0.5 })).sort((a, b) => b.v - a.v).map((x) => x.s)
  const pools = [order(mine), order((s) => s.hot ?? 0), order((s) => Date.parse((s as Sticker & { created_at?: string }).created_at ?? "") / 86400000 || 0), order(Math.random)]
  const plan = [0, 0, 1, 0, 0, 2, 0, 1, 0, 3], out: Sticker[] = [], used = new Set<string>()
  const same = (s: Sticker) => out.length > 1 && out.slice(-2).every((x) => keyOf(x) === keyOf(s))
  for (let i = 0; used.size < pools[0].length; i++) {
    const pool = pools[plan[i % 10]], s = pool.find((x) => !used.has(x.id) && !same(x)) ?? pool.find((x) => !used.has(x.id))!
    out.push(s); used.add(s.id)
  }
  return out.map((s) => s.id)
}
// About 1 in 6 is from outside what they like, starting third, so they can discover something. The picks change daily.
export function mix(list: Sticker[], w: Record<string, number>) {
  const day = Math.floor(Date.now() / 86400000), rank = (s: Sticker) => [...(s.id + day)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7)
  const mine = list.filter((s) => score(w, s) > 0), other = list.filter((s) => score(w, s) <= 0).sort((a, b) => rank(a) - rank(b))
  if (!mine.length) return list
  const out = [...mine]
  for (let at = 2; other.length && at <= out.length; at += 6) out.splice(at, 0, other.shift()!)
  return [...out, ...other]
}
