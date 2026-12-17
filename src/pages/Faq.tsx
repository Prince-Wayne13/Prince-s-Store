import { Page } from "../app/ui"
import { TIERS } from "../data/stickers"
import { MAX_SPINS, PITY_AT } from "../lib/server"
const QA = [
  ["How many spins do I get?", `${MAX_SPINS} a day for each pack size. If you spin again, you keep the new result.`],
  ["What are my chances?", `Per card: ${TIERS.map((t) => `${t.label} ${Math.round(t.chance * 100)}%`).join(", ")}.`],
  ["Is there a limit per pack?", "At most 2 Rare, 2 Epic and 1 Legendary. Any extra becomes a Common, so real chances are a little lower than listed."],
  ["Is a Legendary guaranteed?", `After ${PITY_AT} packs added to your cart without one, the next pack has one.`],
  ["How do I pay?", "Send your order, then pay using the options sent on WhatsApp."],
  ["Can I win a prize?", "Each month the top two customers win one."],
  ["Is this the final shop?", "This is a demo. Results are saved on your phone only."],
]
export default function Faq() {
  return (<Page title="FAQ"><div className="max-w-[720px] border-t border-border">{QA.map(([q, a]) => <details key={q} className="border-b border-border py-4"><summary className="t-card cursor-pointer">{q}</summary><p className="mt-2 text-muted-foreground">{a}</p></details>)}</div></Page>)
}
