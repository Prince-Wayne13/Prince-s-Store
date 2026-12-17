export type Tier = "common" | "rare" | "epic" | "legendary"
export type Sticker = { id: string; src: string; tier: Tier; name: string; anime: string }
// Demo only: tiers are handed out by position until you tag each sticker in the admin area.
const COUNT = 52
const tierOf = (i: number): Tier => (i % 17 === 0 ? "legendary" : i % 6 === 0 ? "epic" : i % 3 === 0 ? "rare" : "common")
const GROUPS: Record<string, number[]> = {
  "Attack on Titan": [3, 8, 10, 12, 13, 36, 37, 52], Bleach: [11, 30, 31, 32, 33, 34, 35], Naruto: [22, 23, 24, 25], "One Piece": [39, 43, 44, 45, 46, 51],
  Frieren: [18, 19, 20, 21], Berserk: [15, 26, 27], "Apothecary Diaries": [28, 29], Quotes: [1, 5, 7, 47, 50],
}
const SKIP = [4, 17, 40, 41, 42] // repeats, and one picture that is not a sticker
export const ANIME = [...Object.keys(GROUPS), "Other"]
export const STICKERS: Sticker[] = Array.from({ length: COUNT }, (_, k) => k + 1).filter((i) => !SKIP.includes(i)).map((i) => {
  const id = "s" + String(i).padStart(2, "0"), anime = ANIME.find((a) => GROUPS[a]?.includes(i)) ?? "Other"
  return { id, src: `/stickers/${id}.jpg`, tier: tierOf(i), anime, name: `${anime} ${String(i).padStart(2, "0")}` }
})
export const SIZES = ["3 x 3 cm", "3 x 5 cm", "4.5 x 4.5 cm"]
export const TIERS: { tier: Tier; label: string; chance: number }[] = [
  { tier: "common", label: "Common", chance: 0.65 }, { tier: "rare", label: "Rare", chance: 0.23 },
  { tier: "epic", label: "Epic", chance: 0.1 }, { tier: "legendary", label: "Legendary", chance: 0.02 },
]
