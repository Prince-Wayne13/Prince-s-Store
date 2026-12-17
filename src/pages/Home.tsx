import { liveStickers } from "../lib/catalog"
import { Link } from "../app/ui"
import { Icon } from "../ui/icons"
import { getTaste, score, weights } from "../lib/taste"
import { TOPICS } from "../data/stickers"
import { CutoutCard, HeroSlides } from "../components/blocks"
import { getPublicReviews, loadReviews } from "../lib/posts"
import { useTick } from "../lib/server"
const order = { legendary: 0, epic: 1, rare: 2, common: 3 }
const CARDS = [
  { src: "/hero/law.webp", pin: "Start", label: "01", title: "Packs", description: "A surprise set of 5 or 10 stickers, worth at least what you pay.", cta: "Open now", href: "#/packs" },
  { src: "/hero/levi.webp", pin: "Monthly", label: "02", title: "Winners", description: "The top two buyers each month win a free prize.", cta: "See winners", href: "#/winners" },
  { src: "/hero/ace.webp", pin: "Guide", label: "03", title: "How it works", description: "Spins, chances and ordering.", cta: "Read the FAQ", href: "#/faq" },
]
export default function Home() {
  useTick(); const mine = getTaste().topics, topics = [...mine, ...TOPICS.filter((t) => !mine.includes(t))], FEATURED = [...liveStickers()].sort((a, b) => score(weights(getTaste()), b) - score(weights(getTaste()), a) || order[a.tier] - order[b.tier]).slice(0, 8), reviews = getPublicReviews()
  return (<main id="main" className="home-depth">
    <div className="mt-6 pb-4"><div className="wrap">
      <HeroSlides>
        <h1 className="display max-w-[9ch]" tabIndex={-1}>Stick what you love.</h1>
        <p className="mt-4 max-w-[36ch] text-[17px]">Anime, memes, code, money, health and more. Buy the one you want, open a surprise pack, or have your own made.</p>
        <div className="mt-6 flex flex-wrap items-center gap-3"><Link href="#/packs" variant="flame">Open a pack</Link><Link href="#/shop" variant="flame">Browse the shop</Link></div>
      </HeroSlides>
      <ul className="relative z-10 mx-4 -mt-6 grid gap-6 md:grid-cols-3">{CARDS.map((c) => <li key={c.title} className="flex"><CutoutCard {...c} /></li>)}</ul>
    </div></div>
    <section className="wrap mt-10" aria-label="Browse by interest"><h2 className="t-section">What are you into?</h2><p className="mt-1 text-muted-foreground">Not only anime. Jump to your thing.</p>
      <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">{topics.map((t) => <li key={t}><a href={`#/shop?topic=${t}`} className="lift flex h-20 items-center justify-between border border-border px-4 font-semibold">{t}<Icon name="arrowRight" /></a></li>)}</ul></section>
    <section className="mt-12" aria-label="Featured stickers"><h2 className="t-section wrap">Featured stickers</h2>
      <ul className="car car-track mt-6">{FEATURED.map((s) => <li key={s.id} className={`car-card r-${s.tier} !w-[200px] !flex-[0_0_200px]`}><div className="pcard"><img src={s.src} alt={s.name} loading="lazy" /><span className="badge">{s.tier}</span></div></li>)}</ul></section>
    {reviews.length > 0 && <section className="wrap mt-12" aria-label="Reviews"><h2 className="t-section">What buyers say</h2><ul className="mt-4 grid gap-4 md:grid-cols-3">{reviews.map((r, n) => <li key={n} className="border border-border p-4"><p>{"★".repeat(r.stars)}</p><p className="mt-1">{r.text}</p><p className="mt-2 text-[12px] text-muted-foreground">{r.name}</p></li>)}</ul></section>}
  </main>)
}
