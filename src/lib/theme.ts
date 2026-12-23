import { read, write } from "./store"
export const theme = () => document.documentElement.dataset.theme ?? "light"
export const toggleTheme = () => { const t = theme() === "dark" ? "light" : "dark"; document.documentElement.dataset.theme = t; document.querySelector('meta[name="theme-color"]')?.setAttribute("content", t === "dark" ? "#131B24" : "#FAF8F4"); write("theme", t) }
export const isDark = () => theme() === "dark"
