import { Component, type ReactNode } from "react"
import { report } from "../lib/report"
// If a screen breaks, show a way back instead of a blank page.
export class Safety extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false }
  static getDerivedStateFromError() { return { broken: true } }
  componentDidCatch(x: unknown) { report(x) }
  render() {
    if (!this.state.broken) return this.props.children
    return (<main className="grid min-h-dvh place-items-center p-6 text-center"><div><h1 className="text-[24px] font-semibold">Something went wrong</h1><p className="mt-2">Reload the page to carry on.</p>
      <button className="mt-4 h-11 rounded-ctl bg-primary px-5 font-semibold text-primary-foreground" onClick={() => { location.hash = "/"; location.reload() }}>Reload</button></div></main>)
  }
}
