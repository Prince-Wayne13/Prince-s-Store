import { Oops, say } from "./errors"
import { db } from "./supabase"
import { read, write } from "./store"
import { learn } from "./feed"
import { findSticker, loadStickers } from "./catalog"
import { afterOrder, type Order } from "./server"
import { refreshPlay } from "./play"

const need = () => { if (!db) throw new Oops("This is not ready yet. Please message us on WhatsApp."); return db }
const fail = (e: { message: string; code?: string }) => new Oops(say(e))
const guestKeys = () => read<string[]>("orderKeys", [])

export async function loadOrders() {
  if (!db) return
  const { data, error } = await db.rpc("my_orders", { keys: guestKeys() })
  if (!error) write("orders", data)
}

// Packs and rewards are sent as ids only. The server looks up what is in them, so the phone cannot invent a pack or a reward.
export type Items = {
  singles?: { id: string; name: string; size: string; qty: number }[]
  packs?: { draw: string }[]
  rewards?: string[]
  custom?: { size: string; text: string; in_pack?: boolean }
}
export type NewOrder = { buyer_name: string; buyer_phone: string; place: string; branch: string; items: Items }
export async function placeOrder(o: NewOrder, keepCart = false): Promise<Order> {
  // The same order keeps the same key until it is saved, so a double tap or a dropped connection cannot make two.
  const sig = JSON.stringify(o), last = read<{ sig: string; key: string } | null>("pending", null)
  const key = last?.sig === sig ? last.key : crypto.randomUUID()
  write("pending", { sig, key })
  const { data, error } = await need().rpc("order_now", { request: key, ...o })
  if (error) throw fail(error)
  const { data: { session } } = await need().auth.getSession()
  if (!session) write("orderKeys", [key, ...guestKeys()].slice(0, 50))
  write("pending", null)
  write("orders", [data, ...read<Order[]>("orders", []).filter((x) => x.id !== data.id)])
  o.items.singles?.forEach((x) => { const s = findSticker(x.id); if (s) learn(s, "bought") })
  afterOrder(keepCart)
  loadStickers(); refreshPlay()
  return data
}

export const MAX_UPLOAD = 5 * 1024 * 1024
// Pictures are redrawn before sending, which drops hidden details such as where the photo was taken.
async function clean(file: Blob): Promise<Blob> {
  const pic = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => { throw new Oops("That file is not a picture.") })
  for (let max = 2400; ; max *= 0.8) {
    const k = Math.min(1, max / Math.max(pic.width, pic.height)), c = document.createElement("canvas")
    c.width = Math.round(pic.width * k); c.height = Math.round(pic.height * k)
    c.getContext("2d")!.drawImage(pic, 0, 0, c.width, c.height)
    const out = await new Promise<Blob | null>((res) => c.toBlob(res, file.type, 0.92))
    if (!out) throw new Oops("The picture could not be prepared. Send it on WhatsApp instead.")
    if (out.size <= MAX_UPLOAD || max < 600) return out
  }
}
export async function uploadFile(o: Order, raw: Blob) {
  const file = raw.type.startsWith("image/") ? await clean(raw) : raw
  const type = file.type.split(";")[0]
  if (file.size > MAX_UPLOAD) throw new Oops("That file is over 5 MB. Send it on WhatsApp instead.")
  const { error } = await need().storage.from("custom").upload(`${o.id}/${o.token}/${crypto.randomUUID()}.${type.split("/")[1]}`, file, { contentType: type })
  if (error) throw new Oops("The file did not upload. Try again, or send it on WhatsApp.")
  write("uploads." + o.id, read("uploads." + o.id, 0) + 1)
}
export const uploadCount = (id: string) => read("uploads." + id, 0)

export async function answerPreview(o: Order, ok: boolean, note = "") {
  const { error } = await need().rpc("answer_preview", { order_id: o.id, token: o.token, ok, note })
  if (error) throw fail(error)
  await loadOrders()
}
export async function leaveReview(o: Order, stars: number, body: string) {
  const { error } = await need().rpc("leave_review", { order_id: o.id, token: o.token, stars, body })
  if (error) throw fail(error)
  await loadOrders()
}
export async function setPhone(raw: string) {
  const { error } = await need().rpc("set_phone", { raw })
  if (error) throw fail(error)
}

// ---------- admin: the database only answers these after the authenticator code ----------
export type Payment = { id: string; order_id: string; amount: number; method: string; reference: string | null; created_at: string }
export type AdminOrder = Order & { guest: boolean; payments: Payment[] }
export async function adminOrders(): Promise<AdminOrder[]> {
  await need().rpc("expire_orders")
  const { data, error } = await need().from("orders").select("*, payments(*)").order("created_at", { ascending: false }).limit(500)
  if (error) throw fail(error)
  return data.map((r) => ({
    id: r.id, token: r.request_key, date: Date.parse(r.created_at), paidAt: r.paid_at ? Date.parse(r.paid_at) : undefined,
    lines: r.lines, status: r.status, total: r.total, fee: r.delivery_fee, name: r.name, number: "0" + r.phone.slice(3),
    place: r.place, branch: r.branch ?? undefined, custom: r.custom ?? undefined, review: r.review ?? undefined, guest: r.guest, payments: r.payments,
  }))
}
export async function editOrder(id: string, fields: Record<string, unknown>) {
  const { error } = await need().from("orders").update(fields).eq("id", id)
  if (error) throw fail(error)
}
export async function addPayment(order_id: string, amount: number, method: string, reference: string) {
  const { error } = await need().from("payments").insert({ order_id, amount, method, reference: reference || null })
  if (error) throw error.code === "23505" ? new Oops("That reference is already recorded.") : fail(error)
}
export async function orderFiles(o: Order) {
  const store = need().storage.from("custom"), folder = `${o.id}/${o.token}`
  const { data, error } = await store.list(folder)
  if (error) throw fail(error)
  if (!data.length) return []
  const { data: urls, error: e } = await store.createSignedUrls(data.map((f) => `${folder}/${f.name}`), 3600)
  if (e) throw fail(e)
  return urls.map((u) => ({ path: u.path!, url: u.signedUrl ?? "", audio: /\.(webm|mp4|ogg|mpeg)$/.test(u.path!) }))
}
export async function deleteFiles(paths: string[]) {
  const { error } = await need().storage.from("custom").remove(paths)
  if (error) throw fail(error)
}
