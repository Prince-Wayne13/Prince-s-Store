import type { Size } from "../data/sizes"
// The chosen size beside a bank card, both at the same scale
export function SizeRef({ z }: { z: Size }) {
  const H = 28 // one fixed scale (A4 height), so the bank card never changes size
  return (<figure><svg viewBox={`-.2 -.2 ${8.6 + 1 + 20 + .4} ${H + .4}`} className="mx-auto h-56 w-full" role="img" aria-label={`${z.label} next to a bank card`}>
    <rect y={H - 5.4} width="8.6" height="5.4" rx=".3" fill="#C9C1B1" /><text x="4.3" y={H - 2.4} textAnchor="middle" fontSize="1.4">Bank card</text>
    <rect x="9.6" y={H - z.h} width={z.w} height={z.h} fill="#FFB162" stroke="#1B2632" strokeWidth=".1" /><text x={9.6 + z.w / 2} y={H - z.h / 2 + .5} textAnchor="middle" fontSize="1.5" fontWeight="700" fill="#1B2632">{z.label}</text></svg>
    <figcaption className="text-center text-[13px]">{z.label} cm{/^A/.test(z.label) ? ` (${z.w} x ${z.h} cm)` : ""}, next to a bank card</figcaption></figure>)
}
