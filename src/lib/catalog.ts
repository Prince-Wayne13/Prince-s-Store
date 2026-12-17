import { STICKERS, type Sticker, type Tier } from "../data/stickers"
import { ANIME_LIST, type Anime } from "../data/anime"
import { read, write } from "./store"
// Stickers the admin tagged or added, and anime the admin added from requests.
export type Tag = { tier?: Tier; anime?: string; topic?: string; off?: boolean }
export const getTags = () => read<Record<string, Tag>>("tags", {})
export const setTag = (id: string, t: Tag) => write("tags", { ...getTags(), [id]: { ...getTags()[id], ...t } })
export const getExtra = () => read<Sticker[]>("extra", [])
export const addExtra = (s: Sticker) => write("extra", [...getExtra(), s])
export const allStickers = (): Sticker[] => { const tags = getTags(); return [...STICKERS, ...getExtra()].map((s) => ({ ...s, topic: tags[s.id]?.topic ?? s.topic ?? "Anime", ...(tags[s.id]?.tier ? { tier: tags[s.id].tier! } : {}), ...(tags[s.id]?.anime ? { anime: tags[s.id].anime! } : {}), off: !!tags[s.id]?.off })) }
export const liveStickers = () => allStickers().filter((s) => !s.off)
export const findSticker = (id: string) => allStickers().find((s) => s.id === id)
export const getAnimeExtra = () => read<string[]>("animeExtra", [])
export const addAnimeExtra = (name: string) => write("animeExtra", [...new Set([...getAnimeExtra(), name])])
export const allAnime = (): Anime[] => [...ANIME_LIST, ...getAnimeExtra().filter((n) => !ANIME_LIST.some((a) => a.name.toLowerCase() === n.toLowerCase())).map((name) => ({ name }))]
