import { LIKE, type Size } from "../data/sizes"
// The chosen size in words
export function SizeRef({ z }: { z: Size }) {
  return <p aria-live="polite" className="text-[14px]"><b>{z.w} x {z.h} cm.</b> {LIKE[z.label]}</p>
}
