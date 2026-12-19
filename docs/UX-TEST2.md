# Round 2: boards, onboarding data, tour and tips

Run `supabase/migrations/0011_sticker_wall.sql` and then `0012_onboarding_and_orders.sql` in Supabase. Without them the Admin boards show an error that names the missing migration. The shop itself does not need them.

## What changed
| Area | Files | Change |
| --- | --- | --- |
| Admin: Stickers | `components/AdminInsights.tsx`, `0012` | Sticker pictures ranked by Most liked, Most ordered or Most added to cart. Each shows likes, orders and adds. Counts only. |
| Admin: Onboarding | `components/AdminInsights.tsx`, `lib/taste.ts`, `0012` | Topics picked, favourite anime ranked (people, #1 picks, top 3, points), and anime watched, as full lists with search and a spreadsheet download. Nobody is named. |
| Admin flow | `components/AdminInsights.tsx` | Insights has three views: Stickers, Onboarding, Shop activity. The earlier rankings moved to Shop activity. |
| Tour | `components/Tour.tsx` | Six steps, all on Home, nothing to press. Shop, Packs, Cart, More, done. Cannot be left halfway. |
| Page tips | `components/PageTip.tsx`, `app/App.tsx` | First visit to Shop, Packs, Cart, Custom, Orders or Winners shows a few plain-words cards. Leaving the page counts as seen. "Take the tour" in More brings them back. |
| Customer wall | `components/StickerWall.tsx`, `styles/index.css` | Stickers laid on one paper sheet with a white edge and a small tilt. Search and collection buttons. |
| Honest marketing | `lib/catalog.ts`, `components/Tag.tsx`, `pages/Shop.tsx` | "Only N left" (real stock of 3 or fewer), "Most loved" (top 3 with 3 or more likes), "For you" (matches your top picks), and "N people like this" in the pop-up. Every label comes from a real number. |
| Privacy | `pages/Privacy.tsx` | One sentence saying picks are saved under the random number, never a name. |

## Marketing ideas used, and why they are honest
- Social proof: Most loved, like counts. Shown only from 3 likes up, so one like never looks like a crowd.
- Real scarcity: "Only 2 left" appears only when stock is really 3 or fewer. No countdowns, no invented stock.
- Personalisation (the Share a Coke idea): "For you" and the sort order come from what the buyer picked.
- Goal gradient and variable reward: streak bar and pack spins were already there. Nothing changed.
- Reduce effort (Fogg): short tour, tips only when needed, one tap from the wall to a sticker.

## QA checklist
- [ ] Finish Pick your style on a phone. In Admin > Insights > Onboarding the counts go up, with no names.
- [ ] People who finished onboarding before this update appear after they open the site once.
- [ ] Admin > Insights > Stickers: switch between Most liked, Most ordered, Most added. Place a test order and check Ordered goes up. Cancel it and check it goes back.
- [ ] A sticker inside a pack counts as 1 ordered.
- [ ] Download for a spreadsheet opens in Excel or Sheets with every title.
- [ ] New visitor: tour is six steps, ends on "You're set". Then open Shop: tip appears once. Leave and return: gone.
- [ ] Someone midway through the old long tour is not restarted.
- [ ] More > Take the tour shows the tour and the page tips again.
- [ ] Home wall on iPhone Chrome: sheet looks right in light and dark mode, tapping a sticker opens its pop-up.

## Needs a decision
- Anyone can type a made-up anime into the "Ask us to add" box and pick it. It would appear in the lists. Check titles you do not recognise before ordering stock.
- Orders are counted from the order text, by sticker name. If you rename a sticker, old orders keep the old name and stop counting for it.
- Per-person data (who liked what) is still not collected on purpose.
