import { STICKERS, type Sticker, type Tier } from "../data/stickers"
import { ANIME_LIST, type Anime } from "../data/anime"
import { read, write } from "./store"
import { db } from "./supabase"
// Stickers the admin tagged or added, and anime the admin added from requests.
export type Tag = { tier?: Tier; anime?: string; topic?: string; off?: boolean }
export const getTags = () => read<Record<string, Tag>>("tags", {})
export const setTag = (id: string, t: Tag) => write("tags", { ...getTags(), [id]: { ...getTags()[id], ...t } })
export const getExtra = () => read<Sticker[]>("extra", [])
export const addExtra = (s: Sticker) => write("extra", [...getExtra(), s])
type Row = Omit<Sticker, "src"> & { image: string }
export async function loadStickers() {
  if (!db) return
  const { data } = await db.rpc("shop")
  if (data) write("stickers", (data as Row[]).map(({ image, ...s }) => ({ ...s, src: image })))
}
export const soldOut = (s: Sticker) => s.source === "ordered" && !s.stock
// Honest sold-out wording: a date only when one is set, never an invented countdown.
export const restockText = (s: Sticker) => (s.restock_on ? `Sold out. Restock expected ${new Date(s.restock_on + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" })}.` : "Currently sold out. Join the restock list to hear first.")
export const restockShort = (s: Sticker) => (s.restock_on ? `Sold out · back ${new Date(s.restock_on + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" })}` : "Sold out · notify me")
export const collectionOf = (s: Sticker) => (s.topic === "Anime" ? (s.anime === "Other" ? "More anime" : s.anime) : s.topic)
export const genderLabel = (s: Sticker) => (s.gender === "girls" ? "For girls" : s.gender === "guys" ? "For guys" : "")
export const stockLabel = (s: Sticker) => (s.stock ? `Available, ${s.stock} left` : soldOut(s) ? "Sold out" : `Made to order, ${s.days ?? 3} days`)
export async function editSticker(id: string, fields: Record<string, unknown>) {
  if (!db) return
  const { error } = await db.from("stickers").update(fields).eq("id", id)
  if (error) throw new Error("Not saved. Check your internet, or log in to admin again.")
  await loadStickers()
}
export async function newSticker(picture: Blob, fields: { name: string; topic: string; anime: string; tier: string }) {
  const id = "x" + Date.now().toString(36), store = db!.storage.from("stickers")
  const { error } = await store.upload(id + ".jpg", picture, { contentType: "image/jpeg", cacheControl: "31536000" })
  if (error) throw new Error("The picture did not upload.")
  const { error: e } = await db!.from("stickers").insert({ id, image: store.getPublicUrl(id + ".jpg").data.publicUrl, ...fields })
  if (e) throw new Error("Not saved. Try again.")
  await loadStickers()
}
export const visitor = () => { let v = read<string>("visitor", ""); if (!v) write("visitor", (v = crypto.randomUUID())); return v }
export const reacted = (id: string, kind: "like" | "notify") => read<string[]>(kind, []).includes(id)
export async function react(id: string, kind: "like" | "notify", on: boolean, number?: string) {
  if (!db) return
  const { error } = await db.rpc("react", { sticker: id, who: visitor(), what: kind, is_on: on, number })
  if (error) throw new Error(error.code === "P0001" ? error.message : "That did not work. Check your internet.")
  write(kind, on ? [...read<string[]>(kind, []), id] : read<string[]>(kind, []).filter((x) => x !== id))
  await loadStickers()
}
export const allStickers = (): Sticker[] => { const live = read<Sticker[]>("stickers", []); if (live.length) return live; const tags = getTags(); return [...STICKERS, ...getExtra()].map((s) => ({ ...s, topic: tags[s.id]?.topic ?? s.topic ?? "Anime", ...(tags[s.id]?.tier ? { tier: tags[s.id].tier! } : {}), ...(tags[s.id]?.anime ? { anime: tags[s.id].anime! } : {}), off: !!tags[s.id]?.off })) }
// The old drawn placeholders never show, even if the online list has not been told to hide them.
const shown = (s: Sticker) => !s.off && !s.src.startsWith("/stickers/topics/")
export const liveStickers = () => allStickers().filter((s) => shown(s) && !soldOut(s))
export const shopStickers = () => allStickers().filter(shown)
// Honest badges: each one comes from a real number, never invented. One per sticker, most useful first.
export type Badge = { text: string; tone: "warn" | "hot" | "you" }
export const lovedIds = () => new Set(shopStickers().filter((s) => (s.likes ?? 0) >= 3).sort((a, b) => (b.likes ?? 0) - (a.likes ?? 0)).slice(0, 3).map((s) => s.id))
export const badgeOf = (s: Sticker, loved: Set<string>): Badge | null =>
  soldOut(s) ? null : s.stock && s.stock <= 3 ? { text: `Only ${s.stock} left`, tone: "warn" } : loved.has(s.id) ? { text: "Most loved", tone: "hot" } : null
export const findSticker = (id: string) => allStickers().find((s) => s.id === id)
export const getAnimeExtra = () => read<string[]>("animeExtra", [])
export const addAnimeExtra = (name: string) => write("animeExtra", [...new Set([...getAnimeExtra(), name])])
export const allAnime = (): Anime[] => [...ANIME_LIST, ...getAnimeExtra().filter((n) => !ANIME_LIST.some((a) => a.name.toLowerCase() === n.toLowerCase())).map((name) => ({ name }))]
