import { liveStickers } from "../lib/catalog"
import { Link } from "../app/ui"
import { Band } from "../components/Band"
import { CutoutCard, HeroSlides } from "../components/blocks"
import { getOrders, streak, useTick } from "../lib/server"
const order = { legendary: 0, epic: 1, rare: 2, common: 3 }
const CARDS = [
  { src: "/hero/law.webp", pin: "Start", label: "01", title: "Open a pack", description: "Five or ten surprise stickers.", cta: "Open now", href: "#/packs" },
  { src: "/hero/levi.webp", pin: "Monthly", label: "02", title: "Winners", description: "See the Customer of the Month.", cta: "See winners", href: "#/winners" },
  { src: "/hero/ace.webp", pin: "Guide", label: "03", title: "How it works", description: "Spins, chances and ordering.", cta: "Read the FAQ", href: "#/faq" },
]
export default function Home() {
  useTick(); const s = streak(), FEATURED = [...liveStickers()].sort((a, b) => order[a.tier] - order[b.tier]).slice(0, 8), reviews = getOrders().filter((o) => o.review && !o.review.hidden).slice(0, 3)
  return (<main id="main" className="home-depth">
    <Band kind="grid" tone="sky" cover={92} side="left" className="mt-6 pb-10 pt-8"><div className="wrap">
      <HeroSlides>
        <h1 className="display max-w-[9ch]" tabIndex={-1}>Open a pack.</h1>
        <p className="mt-4 max-w-[36ch] text-[17px]">Anime stickers, with a surprise in every pack.</p>
        <div className="mt-6 flex flex-wrap items-center gap-3"><Link href="#/packs" variant="flame">Open a pack</Link>
          {s > 0 && <span className="rounded-ctl border border-[var(--flame)] px-3 py-2 text-[13px] font-semibold text-[var(--flame)]">{s}-day streak</span>}</div>
      </HeroSlides>
      <ul className="relative z-10 mx-4 -mt-6 grid gap-6 md:grid-cols-3">{CARDS.map((c) => <li key={c.title} className="flex"><CutoutCard {...c} /></li>)}</ul>
    </div></Band>
    <section className="mt-12" aria-label="Featured stickers"><h2 className="t-section wrap">Featured stickers</h2>
      <ul className="car car-track mt-6">{FEATURED.map((s) => <li key={s.id} className={`car-card r-${s.tier} !w-[200px] !flex-[0_0_200px]`}><div className="pcard"><img src={s.src} alt={s.name} loading="lazy" /><span className="badge">{s.tier}</span></div></li>)}</ul></section>
    {reviews.length > 0 && <section className="wrap mt-12" aria-label="Reviews"><h2 className="t-section">What buyers say</h2><ul className="mt-4 grid gap-4 md:grid-cols-3">{reviews.map((o) => <li key={o.id} className="border border-border p-4"><p>{"★".repeat(o.review!.stars)}</p><p className="mt-1">{o.review!.text}</p><p className="mt-2 text-[12px] text-muted-foreground">{o.name.split(" ")[0]}</p></li>)}</ul></section>}
  </main>)
}
