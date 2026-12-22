export type Size = { label: string; w: number; h: number; price: number; custom?: number; board: number; x: number; y: number; bw: number; bh: number }
// x, y, bw, bh: where the size sits on its A4 board (cm; turned sideways where needed)
const s = (label: string, w: number, h: number, price: number, custom: number | undefined, board: number, x: number, y: number, turn = false): Size => ({ label, w, h, price, custom, board, x, y, bw: turn ? h : w, bh: turn ? w : h })
export const SIZES: Size[] = [
  s("3 x 5", 3, 5, 800, undefined, 1, 1, 1), s("4 x 4", 4, 4, 800, undefined, 1, 6, 1), s("4 x 6", 4, 6, 950, 1425, 1, 12, 1), s("4.8 x 6", 4.8, 6, 1000, 1500, 1, 1, 9), s("6 x 8", 6, 8, 1500, 2250, 1, 8, 9),
  s("A7", 7.4, 10.5, 2000, 3000, 2, 1, 1), s("10 x 12", 10, 12, 2600, 3900, 2, 10, 1), s("A6", 10.5, 14.8, 3000, 4500, 2, 5, 14),
  s("12 x 16", 12, 16, 3450, 5175, 3, 2, 1, true), s("A5", 15, 21, 4650, 6975, 3, 0, 14, true),
  s("A4", 20, 28, 6550, 9825, 4, 0.5, 0.85),
]
// Each size in everyday words, so no drawing is needed
export const LIKE: Record<string, string> = {
  "3 x 5": "Smaller than a bank card.", "4 x 4": "A small square, narrower than a bank card.", "4 x 6": "A little smaller than a bank card.",
  "4.8 x 6": "A little smaller than a bank card.", "6 x 8": "About the size of a bank card.", "A7": "A little smaller than a passport.",
  "10 x 12": "About the size of a passport.", "A6": "About the size of a postcard.", "12 x 16": "A bit bigger than a postcard.",
  "A5": "Half a sheet of printing paper.", "A4": "Almost a full sheet of printing paper.",
}
export const sizeOf = (label: string) => SIZES.find((x) => x.label === label)
export const mk = (n: number) => "MK " + n.toLocaleString("en-US")
// Label the stickers you have printed: sticker id -> size, for example { s03: "4 x 6" }
export const IN_HAND: Record<string, string> = {}
