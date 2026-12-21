import { Btn, Page } from "../app/ui"
import { AnimeSearch } from "../components/AnimeSearch"
import { getTaste, saveTaste, topAnime } from "../lib/taste"
import { GenderPick, TopicPicker } from "../components/TopicPicker"
import { useTick } from "../lib/store"
import { Icon } from "../ui/icons"
const flip = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v])
export default function Interests() {
  useTick(); const t = getTaste()
  const move = (i: number, by: number) => { const r = [...t.rank], j = i + by; if (j < 0 || j >= r.length) return; [r[i], r[j]] = [r[j], r[i]]; saveTaste({ ...t, rank: r }) }
  return (<Page title="My interests" lead="What you are into. The shop sorts by this, and My favourites packs lean towards your top 3.">
    <GenderPick value={t.gender} onPick={(gender) => saveTaste({ ...t, gender })} />
    <TopicPicker gender={t.gender} selected={t.topics} onToggle={(n) => saveTaste({ ...t, topics: flip(t.topics, n) })} />
    {!t.topics.includes("Anime") ? <p className="mt-6 text-muted-foreground">Pick Anime above to rank your favourite titles.</p> : <div className="mt-8 grid gap-10 md:grid-cols-2">
      <section aria-label="Favourites"><h2 className="t-section">Favourites, best first</h2>
        {!t.rank.length ? <p className="mt-2 text-muted-foreground">Nothing ranked yet. Search below and tap to add.</p> :
          <ol className="mt-3 space-y-2">{t.rank.map((a, i) => <li key={a} className="flex items-center gap-2 border border-border p-2"><b className="mono w-6 text-center">{i + 1}</b><span className="flex-1 font-semibold">{a}{i < 3 ? <span className="ml-2 text-[12px] font-normal text-muted-foreground">{["50%", "30%", "20%"][i]} of a favourites pack</span> : null}</span>
            <Btn variant="secondary" className="!h-11 !w-11 !px-0" aria-label={`Move ${a} up`} disabled={i === 0} onClick={() => move(i, -1)}><Icon name="chevDown" className="rotate-180" /></Btn>
            <Btn variant="secondary" className="!h-11 !w-11 !px-0" aria-label={`Move ${a} down`} disabled={i === t.rank.length - 1} onClick={() => move(i, 1)}><Icon name="chevDown" /></Btn>
            <Btn variant="secondary" className="!h-11 !w-11 !px-0" aria-label={`Remove ${a}`} onClick={() => saveTaste({ ...t, rank: flip(t.rank, a) })}><Icon name="x" /></Btn></li>)}</ol>}
        <h3 className="t-card mt-6">Add favourites</h3><div className="mt-2"><AnimeSearch ordered selected={t.rank} onToggle={(n) => saveTaste({ ...t, rank: flip(t.rank, n) })} /></div></section>
      <section aria-label="Watched"><h2 className="t-section">Watched ({t.watched.length})</h2><p className="mt-1 text-muted-foreground">Tap to tick or untick.</p>
        <div className="mt-3"><AnimeSearch selected={t.watched} onToggle={(n) => saveTaste({ ...t, watched: flip(t.watched, n) })} /></div>
        {topAnime(t).length > 0 && <p className="mt-6 text-muted-foreground">Your shop leans towards: {topAnime(t).map(([a]) => a).join(", ")}.</p>}
        <a href="#/welcome" className="mt-4 inline-block font-semibold text-accent underline">Redo Pick your style</a></section>
    </div>}</Page>)
}
