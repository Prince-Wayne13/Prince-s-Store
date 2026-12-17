import { Page } from "../app/ui"
const BOARDS = [
  { name: "Board 1", w: 30, h: 30, cols: 6, rows: 8, color: "#2C3B4D" },
  { name: "Board 2", w: 30, h: 50, cols: 6, rows: 5, color: "#A35139" },
  { name: "Board 3", w: 45, h: 45, cols: 4, rows: 5, color: "#B5651D" },
]
export default function Sizes() {
  return (<Page title="Sizes" lead="Each A4 board shows one size only, drawn to scale.">
    <div className="grid gap-8 md:grid-cols-3">{BOARDS.map((b) => {
      const size = `${b.w / 10} x ${b.h / 10} cm`, gap = 4, x0 = (210 - b.cols * b.w - (b.cols - 1) * gap) / 2
      return (<figure key={b.name}><svg viewBox="0 0 210 297" role="img" aria-label={`${b.name}: ${b.cols * b.rows} stickers of ${size}`} className="w-full border border-foreground/40 bg-white">
        <text x="105" y="14" textAnchor="middle" fontSize="9" fontWeight="800" fill={b.color}>{size}</text>
        {Array.from({ length: b.cols * b.rows }, (_, i) => { const x = x0 + (i % b.cols) * (b.w + gap), y = 22 + Math.floor(i / b.cols) * (b.h + gap)
          return <g key={i}><rect x={x} y={y} width={b.w} height={b.h} fill={b.color} fillOpacity=".12" stroke={b.color} strokeWidth="1" /><text x={x + b.w / 2} y={y + b.h / 2 + 2} textAnchor="middle" fontSize="5" fill={b.color}>{b.w / 10}×{b.h / 10}</text></g> })}
      </svg><figcaption className="mt-2 font-semibold">{b.name}: {size}, {b.cols * b.rows} per A4</figcaption></figure>) })}</div>
  </Page>)
}
