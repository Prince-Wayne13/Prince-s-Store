import { useEffect } from "react"
import { useRoute } from "./router"
import { Nav, Footer } from "./Shell"
import Home from "../pages/Home"
import Packs from "../pages/Packs"
import Cart from "../pages/Cart"
import Winners from "../pages/Winners"
import Faq from "../pages/Faq"
import Shop from "../pages/Shop"
import Sizes from "../pages/Sizes"
import Orders from "../pages/Orders"
import Custom from "../pages/Custom"
import Board from "../pages/Board"
import Ideas from "../pages/Ideas"
import Welcome from "../pages/Welcome"
import Interests from "../pages/Interests"
import { CursorGrid } from "../components/CursorGrid"
import Account from "../pages/Account"
import OrderPage from "../pages/Order"
import Admin from "../pages/Admin"
import Login from "../pages/Login"
import Privacy from "../pages/Privacy"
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
export default function App() {
  const r = useRoute(); useEffect(() => { refreshUser().then(() => { if (new URLSearchParams(location.search).has("reset")) location.hash = "/reset" }).then(loadOrders).then(refreshPlay); loadPayMethods(); loadStickers(); loadReviews() }, [r.path]); useEffect(() => { window.scrollTo(0, 0); }, [r.path])
  useEffect(() => { if (r.segs[0] === "admin") return; track("visit"); if (r.segs[0] === "shop") track("view") }, [r.path])
  // People who finished onboarding before the admin boards existed are counted once, the first time this runs.
  useEffect(() => { syncTaste(getTaste()) }, [])
  useTick(); const me = currentUser(), guest = read("guest", false)
  // First visit asks how to come in. Then everyone who has not answered gets the questions; guests get one screen.
  useEffect(() => { if (r.path !== "/") return; if (!me && !guest) location.hash = "/start"; else if (!getTaste().done) location.hash = "/welcome" }, [r.path, !!me, guest])
  // Google and email links return here before the session has loaded, so move on once it has.
  useEffect(() => { if (me && (r.path === "/start" || r.query.has("problem"))) location.hash = "/" }, [r.path, !!me])
  const k = r.segs[0] ?? ""
  if (k === "start" || k === "login" || k === "signup" || k === "reset") return <Login key={k} mode={k} />
  const ask = !!me && getTaste().done && Date.now() - read("tasteCheck", 0) > 30 * 86400000
    const page = k === "" ? <Home /> : k === "board" ? <Board /> : k === "ideas" ? <Ideas /> : k === "welcome" ? <Welcome /> : k === "shop" ? <Shop /> : k === "sizes" ? <Sizes /> : k === "orders" ? <Orders /> : k === "custom" ? <Custom /> : k === "privacy" ? <Privacy /> : k === "faq" ? <Faq /> : k === "packs" ? <Packs /> : k === "cart" ? <Cart /> : k === "winners" ? <Winners /> : k === "interests" || k === "my-anime" ? <Interests /> : k === "account" ? <Account /> : k === "order" ? <OrderPage id={r.segs[1] ?? ""} /> : k === "admin" ? <Admin /> : <Page title="Not found" lead="That page does not exist."><a className="font-semibold text-accent underline" href="#/">Back home</a></Page>
  return (<div className="app-pad min-h-dvh"><CursorGrid /><Nav /><Toasts />{k !== "admin" && <PageTip />}{k !== "admin" && <Tour ready={r.path === "/" && !!(me || guest) && getTaste().done} />}{ask && <div role="dialog" aria-label="Your interests" className="fixed inset-x-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-[420px] border border-border bg-card p-4 shadow-xl"><p className="font-semibold">Still into {getTaste().topics.join(", ") || "the same things"}?</p><div className="mt-3 flex gap-4"><button className="underline" onClick={() => write("tasteCheck", Date.now())}>Yes</button><a className="underline" href="#/interests" onClick={() => write("tasteCheck", Date.now())}>Change</a></div></div>}{page}<Footer /></div>)
}
