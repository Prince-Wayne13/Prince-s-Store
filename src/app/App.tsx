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
import { getTaste } from "../lib/taste"
import { Page } from "./ui"
export default function App() {
  const r = useRoute(); useEffect(() => { window.scrollTo(0, 0); if (r.path === "/" && !getTaste().done) location.hash = "/welcome" }, [r.path])
  const k = r.segs[0] ?? ""
    const page = k === "" ? <Home /> : k === "board" ? <Board /> : k === "ideas" ? <Ideas /> : k === "welcome" ? <Welcome /> : k === "shop" ? <Shop /> : k === "sizes" ? <Sizes /> : k === "orders" ? <Orders /> : k === "custom" ? <Custom /> : k === "faq" ? <Faq /> : k === "packs" ? <Packs /> : k === "cart" ? <Cart /> : k === "winners" ? <Winners /> : k === "interests" || k === "my-anime" ? <Interests /> : k === "account" ? <Account /> : k === "order" ? <OrderPage id={r.segs[1] ?? ""} /> : k === "admin" ? <Admin /> : k === "login" || k === "signup" ? <Login key={k} create={k === "signup"} /> : <Page title="Not found" lead="That page does not exist."><a className="font-semibold text-accent underline" href="#/">Back home</a></Page>
  return (<div className="min-h-dvh pb-14 md:pb-0"><CursorGrid /><Nav />{page}<Footer /></div>)
}
