import catalog from "./catalog.json"
export type Tier = "common" | "rare" | "epic" | "legendary"
export type Sticker = { id: string; src: string; tier: Tier; name: string; anime: string; topic: string; gender?: "girls" | "guys" | null; off?: boolean; source?: "ordered" | "made"; stock?: number; days?: number; likes?: number; hot?: number; restock_on?: string }
export const TOPICS = ["Anime", "Cartoons", "Movies & TV", "Memes", "Gaming", "Sports", "Music", "Quotes", "Faith", "Aesthetic", "Fashion", "Books", "Cars", "Coding", "Engineering", "Finance", "Health", "Accounting", "Business"]
export const STICKERS = catalog as Sticker[]
export const PACK_SIZE: Record<Tier, string> = { common: "3.5 x 5.5", rare: "4 x 4", epic: "4 x 6", legendary: "up to 4 x 6" }
export const LIST_PRICE: Record<Tier, number> = { common: 800, rare: 800, epic: 1000, legendary: 1500 }
export const PACK_PRICE: Record<number, number> = { 5: 4000, 10: 7500 }
// Legendary is never a stock sticker: it is a custom one
export const customCard = (n: number): Sticker => ({ id: "custom-" + n, src: "", tier: "legendary", anime: "Custom", topic: "Custom", name: "Custom sticker" })
// What a whole pack can turn out to be. The server decides (migration 0017).
export const PACK_KINDS = [{ label: "Common", chance: 85 }, { label: "Elite", chance: 12 }, { label: "Legendary", chance: 3 }]
export const packKind = (cards: Sticker[]) => PACK_KINDS[Math.min(2, cards.filter((c) => c.tier === "legendary").length)].label
