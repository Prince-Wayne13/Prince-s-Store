import { useState } from "react"
import { Btn, Page } from "../app/ui"
import { SizeRef } from "../components/SizeRef"
import { mk, SIZES } from "../data/sizes"
export default function Sizes() {
  const [z, set] = useState(SIZES[0])
  return (<Page title="Sizes" lead="Tap a size to see its price and what it compares to."><div className="max-w-[520px]">
    <div className="flex flex-wrap gap-2">{SIZES.map((x) => <Btn key={x.label} variant={x === z ? "primary" : "secondary"} aria-pressed={x === z} onClick={() => set(x)}>{x.label}</Btn>)}</div>
    <p className="mt-4 t-section">{mk(z.price)}{z.custom ? ` · custom ${mk(z.custom)}` : ""}</p><div className="mt-2"><SizeRef z={z} /></div></div></Page>)
}
