import { adminDb, db } from "./supabase"
import { visitor } from "./catalog"

// Counts only. No names, no phone numbers: the admin sees which stickers and anime are popular, never who.
export type Kind = "view" | "add" | "remove"
export const logSticker = (id: string, kind: Kind) => { db?.rpc("sticker_event", { sticker: id, who: visitor(), what: kind }).then(() => {}, () => {}) }

export type Count = { name: string; n: number }
export type Insights = { anime_liked: Count[]; stickers_added: Count[]; collections_viewed: Count[]; stickers_liked: Count[] }
export async function loadInsights(): Promise<Insights> {
  const { data, error } = await adminDb!.rpc("insights")
  if (error) throw new Error("Could not load. Check your internet, or log in to admin again.")
  return data as Insights
}

// One row per sticker, most liked first. Counts only.
export type WallRow = { id: string; likes: number; views: number; adds: number }
export async function loadWall(): Promise<WallRow[]> {
  const { data, error } = await adminDb!.rpc("sticker_wall")
  if (error) throw new Error("Could not load the picture ranking. Run migration 0011 in Supabase, or log in to admin again.")
  return (data as WallRow[]) ?? []
}
