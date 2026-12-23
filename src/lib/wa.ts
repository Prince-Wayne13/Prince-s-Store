import { mk } from "../data/sizes"
import type { Order } from "./server"
import { getPayMethods } from "./payments"
export const STORE_WHATSAPP = "265890794873"
export const waLink = (text: string) => `https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(text)}`
// Orders saved before messages were stored get theirs rebuilt from the order.
// How to pay and the order link are added so both stay in the customer's chat.
export const orderMessage = (o: Order) => {
  const base = o.message ?? `Order ${o.id}\n${o.lines.join("\n")}\nTotal: ${mk(o.total)}\nName: ${o.name}\nNumber: ${o.number}\nDelivery: ${o.place}${o.branch ? ", nearest CTS branch: " + o.branch : ""}`
  const pay = getPayMethods().map((m) => `${m.label}: ${m.number}${m.name ? ` (${m.name})` : ""}`)
  const how = pay.length ? `\n\nHow to pay (reference ${o.id}):\n${pay.join("\n")}${o.custom ? "\nFor a custom sticker, pay after you approve the preview." : ""}` : ""
  return `${base}${how}\n\nCheck your order: ${location.origin}${location.pathname}#/order/${o.id}`
}
