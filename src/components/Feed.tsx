import { mk, SIZES } from "../data/sizes"
import { useEffect, useMemo, useRef, useState } from "react"
import { Btn } from "../app/ui"
import type { Sticker } from "../data/stickers"
import { react, reacted, stockLabel } from "../lib/catalog"
import { buildFeed, learn, markSeen } from "../lib/feed"
import { getTaste, saveTaste } from "../lib/taste"
export const share = (s: Sticker) => {
  const url = `${location.origin}${location.pathname}#/shop?s=${s.id}`
  if (navigator.share) navigator.share({ title: s.name, url }).catch(() => {}); else window.open(`https://wa.me/?text=${encodeURIComponent(s.name + " " + url)}`, "_blank")
}
export function Feed({ list, open }: { list: Sticker[]; open: (s: Sticker) => void }) {
  const [shown, setShown] = useState(10)
  // Ordered once per visit, so posts do not jump around while you scroll.
  const ids = useMemo(() => buildFeed(list), [list.map((s) => s.id).join()])
  const posts = ids.map((id) => list.find((s) => s.id === id)).filter((s): s is Sticker => !!s)
  return (<><ul className="mx-auto mt-4 max-w-[460px] space-y-8">{posts.slice(0, shown).map((s) => <Post key={s.id} s={s} open={open} />)}</ul>
    {shown < posts.length && <div className="mt-6 text-center"><Btn variant="secondary" onClick={() => setShown(shown + 10)}>Show more</Btn></div>}</>)
}
function Post({ s, open }: { s: Sticker; open: (s: Sticker) => void }) {
  const ref = useRef<HTMLLIElement>(null), [err, setErr] = useState(""), [want, setWant] = useState<boolean | null>(null), liked = want ?? reacted(s.id, "like"), taste = getTaste(), wished = taste.wish.includes(s.id)
  useEffect(() => {
    let timer = 0
    const eye = new IntersectionObserver(([e]) => { clearTimeout(timer); if (e.isIntersecting) timer = window.setTimeout(() => { learn(s, "look"); markSeen(s.id); eye.disconnect() }, 2000) }, { threshold: 0.6 })
    eye.observe(ref.current!)
    return () => { clearTimeout(timer); eye.disconnect() }
  }, [s.id])
  const like = (on: boolean) => { if (on === liked) return; setErr(""); setWant(on); react(s.id, "like", on).then(() => { if (on) learn(s, "like") }).catch((x) => setErr((x as Error).message)).finally(() => setWant(null)) }
  return (<li ref={ref}>
    <div className={`r-${s.tier} pcard !h-auto aspect-[3/4] select-none`} onDoubleClick={() => like(true)}><img src={s.src} alt={s.name} loading="lazy" /></div>
    <p className="mt-2 flex items-baseline justify-between gap-2 font-semibold">{s.name}<button className="hit text-[13px] font-normal text-muted-foreground underline" onClick={() => share(s)}>Share</button></p><p className="text-[13px] text-muted-foreground">From {mk(SIZES[0].price)} · {stockLabel(s)}{s.likes ? `, ${s.likes} ${s.likes === 1 ? "like" : "likes"}` : ""}</p>
    <div className="mt-2 flex flex-wrap gap-2">
      <Btn variant="secondary" className="react" aria-pressed={liked} onClick={() => like(!liked)}>{liked ? "♥ Liked" : "♡ Like"}</Btn>
      <Btn variant="secondary" className="react" aria-pressed={wished} onClick={() => { saveTaste({ ...taste, wish: wished ? taste.wish.filter((x) => x !== s.id) : [...taste.wish, s.id] }); if (!wished) learn(s, "wish") }}>{wished ? "Saved" : "Save"}</Btn>
      <Btn variant="flame" data-tour="choose" onClick={() => open(s)}>Choose size</Btn></div>
    {err && <p role="alert" className="text-destructive">{err}</p>}</li>)
}
