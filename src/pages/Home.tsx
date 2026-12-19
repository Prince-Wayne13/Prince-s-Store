import { liveStickers } from "../lib/catalog"
import { Link } from "../app/ui"
import { Icon } from "../ui/icons"
import { getTaste, score, weights } from "../lib/taste"
import { TOPICS } from "../data/stickers"
import { CutoutCard, HeroSlides } from "../components/blocks"
import { StickerWall } from "../components/StickerWall"
import { getPublicReviews, loadReviews } from "../lib/posts"
import { useTick } from "../lib/server"
const order = { legendary: 0, epic: 1, rare: 2, common: 3 }
const CARDS = [
  { src: "/hero/itachi.webp", pin: "Browse", label: "01", title: "Stickers", description: "Pick the exact sticker you want.", cta: "Shop stickers", href: "#/shop" },
  { src: "/hero/law.webp", pin: "Surprise", label: "02", title: "Packs", description: "5 or 10 surprise stickers, worth at least what you pay.", cta: "Open a pack", href: "#/packs" },
  { src: "/hero/levi.webp", pin: "Monthly", label: "03", title: "Winners", description: "The top 2 buyers each month win a free prize.", cta: "See winners", href: "#/winners" },
  { src: "/hero/ace.webp", pin: "Help", label: "04", title: "How it works", description: "Spins and ordering, in short.", cta: "Read the FAQ", href: "#/faq" },
]
export default function Home() {
  useTick(); const mine = getTaste().topics, topics = [...mine, ...TOPICS.filter((t) => !mine.includes(t))], FEATURED = [...liveStickers()].sort((a, b) => score(weights(getTaste()), b) - score(weights(getTaste()), a) || order[a.tier] - order[b.tier]).slice(0, 6), reviews = getPublicReviews().slice(0, 3)
  return (<main id="main" className="home-depth">
    <div className="mt-6 pb-4"><div className="wrap">
      <HeroSlides>
        <h1 className="display max-w-[9ch]" tabIndex={-1}>Stick what you love.</h1>
        <p className="mt-4 max-w-[36ch] text-[17px]">Anime, memes, code, money, health and more. Pick one, open a surprise pack, or have your own made.</p>
        <div className="mt-6 flex flex-wrap items-center gap-3"><Link href="#/shop" variant="flame">Shop stickers</Link><Link href="#/packs" variant="secondary">Open a pack</Link></div>
      </HeroSlides>
      <ul className="relative z-10 mx-3 -mt-6 grid grid-cols-2 gap-3 sm:mx-4 sm:gap-4 lg:grid-cols-4">{CARDS.map((c) => <li key={c.title} className="flex"><CutoutCard {...c} /></li>)}</ul>
    </div></div>
    <section className="wrap mt-8" aria-label="Sticker wall"><div className="flex items-end justify-between gap-3"><h2 className="t-section">Explore stickers</h2><a href="#/shop" className="inline-flex min-h-11 items-center font-semibold text-accent underline">Shop all</a></div>
      <p className="mt-1 text-muted-foreground">Tap a sticker to see its price and sizes.</p><div className="mt-3"><StickerWall /></div></section>
    <section className="wrap mt-8" aria-label="Browse by interest"><h2 className="t-section">What are you into?</h2>
      <ul className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0">{topics.map((t) => <li key={t} className="shrink-0 sm:shrink"><a href={`#/shop?topic=${t}`} className="lift flex h-14 items-center justify-between gap-3 border border-border px-4 font-semibold">{t}<Icon name="arrowRight" /></a></li>)}</ul></section>
    <section className="mt-10" aria-label="Featured stickers"><h2 className="t-section wrap">Featured stickers</h2>
      <ul className="car car-track mt-4">{FEATURED.map((s) => <li key={s.id} className={`car-card r-${s.tier} !w-[200px] !flex-[0_0_200px]`}><div className="pcard"><img src={s.src} alt={s.name} loading="lazy" /><span className="badge">{s.tier}</span></div></li>)}</ul></section>
    {reviews.length > 0 && <section className="wrap mt-10" aria-label="Reviews"><h2 className="t-section">What buyers say</h2><ul className="mt-4 grid gap-4 md:grid-cols-3">{reviews.map((r, n) => <li key={n} className="border border-border p-4"><p>{"★".repeat(r.stars)}</p><p className="mt-1">{r.text}</p><p className="mt-2 text-[12px] text-muted-foreground">{r.name}</p></li>)}</ul></section>}
  </main>)
}
