import { db } from "./supabase"
import { read, write } from "./store"
import { visitor } from "./catalog"
export type Idea = { id: string; text: string; state: "pending" | "posted" | "hidden"; mark?: "Planned" | "Added" | null; likes: number; liked: boolean; comments: string[] }
export type PublicReview = { name: string; stars: number; text: string }
export const getBoard = () => read<Idea[]>("boardIdeas", [])
export const getPublicReviews = () => read<PublicReview[]>("publicReviews", [])
export async function loadBoard() { const r = await db?.rpc("board", { who: visitor() }); if (r?.data) write("boardIdeas", r.data) }
export async function loadReviews() { const r = await db?.rpc("reviews"); if (r?.data) write("publicReviews", r.data) }
async function call(name: string, args: Record<string, unknown>) {
  if (!db) throw new Error("This needs the database. See SETUP.md.")
  const { error } = await db.rpc(name, args)
  if (error) throw new Error(error.code === "P0001" ? error.message : "That did not work. Check your internet.")
  await loadBoard()
}
export const postIdea = (body: string) => call("post_idea", { who: visitor(), body })
export const likeIdea = (target: string, is_on: boolean) => call("like_idea", { who: visitor(), target, is_on })
export const commentIdea = (target: string, body: string) => call("comment_idea", { who: visitor(), target, body })
