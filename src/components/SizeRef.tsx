import type { Size } from "../data/sizes"
// The chosen size beside a bank card, both at the same scale
export function SizeRef({ z }: { z: Size }) {
  const H = Math.max(z.h, 5.4)
  return (<figure><svg viewBox={`-.2 -.2 ${8.6 + 1 + z.w + .4} ${H + .4}`} className="mx-auto h-40 w-full" role="img" aria-label={`${z.label} next to a bank card`}>
    <rect y={H - 5.4} width="8.6" height="5.4" rx=".3" fill="#C9C1B1" /><text x="4.3" y={H - 2.4} textAnchor="middle" fontSize=".8">Bank card</text>
    <rect x="9.6" y={H - z.h} width={z.w} height={z.h} fill="#FFB162" stroke="#1B2632" strokeWidth=".1" /></svg>
    <figcaption className="text-center text-[13px]">{z.label} cm{/^A/.test(z.label) ? ` (${z.w} x ${z.h} cm)` : ""}, next to a bank card</figcaption></figure>)
}
