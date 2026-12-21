# Prince's Store (demo)

Sticker shop for every interest (anime, memes, coding, money, health and more). Real pictures are in `public/stickers` (804 WebP). The old `s01`-`s52` pictures and the SVGs in `public/stickers/topics` are placeholders and should stay hidden. Built with Vite and React, in the T-Tech look with the new colours.

## Run it on your computer
1. Install Node.js (version 20 or newer).
2. In this folder run `npm install`, then `npm run dev`.
3. Open the address it prints.

## Put it online (Vercel)
1. Make a new empty repo on GitHub and upload everything in this folder (not `node_modules`).
2. On vercel.com choose "Add New Project" and pick that repo.
3. Vercel finds Vite by itself. Press Deploy.

## What is real and what is pretend
- The look, pages, pack opening and flip are real.
- Onboarding (search, ranking, swipe deck that adapts), My anime, Account, Order page, Custom with a 2-minute voice note, and the Admin screens are built.
- Spins, rests, pauses, streaks, the Legendary meter, rewards, orders and monthly winners are decided and saved on the server (run migrations 0001 to 0006). The cart and taste are still saved on the phone.
- The admin passcode ("admin") sits in the page code. It is a demo gate, not security.
- All 804 stickers are tier Common for now.

## How the shop decides what to show first
One function, `rank()` in `src/lib/feed.ts`, orders stickers for the shop grid, the scroll view, walls and the home sheet. It adds up what the buyer told us (`taste.ts`: genres, girls/guys, anime ranking, swipes) and what they do (look, like, wish, cart, buy; fades over 14 days). It keeps the same genre from appearing more than twice in a row, and puts one sticker from outside their taste about every 6th place (daily, not on searches or filters). Pull down on the scroll view for a fresh order.

## Before going public
- The flip card in `src/vendor` came from the shared folder, whose notes say its licence is unknown. Check it first.
