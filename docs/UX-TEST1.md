# UX pass after Test 1

Branch `ux-test1-improvements`. Run `supabase/migrations/0010_insights.sql` for restock dates and the admin Insights tab. Everything else works without it.

## What changed, by area
| Area | Files | Change |
| --- | --- | --- |
| Mobile navigation | `app/Shell.tsx`, `lib/lock.ts`, `app/App.tsx`, `styles/index.css` | More sits above the bottom bar using `dvh` and `env(safe-area-inset-bottom)`. "Take the tour" is pinned at the bottom of the menu. Background scroll is locked and restored. A link first closes the menu, then navigates. Focus goes into the menu and back to the button. Targets are 48px. |
| Guide | `components/Tour.tsx`, `components/Hint.tsx` | About half the copy. Detail sits behind "Why this matters". Progress is saved. Leaving the guide pauses it and shows "Resume guide". Dismiss is one tap. Contextual tip in the size picker. |
| Sticker discovery | `pages/Home.tsx`, `components/StickerBoard.tsx`, `pages/Shop.tsx` | New Stickers card beside Packs. "Explore stickers" board grouped by anime or collection with thumbnails. Thumbnail opens the detail. Shop keeps its own button. Secondary filters sit behind one "Filters" button. |
| Shop states | `pages/Shop.tsx`, `lib/catalog.ts`, `pages/Admin.tsx`, migration 0010 | Every empty state says why and what to do. A restock date shows only when the admin sets one. No countdowns, no fake stock. |
| Visual polish | `styles/index.css`, `scripts/topic-stickers.mjs`, `public/stickers/topics/*` | Hover only where hover exists. One sticker card with default, pressed, selected and focus states. Placeholder art redrawn in one frame. |
| Theme | `index.html`, `app/Shell.tsx` | New visitors get light. Dark is a choice and is remembered. |
| Admin | `components/AdminInsights.tsx`, `lib/insights.ts`, migration 0010 | Insights tab: most liked anime, most added stickers, most viewed collections. Counts only. |
| Test 1 review | `pages/Login.tsx`, `components/Toast.tsx`, `components/Heart.tsx`, `pages/Winners.tsx`, `pages/Packs.tsx` | Red error box with icon, shake, focus on the password field. One link colour. Toasts for like, save, add, remove. Winners and Packs explained where they appear. Hero primary button now opens the shop (issue 7). |

## QA checklist
- [ ] iPhone Chrome: More opens fully above the bottom bar. "Take the tour" is visible without scrolling.
- [ ] iPhone Chrome: with More open, tap Home. More closes and you land on Home. The page behind never moved.
- [ ] Android Chrome: same two checks. Rotate the phone with More open.
- [ ] Open a sticker pop-up, try to scroll. The page behind stays still. Close it: the page is where you left it.
- [ ] Tap through the sticker grid on a phone. No card stays "hovered" after a tap.
- [ ] Desktop: cards lift on hover, buttons nudge, nothing flickers.
- [ ] Light mode is the first thing a new visitor sees, even with the phone set to dark. Switch to dark, refresh: still dark.
- [ ] Both themes: board, cards, toasts, pop-up and login error are readable.
- [ ] Empty filters: "On the shelf now" with nothing in stock, "Saved" with nothing saved, a search with no match. Each says why and offers a next step.
- [ ] Guide: start, leave to the FAQ in the middle, see "Resume guide", resume on the same step. Close the tab mid-guide and reopen: a pill, not a full-screen block. Dismiss with the x.
- [ ] Wrong password: red box, icon, field outlined and focused.
- [ ] Heart a sticker: it pops and a toast says "Saved". Add to cart: toast says so.
- [ ] Admin > Insights: counts appear after you open stickers and add to cart on a phone.

## Needs a design decision
- Custom sticker in every spin: check printing cost first (a 4 x 6 custom is MK 1,425 at list price).
- What "Legendary" means: bigger, rarer, or both.
- Prizes: the Winners page now says only the top two each month win. Confirm that is the rule you want to keep.
- More sticker types (butterflies, floral): needs new art.
- Test issue 7 (Home buttons all go to Packs): ask the tester which buttons they pressed.
- Restock dates are optional. Do you want a "Notify me" for a whole filter, or per sticker as now?
- The non-anime stickers are still placeholders (redrawn, not final art).
