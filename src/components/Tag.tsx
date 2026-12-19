import type { Badge } from "../lib/catalog"
import { cx } from "../lib/cx"
// A small label on a sticker. It only ever shows a real fact: stock left, most liked, or a match with your taste.
export const tagColors = (b: Badge) => b.tone === "warn" ? "bg-[var(--truffle)] text-[var(--palladian)]" : b.tone === "hot" ? "bg-[var(--flame)] text-[var(--deep)]" : "bg-primary text-primary-foreground"
export const Tag = ({ b }: { b: Badge | null }) => b && (<span className={cx("pointer-events-none absolute left-2 top-2 z-10 px-1.5 py-0.5 text-[11px] font-bold leading-tight shadow-sm", tagColors(b))}>{b.text}</span>)
