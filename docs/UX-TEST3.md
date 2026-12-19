# Round 3: calmer background, soft look, Grid or Scroll, pack receipt

No database migration in this round.

## What changed
| Area | Files | Change |
| --- | --- | --- |
| Background | `styles/index.css` | One solid calm colour (paper with a cool tint, text contrast 14.3 to 1). The cursor grid lines and glow are 20% strength. Older phones fall back to the same tint at 25%. |
| Soft look | `styles/index.css`, `pages/Login.tsx`, `pages/Welcome.tsx`, `components/PageTip.tsx`, `pages/Shop.tsx` | White rounded cards for login and onboarding, rounded buttons and inputs inside them, rounded top corners on the size pop-up. Scoped with `.soft` so the rest of the store keeps its sharp edges. |
| Grid or Scroll | `components/ViewToggle.tsx`, `components/StickerFeed.tsx`, `pages/Shop.tsx` | Two always-visible buttons next to Filters. Scroll shows one sticker per screen, snapping, between the header and the bottom bar. Same list, same filters, same size pop-up. The choice is remembered. The tour always shows the grid. |
| Pack receipt | `components/PackReceipt.tsx`, `pages/Packs.tsx` | After a spin: shop price of the cards, what you pay, what you save and the percent, with each sticker listed. A pack worth no more than its price says so and shows no saving. The size buttons also show the price per sticker. |
| Page tips | `components/PageTip.tsx` | The Shop tip explains Grid and Scroll. Tips sit at the top while the feed is open so they never cover the price card. |
| Home | `pages/Home.tsx` | The eight topics are one swipeable row on phones (all still there), a grid from tablets up. Home is 4.3 screens, was 4.6. |

## QA checklist
- [ ] New visitor on a phone: lands on the Welcome card with Log in, Create account, Continue as guest. No menu bar yet.
- [ ] Continue as guest: Home opens and the tour starts. Skip works.
- [ ] Create an account: onboarding card is white and rounded, ends on the Shop.
- [ ] Shop: Grid and Scroll both visible. Scroll: one sticker per screen, counter changes, Choose size opens the usual pop-up, Grid brings the grid back.
- [ ] iPhone Chrome: the feed fills the space between the top bar and the bottom bar, also when Chrome's own bar grows or shrinks.
- [ ] Spin a pack: the receipt shows shop price, pay, save. Check one pack with a Legendary and one with only Commons.
- [ ] Move a finger around: the grid is faint, never strong.
- [ ] Dark mode: onboarding, login and tips stay white cards with dark text.

## Not tested here
Account creation, login, spinning a pack and Admin need the live database, which the build machine cannot reach. The receipt was checked on its own with sample cards.
