import { Oops } from "./errors"
// Shrink a picked image to a small JPEG data URL so it fits in phone storage (demo only; the server stores real files).
export const shrink = (file: File, max = 640): Promise<string> => new Promise((res, rej) => {
  const u = URL.createObjectURL(file), im = new Image()
  im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext("2d")!.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res(c.toDataURL("image/jpeg", 0.8)) }
  im.onerror = () => { URL.revokeObjectURL(u); rej(new Oops("That file is not a picture.")) }; im.src = u
})
// Small copy of a shop picture, for lists. Made by scripts/thumbs.py. Other pictures stay as they are.
export const thumb = (src: string) => (src.startsWith("/stickers/") && src.endsWith(".webp") ? src.replace("/stickers/", "/thumbs/") : src)
