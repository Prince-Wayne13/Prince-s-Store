export type Tier = "common" | "rare" | "epic" | "legendary"
export type Sticker = { id: string; src: string; tier: Tier; name: string }
// Demo only: tiers are handed out by position until you tag each sticker in the admin area.
const COUNT = 52
const tierOf = (i: number): Tier => (i % 17 === 0 ? "legendary" : i % 6 === 0 ? "epic" : i % 3 === 0 ? "rare" : "common")
export const STICKERS: Sticker[] = Array.from({ length: COUNT }, (_, k) => { const i = k + 1; const id = "s" + String(i).padStart(2, "0"); return { id, src: `/stickers/${id}.jpg`, tier: tierOf(i), name: `Sticker ${String(i).padStart(2, "0")}` } })
export const TIERS: { tier: Tier; label: string; chance: number }[] = [
  { tier: "common", label: "Common", chance: 0.65 }, { tier: "rare", label: "Rare", chance: 0.23 },
  { tier: "epic", label: "Epic", chance: 0.1 }, { tier: "legendary", label: "Legendary", chance: 0.02 },
]
