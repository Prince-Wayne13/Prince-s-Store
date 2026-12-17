import { useState } from "react"
import { Btn, Page } from "../app/ui"
import { SizeRef } from "../components/SizeRef"
import { mk, SIZES } from "../data/sizes"
export default function Sizes() {
  const [z, set] = useState(SIZES[0])
  return (<Page title="Sizes" lead="See how big each sticker really is before you buy: next to a bank card and on an A4 sheet. Tap any size."><div className="grid gap-6 md:grid-cols-2">
    <div><div className="flex flex-wrap gap-2">{SIZES.map((x) => <Btn key={x.label} variant={x === z ? "primary" : "secondary"} aria-pressed={x === z} onClick={() => set(x)}>{x.label}</Btn>)}</div>
      <p className="mt-4 t-section">{mk(z.price)}{z.custom ? ` · custom ${mk(z.custom)}` : ""}</p><div className="mt-4"><SizeRef z={z} /></div></div>
    <figure><svg viewBox="0 0 21 29.7" className="mx-auto w-full max-w-[420px] border border-foreground/40 bg-white" role="img" aria-label={`A4 sheet ${z.board} with ${z.label} highlighted`}>
      {SIZES.filter((x) => x.board === z.board).map((x) => <g key={x.label} onClick={() => set(x)} className="cursor-pointer"><rect x={x.x} y={x.y} width={x.bw} height={x.bh} fill={x === z ? "#FFB162" : "#EEE9DF"} stroke="#1B2632" strokeWidth=".08" /><text x={x.x + x.bw / 2} y={x.y + x.bh / 2 + .3} textAnchor="middle" fontSize=".8" fontWeight="700">{x.label}</text></g>)}
    </svg><figcaption className="mt-2 text-center text-muted-foreground">A4 sheet {z.board} of 4</figcaption></figure></div></Page>)
}
