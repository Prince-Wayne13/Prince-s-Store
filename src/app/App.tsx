import { lazy, Suspense, useEffect } from "react"
import { useRoute } from "./router"
import { Nav, Footer } from "./Shell"
import Home from "../pages/Home"
import Packs from "../pages/Packs"
import Cart from "../pages/Cart"
import Shop from "../pages/Shop"
import Orders from "../pages/Orders"
import Welcome from "../pages/Welcome"
import Interests from "../pages/Interests"
import { currentUser } from "../lib/auth"
import { read, write, useTick } from "../lib/store"
import { refreshUser } from "../lib/auth"
import { loadPayMethods } from "../lib/payments"
import { loadReviews } from "../lib/posts"
import { loadStickers } from "../lib/catalog"
import { loadOrders } from "../lib/orders"
import { refreshPlay } from "../lib/play"
import { getTaste, syncTaste } from "../lib/taste"
import { Page } from "./ui"
import { Tour } from "../components/Tour"
import { track } from "../lib/track"
import { Toasts } from "../components/Toast"
import { PageTip } from "../components/PageTip"
const Winners = lazy(() => import("../pages/Winners"))
const Faq = lazy(() => import("../pages/Faq"))
const Sizes = lazy(() => import("../pages/Sizes"))
const Custom = lazy(() => import("../pages/Custom"))
const Board = lazy(() => import("../pages/Board"))
const Ideas = lazy(() => import("../pages/Ideas"))
const Account = lazy(() => import("../pages/Account"))
const OrderPage = lazy(() => import("../pages/Order"))
const Admin = lazy(() => import("../pages/Admin"))
const Login = lazy(() => import("../pages/Login"))
const Privacy = lazy(() => import("../pages/Privacy"))
const TITLES: Record<string, string> = { shop: "Shop stickers", packs: "Sticker packs", custom: "Custom stickers", orders: "Your orders", order: "Order", cart: "Cart", account: "Profile", sizes: "Sizes", faq: "FAQ", winners: "Winners", board: "Pulls board", ideas: "Suggestions", interests: "My interests", privacy: "Privacy", login: "Log in", signup: "Create account" }
export default function App() {
  const r = useRoute(); useEffect(() => { refreshUser().then(() => { if (new URLSearchParams(location.search).has("reset")) location.hash = "/reset" }).then(loadOrders).then(refreshPlay); loadPayMethods(); loadStickers(); loadReviews() }, [r.path]); useEffect(() => { window.scrollTo(0, 0); }, [r.path])
  useEffect(() => { if (r.segs[0] === "admin") return; track("visit"); if (r.segs[0] === "shop") track("view") }, [r.path])
  // People who finished onboarding before the admin boards existed are counted once, the first time this runs.
  useEffect(() => { syncTaste(getTaste()) }, [])
  useTick(); const me = currentUser(), guest = read("guest", false)
  // First visit asks how to come in. Then everyone who has not answered gets the questions; guests get one screen.
  useEffect(() => { if (r.path !== "/") return; if (!me && !guest) location.hash = "/start"; else if (!getTaste().done) location.hash = "/welcome" }, [r.path, !!me, guest])
  // Google and email links return here before the session has loaded, so move on once it has.
  useEffect(() => { if (me && (r.path === "/start" || r.path === "/login" || r.path === "/signup" || r.query.has("problem"))) location.hash = "/" }, [r.path, !!me])
  const k = r.segs[0] ?? ""
  useEffect(() => { document.title = k === "" ? "Prince's Store: stickers for whatever you are into" : `${TITLES[k] ?? "Page"} | Prince's Store` }, [k])
  if (k === "start" || k === "login" || k === "signup" || k === "reset") return <Suspense fallback={null}><Login key={k} mode={k} /></Suspense>
    const page = k === "" ? <Home /> : k === "board" ? <Board /> : k === "ideas" ? <Ideas /> : k === "welcome" ? <Welcome /> : k === "shop" ? <Shop /> : k === "sizes" ? <Sizes /> : k === "orders" ? <Orders /> : k === "custom" ? <Custom /> : k === "privacy" ? <Privacy /> : k === "faq" ? <Faq /> : k === "packs" ? <Packs /> : k === "cart" ? <Cart /> : k === "winners" ? <Winners /> : k === "interests" ? <Interests /> : k === "account" ? <Account /> : k === "order" ? <OrderPage id={r.segs[1] ?? ""} /> : k === "admin" ? <Admin /> : <Page title="Not found" lead="That page does not exist."><a className="font-semibold text-accent underline" href="#/">Back home</a></Page>
  return (<div className="app-pad min-h-dvh"><button className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[80] focus:bg-card focus:p-3" onClick={() => document.querySelector<HTMLElement>("main h1, main")?.focus()}>Skip to content</button><Nav /><Toasts />{k !== "admin" && <PageTip />}{k !== "admin" && <Tour ready={r.path === "/" && !!(me || guest) && getTaste().done} />}<Suspense fallback={<main className="wrap min-h-dvh py-10" aria-busy="true">Loading...</main>}>{page}</Suspense><Footer /></div>)
}
