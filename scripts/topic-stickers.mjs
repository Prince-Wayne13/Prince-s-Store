// Rebuilds the placeholder pictures in public/stickers/topics so every topic shares one frame:
// die-cut white edge, coloured panel, one simple motif, slogan, topic tag. Run: node scripts/topic-stickers.mjs
import { writeFileSync } from "node:fs"
const OUT = new URL("../public/stickers/topics/", import.meta.url)
const COL = { flame: ["#FFB162", "#1B2632"], blue: ["#2C3B4D", "#EEE9DF"], truffle: ["#A35139", "#EEE9DF"] }
const motif = {
  memes: (c) => `<circle cx="150" cy="118" r="44" fill="none" stroke="${c}" stroke-width="8"/><circle cx="135" cy="108" r="6" fill="${c}"/><circle cx="165" cy="108" r="6" fill="${c}"/><path d="M128 132 Q150 154 172 132" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/>`,
  coding: (c) => `<path d="M118 92 L84 122 L118 152 M182 92 L216 122 L182 152 M164 84 L136 160" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`,
  engineering: (c) => `<circle cx="150" cy="122" r="26" fill="none" stroke="${c}" stroke-width="8"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<rect x="143" y="68" width="14" height="18" fill="${c}" transform="rotate(${a} 150 122)"/>`).join("")}`,
  finance: (c) => `<rect x="94" y="122" width="20" height="36" fill="${c}"/><rect x="128" y="102" width="20" height="56" fill="${c}"/><rect x="162" y="82" width="20" height="76" fill="${c}"/><rect x="196" y="62" width="20" height="96" fill="${c}"/>`,
  accounting: (c) => `<rect x="94" y="72" width="112" height="88" fill="none" stroke="${c}" stroke-width="7"/><path d="M94 100 H206 M94 128 H206 M150 72 V160" stroke="${c}" stroke-width="5"/>`,
  business: (c) => `<rect x="96" y="96" width="108" height="64" fill="none" stroke="${c}" stroke-width="8"/><path d="M128 96 V82 H172 V96 M96 124 H204" fill="none" stroke="${c}" stroke-width="8"/>`,
  health: (c) => `<path d="M132 78 H168 V112 H202 V148 H168 V182 H132 V148 H98 V112 H132 Z" fill="none" stroke="${c}" stroke-width="8" stroke-linejoin="round" transform="translate(0 -20)"/>`,
}
const P = {
  memes: [["IT IS", "WHAT IT", "IS"], ["SEND", "HELP"], ["NO", "THOUGHTS"]],
  coding: [["IT WORKS", "ON MY", "MACHINE"], ["git push", "and pray"], ["404", "SLEEP", "NOT FOUND"]],
  engineering: [["TRUST", "THE", "MATHS"], ["MEASURE", "TWICE"], ["PI = 3", "CLOSE", "ENOUGH"]],
  finance: [["BUY LOW", "CRY", "LOWER"], ["CASH", "FLOW", "KING"], ["COMPOUND", "INTEREST"]],
  accounting: [["DEBITS", "= CREDITS"], ["IT", "BALANCES!"], ["MONTH", "END", "SURVIVOR"]],
  business: [["SIDE", "HUSTLE"], ["CEO OF", "TRYING"], ["CLOSED", "THE DEAL"]],
  health: [["DRINK", "WATER"], ["NIGHT", "SHIFT", "HERO"], ["REST IS", "WORK TOO"]],
}
for (const [topic, list] of Object.entries(P)) list.forEach((lines, k) => {
  const [bg, fg] = Object.values(COL)[k]
  const longest = Math.max(...lines.map((l) => l.length)), size = Math.min(40, Math.floor(214 / (longest * 0.78))), gap = Math.round(size * 1.12), blockH = (lines.length - 1) * gap + size * 0.72, y0 = 165 + (150 - blockH) / 2 + size * 0.72
  const text = lines.map((l, j) => `<text x="150" y="${y0 + j * gap}" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="${size}" fill="${fg}">${l}</text>`).join("")
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><rect x="6" y="6" width="288" height="388" rx="30" fill="#F5F2EB"/><rect x="18" y="18" width="264" height="364" rx="22" fill="${bg}"/><rect x="28" y="28" width="244" height="344" rx="16" fill="none" stroke="${fg}" stroke-opacity=".35" stroke-width="2" stroke-dasharray="6 6"/><g transform="translate(150 98) scale(.74) translate(-150 -122)">${motif[topic](fg)}</g>${text}<rect x="82" y="326" width="136" height="26" rx="13" fill="${fg}"/><text x="150" y="344" text-anchor="middle" font-family="Arial,sans-serif" font-size="12" font-weight="700" letter-spacing="3" fill="${bg}">${topic.toUpperCase()}</text></svg>\n`
  writeFileSync(new URL(`${topic}-${k + 1}.svg`, OUT), svg)
})
