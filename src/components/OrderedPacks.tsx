import { useState } from "react"
import { Btn } from "../app/ui"
import { packImage, packsOf, type OrderedPack } from "../lib/pack"
import { toast } from "./Toast"

function SharePack({ pack }: { pack: OrderedPack }) {
  const [file, setFile] = useState<File | null>(null), [busy, setBusy] = useState(false)
  const save = (f: File) => {
    const url = URL.createObjectURL(f), a = document.createElement("a")
    a.href = url; a.download = f.name; a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  const send = async () => {
    setBusy(true)
    try {
      const f = file ?? await packImage(pack)
      setFile(f)
      const data = { files: [f], title: `${pack.tier} pack`, text: `My ${pack.tier} pack of ${pack.size} from Prince's Store` }
      if (navigator.canShare?.(data)) await navigator.share(data)
      else save(f)
    } catch (x) {
      const name = (x as Error).name
      // Some phones only share straight after a tap. The picture is ready now, so the next tap sends it.
      if (name === "NotAllowedError") toast("Tap Share again", "info")
      else if (name !== "AbortError") toast("Could not share", "info")
    }
    setBusy(false)
  }
  return <Btn variant="secondary" className="mt-3" disabled={busy} onClick={send}>{busy ? "Preparing..." : "Share pack"}</Btn>
}

export function OrderedPacks({ lines, preview }: { lines: string[]; preview?: string }) {
  return (<>{packsOf(lines, preview).map((p, i) => <div key={i} className="mt-3 border border-border p-3">
    <p className="t-card">{p.tier} pack of {p.size}</p>
    <ul className="mt-2 flex flex-wrap gap-2">{p.items.map((s, n) => <li key={n}>{s.src
      ? <img src={s.src} alt={s.name} title={s.name} loading="lazy" className="size-16 border border-border bg-card object-contain" />
      : <span className="grid size-16 place-items-center overflow-hidden border border-border bg-muted p-1 text-center text-[10px] font-semibold">{s.name}</span>}</li>)}</ul>
    <SharePack pack={p} /></div>)}</>)
}
