import { Safety } from "./components/Safety"
import { createRoot } from "react-dom/client"
import "@fontsource/public-sans/800.css"
import "@fontsource/source-sans-3/400.css"
import "@fontsource/source-sans-3/600.css"
import "@fontsource/ibm-plex-mono/400.css"
import "./styles/index.css"
import App from "./app/App"
import { report } from "./lib/report"
import { read, write } from "./lib/store"
// A failed Google or email link comes back with the error in the address. Send it to the login page.
const back = [location.search, location.hash].map((x) => new URLSearchParams(x.slice(1))).find((p) => p.has("error_description"))
if (back) history.replaceState(null, "", location.pathname + "#/login?problem=" + encodeURIComponent(back.get("error_code") ?? back.get("error") ?? "unknown"))
addEventListener("error", (e) => e.message && report(e.error ?? e.message))
addEventListener("unhandledrejection", (e) => report(e.reason))
createRoot(document.getElementById("root")!).render(<Safety><App /></Safety>)
// Follow the phone or computer theme until the person picks one with the sun/moon button. Then their pick wins.
const sys = matchMedia("(prefers-color-scheme: dark)")
sys.addEventListener("change", () => {
  const chosen = read<string>("theme", "")
  if (chosen === "dark" || chosen === "light") return
  const t = sys.matches ? "dark" : "light"
  document.documentElement.dataset.theme = t
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", t === "dark" ? "#131B24" : "#FAF8F4")
  write("sysTheme", t) // wakes the screens so the button icon updates
})
