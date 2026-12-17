import { useState } from "react"
import { Btn, Page } from "../app/ui"
import { AnimeSearch } from "../components/AnimeSearch"
import { SwipeCard, type Act } from "../components/SwipeCard"
import { nextCard, saveTaste, getTaste, topAnime, weights, type Taste } from "../lib/taste"
import type { Sticker } from "../data/stickers"
const flip = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v])
const TITLES = ["Your best anime", "What you have watched", "Pick your style"]
const LEADS = ["Search and tap in order, best first. You can skip any step.", "Tap everything you have seen.", "Swipe or tap. Each answer changes what you see next. Not sure? Tap Not sure."]
export default function Welcome() {
  const [step, setStep] = useState(0), [t, setT] = useState<Taste>(getTaste), [seen, setSeen] = useState<string[]>([])
  const [card, setCard] = useState<Sticker | null>(() => nextCard(getTaste(), []))
  const finish = (x: Taste = t) => { saveTaste({ ...x, done: true }); location.hash = "/shop" }
  const react = (a: Act | "neutral") => {
    if (!card) return
    const key = a === "like" ? "likes" : a === "less" ? "less" : a === "wish" ? "wish" : "neutral"
    const next = { ...t, [key]: [...new Set([...t[key], card.id])] }, ids = [...seen, card.id]
    setT(next); setSeen(ids); setCard(nextCard(next, ids)); saveTaste(next)
  }
  const go = (n: number) => { if (n === 1 && !t.watched.length) setT({ ...t, watched: [...t.rank] }); setStep(n) }
  const w = weights(t), top = topAnime(t, 3), max = Math.max(1, ...top.map(([, v]) => v))
  return (<Page title={TITLES[step]} lead={LEADS[step]}><div className="max-w-[560px]">
    <p className="mb-4 text-[12px] text-muted-foreground" aria-live="polite">Step {step + 1} of 3. {step < 2 ? "Skip is fine: we will just show everything." : ""}</p>
    {step === 0 && <><AnimeSearch ordered selected={t.rank} onToggle={(n) => setT({ ...t, rank: flip(t.rank, n) })} />
      {t.rank.length > 0 && <p className="mt-4 text-muted-foreground">Your order: {t.rank.map((n, i) => `${i + 1}. ${n}`).join(", ")}</p>}</>}
    {step === 1 && <AnimeSearch selected={t.watched} onToggle={(n) => setT({ ...t, watched: flip(t.watched, n) })} placeholder="Search what you have watched" />}
    {step === 2 && <>{card ? <><SwipeCard key={card.id} s={card} onAct={react} />
      <p className="mt-2 text-center font-semibold">{card.anime}</p>
      <div className="mt-3 grid grid-cols-4 gap-2"><Btn variant="secondary" className="!px-1" onClick={() => react("less")}>See less</Btn><Btn variant="secondary" className="!px-1" onClick={() => react("neutral")}>Not sure</Btn><Btn variant="flame" className="!px-1" onClick={() => react("like")}>Like</Btn><Btn className="!px-1" onClick={() => react("wish")}>Wishlist</Btn></div></> :
      <p>You have seen every sticker. Tap Finish.</p>}
      <div className="mt-6" aria-live="polite"><span className="eyebrow">Your feed is learning ({seen.length} answered)</span>
        {top.length ? <ul className="mt-2 space-y-2">{top.map(([a, v]) => <li key={a}><div className="flex justify-between text-[13px]"><span>{a}</span><span>{Math.round((v / max) * 100)}%</span></div><div className="h-2 bg-muted"><div className="h-2 bg-[var(--flame)] transition-all" style={{ width: `${(v / max) * 100}%` }} /></div></li>)}</ul> : <p className="mt-2 text-muted-foreground">No lean yet. That is fine.</p>}
        {Object.values(w).some((v) => v < 0) && <p className="mt-2 text-[12px] text-muted-foreground">Anime you marked "see less" now show up less.</p>}</div></>}
    <div className="mt-6 flex flex-wrap gap-2">
      {step > 0 && <Btn variant="secondary" onClick={() => go(step - 1)}>Back</Btn>}
      {step < 2 ? <Btn variant="flame" className="flex-1" onClick={() => go(step + 1)}>{(step === 0 ? t.rank : t.watched).length ? "Next" : "Skip this step"}</Btn> : <Btn variant="flame" className="flex-1" onClick={() => finish()}>Finish</Btn>}
    </div>
    <button onClick={() => finish()} className="mt-3 h-11 w-full underline">Skip all and go to the shop</button></div></Page>)
}
