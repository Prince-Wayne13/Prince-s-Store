// Two buttons, both always visible, the current one lit. No menu, no guessing what the icon means: each says its name.
export type View = "grid" | "feed" | "walls"
const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" fill="currentColor"><path d={d} /></svg>
const GRID = "M3.5 2h4A1.5 1.5 0 0 1 9 3.500v4A1.5 1.5 0 0 1 7.500 9h-4A1.5 1.5 0 0 1 2 7.500v-4A1.500 1.500 0 0 1 3.500 2Zm9 0h4A1.500 1.500 0 0 1 18 3.500v4A1.500 1.500 0 0 1 16.500 9h-4A1.500 1.500 0 0 1 11 7.500v-4A1.500 1.500 0 0 1 12.500 2Zm-9 9h4A1.500 1.500 0 0 1 9 12.500v4A1.500 1.500 0 0 1 7.500 18h-4A1.500 1.500 0 0 1 2 16.500v-4A1.500 1.500 0 0 1 3.500 11Zm9 0h4a1.500 1.500 0 0 1 1.500 1.500v4a1.500 1.500 0 0 1-1.500 1.500h-4a1.500 1.500 0 0 1-1.500-1.500v-4A1.500 1.500 0 0 1 12.500 11Z"
const FEED = "M6 1.500h8A1.500 1.500 0 0 1 15.500 3v14a1.500 1.500 0 0 1-1.500 1.500H6A1.500 1.500 0 0 1 4.500 17V3A1.500 1.500 0 0 1 6 1.500Z"
const WALL = "M2 3h16v6H2Zm0 8h16v6H2Z"
export function ViewToggle({ view, onView }: { view: View; onView: (v: View) => void }) {
  return (<div className="seg" role="group" aria-label="How to browse the stickers">
    <button aria-pressed={view === "grid"} title="Many stickers at once" onClick={() => onView("grid")}><Icon d={GRID} />Grid</button>
    <button aria-pressed={view === "feed"} title="One big sticker at a time" onClick={() => onView("feed")}><Icon d={FEED} />Scroll</button>
    <button data-tour="walls" aria-pressed={view === "walls"} title="Related stickers together" onClick={() => onView("walls")}><Icon d={WALL} />Walls</button></div>)
}
