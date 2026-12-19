import { Page } from "../app/ui"

const PARTS: [string, string][] = [
  ["What we collect", "Your name, email and WhatsApp number, your orders and delivery place, and any pictures, text or voice notes you send for a custom sticker. We also count visits with a random number saved on your device. When you pick topics and anime in Pick your style, we save those picks under that same random number, never your name, so we know what to stock."],
  ["Why", "To make and deliver your stickers, run rewards, and see what people like."],
  ["Who sees it", "The people running the store. Our database is hosted by Supabase, and orders are confirmed on WhatsApp. We do not sell your details."],
  ["Your choices", "You can ask to see, correct or delete your details. To delete your account, open Account, then Settings."],
  ["What stays after deleting", "Order amounts, items and payment records stay for our accounts, without your name or number on the order. Ask us on WhatsApp (0890 794 873) to remove custom pictures, voice notes or anything else."],
]
export default function Privacy() {
  return <Page title="Privacy"><div className="max-w-[60ch] space-y-5">{PARTS.map(([h, t]) => <section key={h}><h2 className="t-section">{h}</h2><p className="mt-1">{t}</p></section>)}</div></Page>
}
