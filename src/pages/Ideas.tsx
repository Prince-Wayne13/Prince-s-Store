import { useState } from "react"
import { Btn, Page } from "../app/ui"
import { addIdea, commentIdea, getIdeas, isVerified, likeIdea, useTick } from "../lib/server"
const field = "h-11 w-full border border-border bg-card px-3"
export default function Ideas() {
  useTick(); const [text, setText] = useState("")
  return (<Page title="Suggestions" lead="Tell us which stickers, topics or features you want. Like other people's ideas; we mark them Planned or Added."><div className="max-w-[640px]">
    {!isVerified() && <p className="mb-3 text-muted-foreground">Verified numbers post straight away. Others wait for approval. <a href="#/account" className="underline">Verify your number</a></p>}
    <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (text.trim()) { addIdea(text.trim()); setText("") } }}><input aria-label="Your suggestion" placeholder="Your suggestion" value={text} onChange={(e) => setText(e.target.value)} className={field} /><Btn type="submit">Post</Btn></form>
    <ul className="mt-6 space-y-4">{getIdeas().filter((i) => i.state !== "hidden").map((i) => <li key={i.id} className="border border-border p-4"><p className="t-card">{i.text}</p>{i.state === "pending" ? <span className="text-[12px] text-muted-foreground">Waiting for approval</span> : i.mark ? <span className="bg-[var(--flame)] px-2 py-0.5 text-[12px] font-semibold text-[var(--deep)]">{i.mark}</span> : null}
      <button aria-pressed={i.liked} onClick={() => likeIdea(i.id)} className="ml-4 h-11 font-semibold">{i.liked ? "♥ Liked" : "♡ Like"}</button>
      {i.comments.map((c, n) => <p key={n} className="border-l-2 border-border pl-3">{c}</p>)}
      <form className="mt-2" onSubmit={(e) => { e.preventDefault(); const el = e.currentTarget.elements.namedItem("c") as HTMLInputElement; if (el.value.trim()) { commentIdea(i.id, el.value.trim()); el.value = "" } }}><input name="c" aria-label="Your thoughts" placeholder="Add your thoughts" className={field} /></form></li>)}</ul></div></Page>)
}
