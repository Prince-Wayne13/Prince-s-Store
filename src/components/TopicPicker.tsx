import { liveStickers } from "../lib/catalog"
import { TOPICS } from "../data/stickers"
import { cx } from "../lib/cx"
const HINT: Record<string, string> = { Anime: "Characters and scenes", Memes: "Random and funny", Coding: "Bugs, git, late nights", Engineering: "Builders and maths", Finance: "Money moves", Accounting: "Debits and credits", Business: "Hustle", Health: "Care and wellness", Cartoons: "Shows and films", Gaming: "Play and respawn", Sports: "Clubs and players", Music: "Beats and instruments", Quotes: "Words to live by", Faith: "Verses and prayer", Style: "Cute and aesthetic", Cars: "Speed" }
export function TopicPicker({ selected, onToggle }: { selected: string[]; onToggle: (t: string) => void }) {
  return (<ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">{TOPICS.filter((t) => selected.includes(t) || liveStickers().some((s) => s.topic === t)).map((t) => { const on = selected.includes(t)
    return <li key={t}><button aria-pressed={on} onClick={() => onToggle(t)} className={cx("h-full min-h-24 w-full border p-3 text-left", on ? "border-[var(--flame)] bg-[var(--flame)] text-[var(--deep)]" : "border-border bg-card")}><b className="t-card">{on ? "✓ " : ""}{t}</b><span className="mt-1 block text-[12px]">{HINT[t]}</span></button></li> })}</ul>)
}
export function GenderPick({ value, onPick }: { value: string; onPick: (g: "" | "girls" | "guys") => void }) {
  return (<div className="mt-5"><p className="font-semibold">Which styles first?</p><div className="mt-2 flex gap-2">{([["girls", "Girls"], ["guys", "Guys"], ["", "Mix of all"]] as const).map(([g, l]) => <button key={l} aria-pressed={value === g} onClick={() => onPick(g)} className={cx("h-11 flex-1 border font-semibold", value === g ? "border-[var(--flame)] bg-[var(--flame)] text-[var(--deep)]" : "border-border bg-card")}>{l}</button>)}</div></div>)
}
