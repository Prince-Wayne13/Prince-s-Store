import { Page } from "../app/ui"
export default function Winners() {
  return (<Page title="Winners" lead="Each month, our top two customers win a prize. Winners who agree appear here.">
    <section aria-label="Preview of the winner screen" className="deep-panel relative overflow-hidden"><div className="absolute inset-0" style={{ background: "radial-gradient(circle at 50% 0%, rgba(255,177,98,.45), transparent 60%)" }} />
      <div className="relative px-6 py-12 text-center md:py-16"><p className="eyebrow !text-[var(--flame)]">Preview of the winner screen</p>
        <h2 className="display mt-3 !text-[clamp(32px,6vw,64px)]">You are our<br /><span className="text-[var(--flame)]">Customer of the Month</span></h2>
        <p className="mx-auto mt-4 max-w-[46ch] text-[var(--oat)]">Thank you for being part of Prince's Store. Pick your prize: 3 packs, 5 random packs, or custom stickers.</p></div></section>
    <div className="mt-8 border border-dashed border-border p-8"><p className="t-card">No winners yet</p><p className="mt-1 text-muted-foreground">The first two will be picked at the end of the month.</p></div></Page>)
}
