import { STICKERS, TIERS } from "../data/stickers"
import { Link } from "../app/ui"
const order = { legendary: 0, epic: 1, rare: 2, common: 3 }
const FEATURED = [...STICKERS].sort((a, b) => order[a.tier] - order[b.tier]).slice(0, 8)
export default function Home() {
  return (<main id="main">
    <section className="dark-panel"><div className="wrap grid items-center gap-10 py-12 md:grid-cols-2 md:py-20">
      <div><p className="eyebrow !text-[var(--oat)]">Prince's Store</p>
        <h1 className="display mt-3" tabIndex={-1}>Open a pack.<br /><span className="text-[var(--flame)]">Find your anime.</span></h1>
        <p className="mt-5 max-w-[46ch] text-[17px] text-[var(--oat)]">Every pack is a surprise. Five or ten stickers, a few rare ones, and maybe a Legendary.</p>
        <div className="mt-7 flex flex-wrap gap-3"><Link href="#/packs" variant="flame">Open a pack</Link><Link href="#/sizes" variant="secondary">See sizes</Link></div></div>
      <a href="#/packs" aria-label="Open a pack" className="mx-auto"><div className="pack !w-[200px] rotate-[-4deg]">Prince's<br />Pack</div></a>
    </div></section>
    <section className="wrap mt-12"><h2 className="t-section">Featured stickers</h2>
      <ul className="mt-4 flex snap-x gap-4 overflow-x-auto pb-3">{FEATURED.map((s) => <li key={s.id} className={`r-${s.tier} w-[150px] shrink-0 snap-start md:w-[180px]`}><div className="pcard aspect-[3/4]"><img src={s.src} alt={s.name} loading="lazy" /><span className="badge">{s.tier}</span></div></li>)}</ul></section>
    <section className="wrap mt-12 grid gap-6 md:grid-cols-3">{[["1", "Pick a pack", "Five or ten stickers."], ["2", "Spin and flip", "Two spins a day. Watch each card turn."], ["3", "Order on WhatsApp", "Keep the ones you love and send your order."]].map(([n, t, d]) => <div key={n} className="border border-border p-5"><div className="mono text-[var(--truffle)]">0{n}</div><h3 className="t-card mt-2">{t}</h3><p className="mt-1 text-muted-foreground">{d}</p></div>)}</section>
    <section className="wrap mt-12"><h2 className="t-section">Your chances, per card</h2>
      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">{TIERS.map((t) => <div key={t.tier} className={`r-${t.tier} border-l-4 bg-muted p-4`} style={{ borderColor: "var(--rc)" }}><div className="t-card">{t.label}</div><div className="mono mt-1 text-[22px]">{Math.round(t.chance * 100)}%</div></div>)}</div></section>
  </main>)
}
