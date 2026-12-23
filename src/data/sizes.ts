export type Size = { label: string; w: number; h: number; price: number; custom?: number; board: number; x: number; y: number; bw: number; bh: number }
// x, y, bw, bh: where the size sits on its A4 board (cm; turned sideways where needed)
const s = (label: string, w: number, h: number, price: number, custom: number | undefined, board: number, x: number, y: number, turn = false): Size => ({ label, w, h, price, custom, board, x, y, bw: turn ? h : w, bh: turn ? w : h })
export const SIZES: Size[] = [
  s("3.5 x 5.5", 3.5, 5.5, 800, undefined, 1, 1, 1), s("4 x 4", 4, 4, 800, undefined, 1, 6, 1), s("4 x 6", 4, 6, 1000, 1500, 1, 12, 1), s("5 x 7", 5, 7, 1500, 2500, 1, 1, 9),
  s("Phone back", 7, 15, 2500, 3500, 2, 1, 1), s("A5", 15, 21, 4500, 7000, 3, 0, 4, true),
  s("A4", 20, 28, 6500, 10000, 4, 0.5, 0.85),
]
// Each size in everyday words, so no drawing is needed
export const LIKE: Record<string, string> = {
  "3.5 x 5.5": "Smaller than a bank card.", "4 x 4": "A small square, narrower than a bank card.", "4 x 6": "A little smaller than a bank card.",
  "5 x 7": "A little smaller than a bank card.", "Phone back": "About the size of the back of a phone.",
  "A5": "Half a sheet of printing paper.", "A4": "Almost a full sheet of printing paper.",
}
export const sizeOf = (label: string) => SIZES.find((x) => x.label === label)
export const mk = (n: number) => "MK " + n.toLocaleString("en-US")
// Label the stickers you have printed: sticker id -> size, for example { s03: "4 x 6" }
export const IN_HAND: Record<string, string> = {}
