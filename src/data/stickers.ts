export type Tier = "common" | "rare" | "epic" | "legendary"
export type Sticker = { id: string; src: string; tier: Tier; name: string; anime: string; topic: string; off?: boolean; source?: "ordered" | "made"; stock?: number; days?: number; likes?: number; hot?: number; restock_on?: string }
// Demo only: tiers are handed out by position until you tag each sticker in the admin area.
const COUNT = 52
const tierOf = (i: number): Tier => (i % 6 === 0 ? "epic" : i % 3 === 0 ? "rare" : "common")
const GROUPS: Record<string, number[]> = {
  "Attack on Titan": [3, 8, 10, 12, 13, 36, 37, 52], Bleach: [11, 30, 31, 32, 33, 34, 35], Naruto: [22, 23, 24, 25], "One Piece": [39, 43, 44, 45, 46, 51],
  "Frieren: Beyond Journey's End": [18, 19, 20, 21], Berserk: [15, 26, 27], "The Apothecary Diaries": [28, 29], Quotes: [1, 5, 7, 47, 50],
}
const SKIP = [4, 17, 40, 41, 42] // repeats, and one picture that is not a sticker
const ANIME = [...Object.keys(GROUPS), "Other"]
const ANIME_STICKERS: Sticker[] = Array.from({ length: COUNT }, (_, k) => k + 1).filter((i) => !SKIP.includes(i)).map((i) => {
  const id = "s" + String(i).padStart(2, "0"), anime = ANIME.find((a) => GROUPS[a]?.includes(i)) ?? "Other"
  return { id, src: `/stickers/${id}.jpg`, tier: tierOf(i), anime, topic: "Anime", name: `${anime} ${String(i).padStart(2, "0")}` }
})
export const TOPICS = ["Anime", "Memes", "Coding", "Engineering", "Finance", "Accounting", "Business", "Health"]
// Placeholder text designs until the real non-anime stickers are uploaded in Admin.
const TOPIC_STICKERS: Sticker[] = TOPICS.slice(1).flatMap((topic, t) => [1, 2, 3].map((n) => ({ id: `${topic.toLowerCase()}-${n}`, src: `/stickers/topics/${topic.toLowerCase()}-${n}.svg`, tier: tierOf(t * 3 + n), anime: "Other", topic, name: `${topic} ${n}` })))
export const STICKERS: Sticker[] = [...ANIME_STICKERS, ...TOPIC_STICKERS]
export const PACK_SIZE: Record<Tier, string> = { common: "3 x 5", rare: "4 x 4", epic: "4 x 6", legendary: "up to 4 x 6" }
export const LIST_PRICE: Record<Tier, number> = { common: 800, rare: 800, epic: 950, legendary: 1425 }
export const PACK_PRICE: Record<number, number> = { 5: 4000, 10: 8000 }
// Legendary is never a stock sticker: it is a custom one
export const customCard = (n: number): Sticker => ({ id: "custom-" + n, src: "", tier: "legendary", anime: "Custom", topic: "Custom", name: "Custom sticker" })
export const TIERS: { tier: Tier; label: string; chance: number }[] = [
  { tier: "common", label: "Common", chance: 0.65 }, { tier: "rare", label: "Rare", chance: 0.23 },
  { tier: "epic", label: "Epic", chance: 0.1 }, { tier: "legendary", label: "Legendary", chance: 0.02 },
]
