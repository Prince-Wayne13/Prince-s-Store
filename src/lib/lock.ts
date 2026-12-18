import { useEffect } from "react"

// Locks page scrolling while a pop-up or menu is open, and puts the page back exactly where it was.
// iOS ignores overflow:hidden on the page, so the body is pinned in place instead.
// Counted, so two pop-ups open at once do not unlock each other.
let locks = 0, saved = 0
const lock = () => {
  if (locks++ > 0) return
  saved = window.scrollY
  const b = document.body.style
  b.position = "fixed"; b.top = `-${saved}px`; b.left = "0"; b.right = "0"; b.width = "100%"
}
const unlock = () => {
  if (--locks > 0) return
  locks = 0
  const b = document.body.style
  b.position = ""; b.top = ""; b.left = ""; b.right = ""; b.width = ""
  window.scrollTo(0, saved)
}
export function useScrollLock(on: boolean) {
  useEffect(() => { if (!on) return; lock(); return unlock }, [on])
}
