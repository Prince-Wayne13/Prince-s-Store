import { createRoot } from "react-dom/client"
import "@fontsource/public-sans/800.css"
import "@fontsource/source-sans-3/400.css"
import "@fontsource/source-sans-3/600.css"
import "@fontsource/ibm-plex-mono/400.css"
import "./styles/index.css"
import App from "./app/App"
createRoot(document.getElementById("root")!).render(<App />)
