import { Icon } from "../ui/icons"
import { useState } from "react"
import { Btn, Page } from "../app/ui"
import { AnimeSearch } from "../components/AnimeSearch"
import { saveTaste, getTaste, type Taste } from "../lib/taste"
import { currentUser, markOnboarded } from "../lib/auth"
import { GenderPick, TopicPicker } from "../components/TopicPicker"
const flip = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v])
const COPY = {
  topics: ["What are you into?", "Tap a few. Takes 10 seconds."],
  rank: ["Your best anime", "Search and tap in order, best first."],
  watched: ["What you have watched", "Tap everything you have seen."],
} as const
type Step = keyof typeof COPY
export default function Welcome() {
  const [at, setStep] = useState(0), [t, setT] = useState<Taste>(getTaste)
  // Short for everyone: pick what you like. Members who picked Anime can also put their favourites in order.
  const member = !!currentUser()
  const steps: Step[] = member && t.topics.includes("Anime") ? ["topics", "rank"] : ["topics"]
  const step = steps[at], last = at === steps.length - 1
  const finish = () => { saveTaste({ ...t, done: true }); markOnboarded(); location.hash = "/" }
  const go = (n: number) => {
    const next = steps[n] === "watched" && !t.watched.length ? { ...t, watched: [...t.rank] } : t
    setT(next); saveTaste(next); setStep(n)
  }
  const picked = step === "topics" ? t.topics : step === "rank" ? t.rank : t.watched
  return (<Page title={COPY[step][0]} lead={COPY[step][1]}><div className="soft soft-card max-w-[640px] p-5 sm:p-6">
    {steps.length > 1 && <div className="mb-4 flex gap-1" role="img" aria-label={`Step ${at + 1} of ${steps.length}`}>{steps.map((_, i) => <span key={i} className={`h-1.5 flex-1 ${i <= at ? "bg-[var(--flame)]" : "bg-muted"}`} />)}</div>}
    {step === "topics" && <GenderPick value={t.gender} onPick={(gender) => setT({ ...t, gender })} />}
    {step === "topics" && <TopicPicker gender={t.gender} selected={t.topics} onToggle={(n) => setT({ ...t, topics: flip(t.topics, n) })} />}
    {step === "rank" && <><AnimeSearch ordered selected={t.rank} onToggle={(n) => setT({ ...t, rank: flip(t.rank, n) })} />
      {t.rank.length > 0 && <p className="mt-4 text-muted-foreground">Your order: {t.rank.map((n, i) => `${i + 1}. ${n}`).join(", ")}</p>}</>}
    {step === "watched" && <AnimeSearch selected={t.watched} onToggle={(n) => setT({ ...t, watched: flip(t.watched, n) })} placeholder="Search what you have watched" />}
    <div className="mt-6 flex flex-wrap gap-2">
      {at > 0 && <Btn variant="secondary" onClick={() => go(at - 1)}><Icon name="arrowLeft" />Back</Btn>}
      <Btn variant="flame" className="flex-1" onClick={() => (last ? finish() : go(at + 1))}>{picked.length ? "Next" : "Skip"}<Icon name="arrowRight" /></Btn>
    </div></div></Page>)
}
