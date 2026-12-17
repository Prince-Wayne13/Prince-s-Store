import { mk } from "../data/sizes"
import type { Order } from "./server"
export const wa = (t: string) => `https://wa.me/265890794873?text=${encodeURIComponent(t)}`
// Built from the saved order, so it can be sent again at any time.
export const orderLink = (o: Omit<Order, "date" | "status">) =>
  wa([`Order ${o.id}`, ...o.lines, `Total: ${mk(o.total)}`, `Name: ${o.name}`, `Number: ${o.number}`, `Delivery: ${o.place}${o.branch ? ", nearest CTS branch: " + o.branch : ""}`, o.custom ? "I will attach my picture or voice note here." : ""].filter(Boolean).join("\n"))
