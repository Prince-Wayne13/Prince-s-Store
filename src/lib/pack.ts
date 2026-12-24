import { allStickers } from "./catalog"
import { PACK_KINDS } from "../data/stickers"

// A pack is rebuilt from the saved order line, so packs ordered before this change show up too.
export type PackItem = { name: string; src: string }
export type OrderedPack = { size: number; tier: string; items: PackItem[] }
const CUSTOM = "Custom sticker"

export function packsOf(lines: string[], preview = ""): OrderedPack[] {
  const all = allStickers()
  return lines.flatMap((line) => {
    const m = line.match(/^Pack of (\d+): (.*)$/)
    if (!m) return []
    const names = m[2].split(", ")
    const customs = names.filter((n) => n === CUSTOM).length
    return [{
      size: Number(m[1]),
      tier: PACK_KINDS[Math.min(2, customs)].label,
      items: names.map((name) => ({ name, src: name === CUSTOM ? preview : all.find((s) => s.name === name)?.src ?? "" })),
    }]
  })
}

const load = (src: string) => new Promise<HTMLImageElement | null>((res) => {
  if (!src) return res(null)
  const im = new Image()
  im.crossOrigin = "anonymous"
  im.onload = () => res(im)
  im.onerror = () => res(null)
  im.src = src
})

// Draws the pack as one picture to send. It holds no name, number or order code.
export async function packImage(p: OrderedPack): Promise<File> {
  const cols = 5, cell = 200, gap = 16, top = 90
  const rows = Math.ceil(p.items.length / cols)
  const c = document.createElement("canvas")
  c.width = cols * cell + (cols + 1) * gap
  c.height = top + rows * (cell + gap) + 50
  const g = c.getContext("2d")!
  g.fillStyle = "#0F1822"
  g.fillRect(0, 0, c.width, c.height)
  g.textAlign = "center"
  g.textBaseline = "middle"
  g.fillStyle = "#FFB162"
  g.font = "bold 40px sans-serif"
  g.fillText(`${p.tier} pack of ${p.size}`, c.width / 2, top / 2)
  const pics = await Promise.all(p.items.map((i) => load(i.src)))
  p.items.forEach((item, n) => {
    const x = gap + (n % cols) * (cell + gap), y = top + Math.floor(n / cols) * (cell + gap), im = pics[n]
    g.fillStyle = "#FFFFFF"
    g.fillRect(x, y, cell, cell)
    if (im) {
      const k = Math.min(cell / im.width, cell / im.height), w = im.width * k, h = im.height * k
      g.drawImage(im, x + (cell - w) / 2, y + (cell - h) / 2, w, h)
    } else {
      g.fillStyle = "#0F1822"
      g.font = "bold 18px sans-serif"
      g.fillText(item.name, x + cell / 2, y + cell / 2, cell - 12)
    }
  })
  g.fillStyle = "#FFFFFF"
  g.font = "24px sans-serif"
  g.fillText("Prince's Store", c.width / 2, c.height - 28)
  const blob = await new Promise<Blob | null>((res) => c.toBlob(res, "image/png"))
  if (!blob) throw new Error("No picture")
  return new File([blob], `${p.tier.toLowerCase()}-pack.png`, { type: "image/png" })
}
