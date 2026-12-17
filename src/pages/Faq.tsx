import { Page } from "../app/ui"
import { TIERS } from "../data/stickers"
import { MAX_SPINS, MIN_DELIVERY, PITY_AT, WINNER_CAP, WINNER_MIN } from "../lib/server"
import { mk } from "../data/sizes"
const QA = [
  ["How many spins do I get?", `${MAX_SPINS} for each pack size, then a 2-day rest. If you spin again, you keep the new result. If you have 3 spin days without an order, spinning pauses for a week.`],
  ["What are my chances?", `Per card: ${TIERS.map((t) => `${t.label} ${Math.round(t.chance * 100)}%`).join(", ")}. The Packs page shows each size and list price.`],
  ["Is there a limit per pack?", "At most 2 Rare, 2 Epic and 1 Legendary. Any extra becomes a Common, so real chances are a little lower than listed."],
  ["Is a Legendary guaranteed?", `After ${PITY_AT} packs added to your cart without one, the next pack has one.`],
  ["Is a pack worth what I pay?", "At list price, every pack is worth at least what you pay. Rarer cards push it higher."],
  ["What is My favourites?", "A pack weighted 50, 30 and 20 percent towards your top 3 picks (anime titles first, then topics). Set them in My interests."],
  ["What is a Legendary?", "A custom sticker, up to 4 x 6 cm, included in the pack price. Send your picture on the order page after you order."],
  ["How do I pay?", "Send your order on WhatsApp, then pay using the options shown on your order page. Unpaid orders cancel after 1 week."],
  ["How does delivery work?", `Hand over at MUBAS or KUHES, or send by CTS only. Delivery outside MUBAS and KUHES starts at ${mk(MIN_DELIVERY)}. We agree the fee on WhatsApp.`],
  ["Do I need an account to spin?", "Yes. Spins, streaks and rewards are saved to your account, so they cannot be reset or copied. You can still order stickers as a guest."],
  ["What do streaks give?", "Paid orders within 30 days of each other: 2 orders gives 1 extra spin, 3 gives 1 free random sticker, 5 gives 1 free custom sticker."],
  ["Can I win a prize?", `Each month the top two account holders (above ${mk(WINNER_MIN)} paid) win a prize worth up to ${mk(WINNER_CAP)} at list price: stock stickers or a custom sticker.`],
  ["Is it only anime?", "No. There are stickers for memes, coding, engineering, finance, accounting, business, health and anime. Missing your thing? Post it in Suggestions."],
  ["Is this the final shop?", "This is a demo. Results are saved on your phone only."],
]
export default function Faq() {
  return (<Page title="FAQ" lead="Straight answers about spins, chances, paying, delivery, streaks and prizes."><div className="max-w-[720px] border-t border-border">{QA.map(([q, a]) => <details key={q} className="border-b border-border py-4"><summary className="t-card cursor-pointer">{q}</summary><p className="mt-2 text-muted-foreground">{a}</p></details>)}</div></Page>)
}
