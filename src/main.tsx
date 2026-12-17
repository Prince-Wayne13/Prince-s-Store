import { createRoot } from "react-dom/client"
import "@fontsource/public-sans/800.css"
import "@fontsource/source-sans-3/400.css"
import "@fontsource/source-sans-3/600.css"
import "@fontsource/ibm-plex-mono/400.css"
import "./styles/index.css"
import App from "./app/App"
// A failed Google or email link comes back with the error in the address. Send it to the login page.
const back = [location.search, location.hash].map((x) => new URLSearchParams(x.slice(1))).find((p) => p.has("error_description"))
if (back) history.replaceState(null, "", location.pathname + "#/login?problem=" + encodeURIComponent(back.get("error_code") ?? back.get("error") ?? "unknown"))
createRoot(document.getElementById("root")!).render(<App />)
