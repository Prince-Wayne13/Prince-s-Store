import { useMemo } from "react"
import { liveStickers } from "../lib/catalog"
import { TOPICS } from "../data/stickers"
import { cx } from "../lib/cx"
// Genres come from TOPICS and from the stickers that really exist, so a new genre shows up here by itself.
// Each tile shows a real sticker from that genre (one that fits the chosen gender), so people pick by looking, not reading.
const HINT: Record<string, string> = { Anime: "Characters and scenes", Memes: "Random and funny", Coding: "Bugs, git, late nights", Engineering: "Builders and maths", Finance: "Money moves", Accounting: "Debits and credits", Business: "Hustle", Health: "Care and wellness", Cartoons: "Shows and films", Gaming: "Play and respawn", Sports: "Clubs and players", Music: "Beats and instruments", Quotes: "Words to live by", Faith: "Verses and prayer", Style: "Cute and aesthetic", Cars: "Speed" }
export function TopicPicker({ selected, onToggle, gender = "" }: { selected: string[]; onToggle: (t: string) => void; gender?: "" | "girls" | "guys" }) {
  const all = liveStickers(), tiles = useMemo(() => TOPICS.map((t) => {
    const of = all.filter((s) => s.topic === t).sort((a, b) => (b.likes ?? 0) - (a.likes ?? 0))
    return { t, n: of.length, pic: (of.find((s) => gender && s.gender === gender) ?? of.find((s) => !s.gender) ?? of[0])?.src }
  }).filter((x) => x.n > 0 || selected.includes(x.t)), [all.length, gender])
  return (<ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">{tiles.map(({ t, n, pic }) => { const on = selected.includes(t)
    return <li key={t}><button aria-pressed={on} onClick={() => onToggle(t)} className={cx("flex h-full min-h-[68px] w-full items-center gap-2 border p-2 text-left", on ? "border-[var(--flame)] bg-[var(--flame)] text-[var(--deep)]" : "border-border bg-card")}>
      {pic && <img src={pic} alt="" loading="lazy" className="size-12 shrink-0 bg-[var(--palladian)] object-contain" />}
      <span className="min-w-0"><b className="t-card block truncate">{on ? "✓ " : ""}{t}</b><span className="block text-[11px] leading-tight">{HINT[t] ?? `${n} stickers`}</span></span></button></li> })}</ul>)
}
export function GenderPick({ value, onPick }: { value: string; onPick: (g: "" | "girls" | "guys") => void }) {
  return (<div className="mb-5"><p className="font-semibold">Which styles first?</p><div className="mt-2 flex gap-2">{([["girls", "Girls"], ["guys", "Guys"], ["", "Surprise me"]] as const).map(([g, l]) => <button key={l} aria-pressed={value === g} onClick={() => onPick(g)} className={cx("h-11 flex-1 border font-semibold", value === g ? "border-[var(--flame)] bg-[var(--flame)] text-[var(--deep)]" : "border-border bg-card")}>{l}</button>)}</div>
    <p className="mt-1 text-[12px] text-muted-foreground">You will still see everything. This only decides what comes first.</p></div>)
}
