import { mk } from "../data/sizes"
import type { Order } from "./server"
export const STORE_WHATSAPP = "265890794873"
export const waLink = (text: string) => `https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(text)}`
// Orders saved before messages were stored get theirs rebuilt from the order.
export const orderMessage = (o: Order) => o.message ?? `Order ${o.id}\n${o.lines.join("\n")}\nTotal: ${mk(o.total)}\nName: ${o.name}\nNumber: ${o.number}\nDelivery: ${o.place}${o.branch ? ", nearest CTS branch: " + o.branch : ""}`
