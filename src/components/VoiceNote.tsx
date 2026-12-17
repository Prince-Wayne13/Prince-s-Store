import { useEffect, useRef, useState } from "react"
import { Btn } from "../app/ui"
import { clock } from "../lib/cx"
import { Icon } from "../ui/icons"
export const MAX_MS = 120000
// Record up to 2 minutes, play it back, delete it. The audio stays on this device; the buyer attaches it in the WhatsApp chat.
export function VoiceNote({ onChange }: { onChange?: (has: boolean) => void }) {
  const [state, setState] = useState<"idle" | "rec" | "done">("idle"), [ms, setMs] = useState(0), [url, setUrl] = useState(""), [err, setErr] = useState("")
  const rec = useRef<MediaRecorder | null>(null), chunks = useRef<Blob[]>([]), t0 = useRef(0), tick = useRef(0)
  useEffect(() => () => { clearInterval(tick.current); rec.current?.state === "recording" && rec.current.stop() }, [])
  const stop = () => { clearInterval(tick.current); if (rec.current?.state === "recording") rec.current.stop() }
  const start = async () => {
    setErr("")
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true }), r = new MediaRecorder(stream); chunks.current = []
      r.ondataavailable = (e) => chunks.current.push(e.data)
      r.onstop = () => { stream.getTracks().forEach((x) => x.stop()); const u = URL.createObjectURL(new Blob(chunks.current, { type: r.mimeType || "audio/webm" })); setUrl(u); setState("done"); onChange?.(true) }
      rec.current = r; r.start(); t0.current = Date.now(); setMs(0); setState("rec")
      tick.current = window.setInterval(() => { const m = Date.now() - t0.current; setMs(Math.min(m, MAX_MS)); if (m >= MAX_MS) stop() }, 250)
    } catch { setErr("The microphone is blocked. Allow it in your browser, or describe your sticker in writing.") }
  }
  const del = () => { if (url) URL.revokeObjectURL(url); setUrl(""); setMs(0); setState("idle"); onChange?.(false) }
  return (<div className="border border-border p-3"><div className="flex flex-wrap items-center gap-3">
    {state === "idle" && <Btn variant="secondary" onClick={start}><Icon name="mic" />Record a voice note</Btn>}
    {state === "rec" && <><Btn onClick={stop}><Icon name="stop" />Stop</Btn><span className="mono" aria-live="off">{clock(ms)} / {clock(MAX_MS)}</span></>}
    {state === "done" && <><audio controls src={url} className="max-w-full" /><Btn variant="secondary" onClick={del}><Icon name="trash" />Delete</Btn></>}
  </div><p className="mt-2 text-[12px] text-muted-foreground">Up to 2 minutes. Attach it in the WhatsApp chat after it opens.</p>{err && <p role="alert" className="mt-2 text-destructive">{err}</p>}</div>)
}
