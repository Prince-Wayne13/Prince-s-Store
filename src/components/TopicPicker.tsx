import { TOPICS } from "../data/stickers"
import { cx } from "../lib/cx"
const HINT: Record<string, string> = { Anime: "Characters and scenes", Memes: "Random and funny", Coding: "Bugs, git, late nights", Engineering: "Builders and maths", Finance: "Money moves", Accounting: "Debits and credits", Business: "Hustle", Health: "Care and wellness" }
export function TopicPicker({ selected, onToggle }: { selected: string[]; onToggle: (t: string) => void }) {
  return (<ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">{TOPICS.map((t) => { const on = selected.includes(t)
    return <li key={t}><button aria-pressed={on} onClick={() => onToggle(t)} className={cx("h-full min-h-24 w-full border p-3 text-left", on ? "border-[var(--flame)] bg-[var(--flame)] text-[var(--deep)]" : "border-border bg-card")}><b className="t-card">{on ? "✓ " : ""}{t}</b><span className="mt-1 block text-[12px]">{HINT[t]}</span></button></li> })}</ul>)
}
