import { Oops } from "./errors"
import { adminDb, db } from "./supabase"
import { visitor } from "./catalog"

// Counts only. No names, no phone numbers: the admin sees which stickers and anime are popular, never who.
export type Kind = "view" | "add" | "remove"
export const logSticker = (id: string, kind: Kind) => { db?.rpc("sticker_event", { sticker: id, who: visitor(), what: kind }).then(() => {}, () => {}) }

export type Count = { name: string; n: number }
export type Insights = { anime_liked: Count[]; stickers_added: Count[]; collections_viewed: Count[]; stickers_liked: Count[] }
export async function loadInsights(): Promise<Insights> {
  const { data, error } = await adminDb!.rpc("insights")
  if (error) throw new Oops("Could not load. Check your internet, or log in to admin again.")
  return data as Insights
}

// One row per sticker, most liked first. Counts only.
export type WallRow = { id: string; likes: number; views: number; adds: number; orders: number }
export async function loadWall(): Promise<WallRow[]> {
  const { data, error } = await adminDb!.rpc("sticker_wall")
  if (error) throw new Oops("Could not load the picture ranking. Run migrations 0011 and 0012 in Supabase, or log in to admin again.")
  return (data as WallRow[]) ?? []
}

// What people chose in Pick your style. Counts only, never who.
export type Ranked = { name: string; n: number; first: number; top3: number; points: number }
export type TasteBoard = { people: number; anime_people: number; topics: Count[]; ranked: Ranked[]; watched: Count[] }
export async function loadTasteBoard(): Promise<TasteBoard> {
  const { data, error } = await adminDb!.rpc("taste_board")
  if (error) throw new Oops("Could not load. Run migration 0012 in Supabase, or log in to admin again.")
  return data as TasteBoard
}
