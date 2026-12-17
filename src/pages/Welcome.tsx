import { useState } from "react"
import { Btn, Page } from "../app/ui"
import { ANIME, STICKERS } from "../data/stickers"
import { getTaste, saveTaste } from "../lib/server"
const shows = ANIME.filter((a) => a !== "Other" && a !== "Quotes")
export default function Welcome() {
  const [step, setStep] = useState(0), [t, setT] = useState(getTaste), [n, setN] = useState(0)
  const flip = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v])
  const done = () => { saveTaste({ ...t, done: true }); location.hash = "/shop" }
  const s = STICKERS[n]
  const react = (key: "likes" | "less" | "wish" | null) => { if (key) setT({ ...t, [key]: [...new Set([...t[key], s.id])] }); if (n >= 11) done(); else setN(n + 1) }
  const key = step === 0 ? "rank" : "watched"
  return (<Page title={["Your best anime", "What you have watched", "Pick your style"][step]} lead={["Tap in order, best first.", "Tap all you have seen.", `Sticker ${n + 1} of 12`][step]}><div className="max-w-[420px]">
    {step < 2 ? <><div className="flex flex-wrap gap-2">{shows.map((a) => { const at = t[key].indexOf(a); return <Btn key={a} variant={at >= 0 ? "primary" : "secondary"} aria-pressed={at >= 0} onClick={() => setT({ ...t, [key]: flip(t[key], a) })}>{step === 0 && at >= 0 ? `${at + 1}. ` : ""}{a}</Btn> })}</div>
      <Btn variant="flame" className="mt-6 w-full" onClick={() => setStep(step + 1)}>Next</Btn></> :
      <><img src={s.src} alt={s.name} className="mx-auto h-[46dvh] w-full object-contain" />
        <div className="mt-4 grid grid-cols-3 gap-2"><Btn variant="secondary" className="!px-2" onClick={() => react("less")}>See less</Btn><Btn variant="flame" className="!px-2" onClick={() => react("likes")}>Like</Btn><Btn className="!px-2" onClick={() => react("wish")}>Wishlist</Btn></div></>}
    <button onClick={done} className="mt-4 h-11 w-full underline">{step === 2 ? "Finish" : "Skip"}</button></div></Page>)
}
