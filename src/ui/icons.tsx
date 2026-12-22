import type { SVGProps } from "react"
const P: Record<string, string> = {
  bank: "M3 9l9-5 9 5zM5 11v7M10 11v7M14 11v7M19 11v7M3 20h18",
  flame: "M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-4 3-5 0 2 1 3 2 3 1-3-1-6 1-9z", sun: "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19", moon: "M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z",
  cart: "M3 4h3l2 11h10l2-8H7M9 20v.5M17 20v.5", gift: "M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7C9 7 7 3 9.5 3S12 7 12 7s0-4 2.5-4S15 7 12 7", heart: "M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z", trophy: "M8 4h8v6a4 4 0 0 1-8 0zM8 6H4c0 3 2 4 4 4M16 6h4c0 3-2 4-4 4M12 14v5M8 20h8",
  arrowRight: "M5 12h14M13 6l6 6-6 6", arrowLeft: "M19 12H5M11 6l-6 6 6 6", arrowUpRight: "M7 17L17 7M8 7h9v9",
  check: "M5 12.5l4.5 4.5L19 7.5", x: "M6 6l12 12M18 6L6 18", plus: "M12 5v14M5 12h14", minus: "M5 12h14",
  share: "M12 15V4M8 8l4-4 4 4M5 12v8h14v-8", eyeOff: "M3 3l18 18M10 6h2c6 0 9 6 9 6a15 15 0 0 1-3 3.500M6 7.500A15 15 0 0 0 3 12s3 6 9 6c1.500 0 2.800-.4 4-1",
  mic: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4", stop: "M7 7h10v10H7z",
  play: "M8 5l11 7-11 7z", pause: "M8 5v14M16 5v14", trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13", upload: "M12 16V4M7 9l5-5 5 5M4 20h16",
  file: "M7 3h7l5 5v13H7zM14 3v5h5", phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z",
  chat: "M4 5h16v11H9l-5 4z", mail: "M3 6h18v12H3zM3 7l9 7 9-7", map: "M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2", lock: "M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3", warn: "M12 3l10 18H2zM12 10v5M12 18v.5",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5v.5", image: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M9 9.5v.01", download: "M12 4v12M7 11l5 5 5-5M4 20h16",
  refresh: "M20 11a8 8 0 0 0-14-4M4 4v4h4M4 13a8 8 0 0 0 14 4M20 20v-4h-4", user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0", search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4",
  box: "M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10", receipt: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6", help: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17v.5",
  home: "M4 11l8-7 8 7v9H4zM10 20v-6h4v6", menu: "M4 7h16M4 12h16M4 17h16", sliders: "M4 8h10M18 8h2M4 16h2M10 16h10M14 6v4M6 14v4", truck: "M3 6h11v10H3zM14 9h4l3 3v4h-7zM7 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM17 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z",
  collapse: "M11 7l-5 5 5 5M18 7l-5 5 5 5", expand: "M13 7l5 5-5 5M6 7l5 5-5 5", chevDown: "M6 9l6 6 6-6", chevLeft: "M15 6l-6 6 6 6", chevRight: "M9 6l6 6-6 6", doc: "M6 3h9l4 4v14H6zM9 12h7M9 16h7",
}
export type IconName = keyof typeof P
export function Icon({ name, size = 16, ...r }: { name: IconName; size?: number } & SVGProps<SVGSVGElement>) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="square" strokeLinejoin="miter" {...r}><path d={P[name]} /></svg>
}
export const WhatsAppIcon = ({ size = 16 }: { size?: number }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.6}><path d="M4 20l1.2-4.2A8 8 0 1 1 8.4 19z" /><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.5-2-1-.8.8c-.9-.4-1.8-1.3-2.2-2.2l.8-.8-1-2z" /></svg>
)
