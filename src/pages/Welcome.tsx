import { useState } from "react"
import { Btn, Page } from "../app/ui"
import { AnimeSearch } from "../components/AnimeSearch"
import { SwipeCard, type Act } from "../components/SwipeCard"
import { nextCard, saveTaste, getTaste, type Taste } from "../lib/taste"
import { currentUser, markOnboarded } from "../lib/auth"
import { GenderPick, TopicPicker } from "../components/TopicPicker"
import type { Sticker } from "../data/stickers"
const flip = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v])
const COPY = {
  topics: ["What are you into?", "Tap a few. Takes 10 seconds."],
  rank: ["Your best anime", "Search and tap in order, best first."],
  watched: ["What you have watched", "Tap everything you have seen."],
  swipe: ["Which do you like?", "Swipe or tap. It teaches your feed."],
} as const
type Step = keyof typeof COPY
export default function Welcome() {
  const [at, setStep] = useState(0), [t, setT] = useState<Taste>(getTaste), [seen, setSeen] = useState<string[]>([])
  const [card, setCard] = useState<Sticker | null>(null)
  // Short for everyone, and the same for guests: pick, then a few swipes. Anime ranking is only for members who picked Anime.
  // Guests get 5 cards, members 8. The last swipe finishes by itself, so nobody has to find a Finish button.
  const member = !!currentUser(), LIMIT = member ? 8 : 5
  const steps: Step[] = member && t.topics.includes("Anime") ? ["topics", "rank", "swipe"] : ["topics", "swipe"]
  const step = steps[at], last = at === steps.length - 1
  const finish = (x: Taste = t) => { saveTaste({ ...x, done: true }); markOnboarded(); location.hash = "/" }
  const react = (a: Act | "neutral") => {
    if (!card) return
    const key = a === "like" ? "likes" : a === "less" ? "less" : a === "wish" ? "wish" : "neutral"
    const next = { ...t, [key]: [...new Set([...t[key], card.id])] }, ids = [...seen, card.id]
    setT(next); setSeen(ids); saveTaste(next)
    if (ids.length >= LIMIT) finish(next); else setCard(nextCard(next, ids))
  }
  const go = (n: number) => {
    const next = steps[n] === "watched" && !t.watched.length ? { ...t, watched: [...t.rank] } : t
    setT(next); saveTaste(next); setStep(n); if (steps[n] === "swipe") setCard(nextCard(next, seen))
  }
  const picked = step === "topics" ? t.topics : step === "rank" ? t.rank : t.watched
  return (<Page title={COPY[step][0]} lead={COPY[step][1]}><div className="soft soft-card max-w-[640px] p-5 sm:p-6">
    <div className="mb-4 flex gap-1" role="img" aria-label={`Step ${at + 1} of ${steps.length}`}>{steps.map((_, i) => <span key={i} className={`h-1.5 flex-1 ${i <= at ? "bg-[var(--flame)]" : "bg-muted"}`} />)}</div>
    {step === "topics" && <GenderPick value={t.gender} onPick={(gender) => setT({ ...t, gender })} />}
    {step === "topics" && <TopicPicker gender={t.gender} selected={t.topics} onToggle={(n) => setT({ ...t, topics: flip(t.topics, n) })} />}
    {step === "rank" && <><AnimeSearch ordered selected={t.rank} onToggle={(n) => setT({ ...t, rank: flip(t.rank, n) })} />
      {t.rank.length > 0 && <p className="mt-4 text-muted-foreground">Your order: {t.rank.map((n, i) => `${i + 1}. ${n}`).join(", ")}</p>}</>}
    {step === "watched" && <AnimeSearch selected={t.watched} onToggle={(n) => setT({ ...t, watched: flip(t.watched, n) })} placeholder="Search what you have watched" />}
    {step === "swipe" && <>{card && seen.length < LIMIT ? <><SwipeCard key={card.id} s={card} onAct={react} />
      <p className="mt-2 text-center font-semibold">{card.topic === "Anime" ? card.anime : card.topic} <span className="font-normal text-muted-foreground">· {seen.length + 1} of {LIMIT}</span></p>
      <div className="mt-3 grid grid-cols-4 gap-2"><Btn variant="secondary" className="!px-1" onClick={() => react("less")}>See less</Btn><Btn variant="secondary" className="!px-1" onClick={() => react("neutral")}>Not sure</Btn><Btn variant="flame" className="!px-1" onClick={() => react("like")}>Like</Btn><Btn className="!px-1" onClick={() => react("wish")}>Wishlist</Btn></div></> :
      <p>All done. Tap Finish.</p>}</>}
    <div className="mt-6 flex flex-wrap gap-2">
      {at > 0 && <Btn variant="secondary" onClick={() => go(at - 1)}>Back</Btn>}
      {!last ? <Btn variant="flame" className="flex-1" onClick={() => go(at + 1)}>{picked.length ? "Next" : "Skip"}</Btn> : <Btn variant="flame" className="flex-1" onClick={() => finish()}>Finish</Btn>}
    </div>
    <button onClick={() => finish()} className="mt-3 h-11 w-full underline">Skip all</button></div></Page>)
}
