"use client";

import { OfferCard } from "@/components/offers";
import { useEffect, useState } from "react";
import { Credit, PageHeader } from "@/components/shell";
import { Avatar, Box, Button, Notice, Stat, cx } from "@/components/ui";
import { COLUMN_FEE, bdt } from "@/lib/config";
import { fmtDate, uid, useDb, userById } from "@/lib/db";
import { PODCAST } from "@/lib/seed";
import type { Column, ColumnStatus } from "@/lib/types";

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const wordsIn = (t: string) => (t.trim() ? t.trim().split(/\s+/).length : 0);

const STEPS: { key: ColumnStatus; label: string }[] = [
  { key: "draft", label: "Draft" },
  { key: "with_editor", label: "With editor" },
  { key: "edited", label: "Edited" },
  { key: "scheduled", label: "Scheduled" },
  { key: "printed", label: "Printed" },
];

export default function VoicesPage() {
  const { db, me, update, updateMe } = useDb();
  const u = me!;
  const [playing, setPlaying] = useState(false);
  const [pos, setPos] = useState(0);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [saved, setSaved] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setPos((p) => Math.min(PODCAST.seconds, p + 15)), 250);
    return () => clearInterval(t);
  }, [playing]);

  const mine = db.columns.filter((c) => c.authorId === u.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const printed = mine.filter((c) => c.status === "printed");
  const inPaper = db.columns.filter((c) => c.status === "printed" && c.authorId !== u.id).sort((a, b) => (b.printDate ?? "").localeCompare(a.printDate ?? ""));
  const inv = u.invitations?.column;
  const words = wordsIn(body);

  const setStatus = (id: string, status: ColumnStatus) => update((d) => ({ ...d, columns: d.columns.map((c) => (c.id === id ? { ...c, status } : c)) }));
  const save = (status: "draft" | "with_editor") => {
    if (!title.trim() || !body.trim()) return;
    const col: Column = { id: uid(), authorId: u.id, title: title.trim(), body: body.trim(), status, readers: 0, createdAt: new Date().toISOString() };
    update((d) => ({ ...d, columns: [col, ...d.columns] }));
    setTitle(""); setBody("");
    setSaved(status === "draft" ? "Saved as a draft." : "Sent to the Opinion desk. An editor usually replies within a week.");
  };

  return (
    <>
      <PageHeader group={u.group} kicker="Your column in The Daily Star" title="Stars Voices" sub="Your desk for newspaper columns. Write here, an editor works on it with you, and it’s printed on the Op-Ed page. You’re paid for every printed column." partner={<Credit placementId="voices-series" prefix="Series sponsor" />} />

      {inv === "open" && (
        <div className="mb-6 flex flex-wrap items-center gap-4 rounded-3xl bg-ink p-5 text-white">
          <div className="text-3xl">✉️</div>
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-bold uppercase tracking-[0.15em] text-gold">From the Opinion desk</div>
            <div className="headline text-xl">We’d like you to write a column</div>
            <p className="text-sm text-white/70">600–900 words on a topic you know. An editor works with you; {bdt(COLUMN_FEE)} per printed column.</p>
          </div>
          <Button onClick={() => updateMe({ invitations: { ...u.invitations, column: "accepted" } })}>Accept</Button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <section className="space-y-6">
          <div className="grid grid-cols-3 gap-3">
            <Stat value={printed.length} label="Columns printed" />
            <Stat value={bdt(printed.length * COLUMN_FEE)} label="Fees earned" />
            <Stat value={printed.reduce((n, c) => n + c.readers, 0).toLocaleString("en-IN")} label="Readers online" />
          </div>

          <div>
            <h2 className="headline mb-3 text-2xl">My columns</h2>
            {mine.length === 0 && <p className="rounded-2xl bg-white p-5 text-sm text-muted ring-1 ring-black/5">No columns yet. Start one below.</p>}
            <ul className="space-y-3">
              {mine.map((c) => <ColumnCard key={c.id} c={c} onSend={() => setStatus(c.id, "with_editor")} onDelete={() => update((d) => ({ ...d, columns: d.columns.filter((x) => x.id !== c.id) }))} />)}
            </ul>
          </div>

          <div className="rounded-3xl bg-white p-5 ring-1 ring-black/5">
            <div className="text-[11px] font-bold uppercase tracking-[0.15em] text-muted">Write a column</div>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Column headline" className="headline mt-2 w-full border-0 bg-transparent text-2xl outline-none placeholder:text-ink/25" />
            <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={8} placeholder="Make one argument, with evidence from your own work. Leave a blank line between paragraphs." className="mt-2 w-full resize-y rounded-2xl bg-[#faf8f4] p-4 font-serif text-[17px] leading-relaxed outline-none ring-1 ring-black/5 focus:ring-ink/30" />
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button variant="dark" onClick={() => save("with_editor")} disabled={!title.trim() || !body.trim()}>Send to editor</Button>
              <Button variant="ghost" onClick={() => save("draft")} disabled={!title.trim() || !body.trim()}>Save draft</Button>
              <span className={cx("ml-auto text-xs", words >= 600 && words <= 900 ? "font-semibold text-emerald-700" : "text-muted")}>{words} / 600–900 words</span>
            </div>
            {saved && <Notice tone="ok" className="mt-3">{saved}</Notice>}
          </div>
        </section>

        <aside className="space-y-4">
          <div className="rounded-3xl bg-mid p-5 text-white">
            <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/70">🎙 Podcast · Ep. {PODCAST.ep}</div>
            <div className="headline mt-2 text-xl leading-snug">{PODCAST.title}</div>
            <div className="text-xs text-white/70">with {PODCAST.guest}</div>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/25"><div className="h-full bg-white" style={{ width: `${(pos / PODCAST.seconds) * 100}%` }} /></div>
            <div className="mt-1 flex justify-between font-mono text-[10px] text-white/70"><span>{mmss(pos)}</span><span>{mmss(PODCAST.seconds)}</span></div>
            <button onClick={() => setPlaying((x) => !x)} className="mt-3 flex h-11 w-11 items-center justify-center rounded-full bg-white text-mid" aria-label={playing ? "Pause" : "Play"}>{playing ? "❚❚" : "▶"}</button>
          </div>

          <Box title="Recently in the paper">
            {inPaper.length === 0 && <p className="text-sm text-muted">Nothing printed yet.</p>}
            <ul className="divide-y divide-black/5">
              {inPaper.map((c) => {
                const a = userById(db, c.authorId);
                const open = openId === c.id;
                return (
                  <li key={c.id} className="py-3">
                    <button onClick={() => setOpenId(open ? null : c.id)} className="block w-full text-left">
                      <div className="headline text-lg leading-snug hover:text-brand">“{c.title}”</div>
                      <div className="mt-1 flex items-center gap-2 text-xs text-muted">
                        <Avatar name={a?.name ?? "?"} group={a?.group} size={20} />
                        {a?.name} · {c.page}{c.printDate && `, ${fmtDate(c.printDate)}`}
                      </div>
                    </button>
                    {open && <div className="prose-body mt-3 space-y-2 font-serif text-[15px] leading-relaxed text-ink/85">{c.body.split(/\n+/).map((p, i) => <p key={i}>{p}</p>)}</div>}
                  </li>
                );
              })}
            </ul>
          </Box>
          <OfferCard offerId="ds-digital" compact />
        </aside>
      </div>
    </>
  );
}

function ColumnCard({ c, onSend, onDelete }: { c: Column; onSend: () => void; onDelete: () => void }) {
  const idx = STEPS.findIndex((s) => s.key === c.status);
  const declined = c.status === "declined";
  return (
    <li className="rounded-2xl bg-white p-5 ring-1 ring-black/5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="headline text-xl leading-snug">{c.title}</div>
          <div className="mt-0.5 text-xs text-muted">{wordsIn(c.body)} words{c.status === "printed" && ` · ${c.readers.toLocaleString("en-IN")} readers online · ${bdt(COLUMN_FEE)} paid`}</div>
        </div>
        {c.status === "draft" && (
          <div className="flex gap-2">
            <Button size="sm" variant="dark" onClick={onSend}>Send to editor</Button>
            <Button size="sm" variant="ghost" onClick={onDelete}>Delete</Button>
          </div>
        )}
      </div>

      {declined ? (
        <p className="mt-3 text-sm text-muted">The desk passed on this one. You can still post it on The Wall.</p>
      ) : (
        <ol className="mt-4 grid grid-cols-5 gap-1">
          {STEPS.map((s, i) => (
            <li key={s.key}>
              <div className={cx("h-1.5 rounded-full", i <= idx ? "bg-mid" : "bg-[#eee]")} />
              <div className={cx("mt-1.5 text-[10px] font-semibold uppercase tracking-wide", i === idx ? "text-mid" : i < idx ? "text-ink/60" : "text-muted/60")}>{s.label}</div>
            </li>
          ))}
        </ol>
      )}

      {(c.status === "scheduled" || c.status === "printed") && c.printDate && (
        <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#faf8f4] px-3 py-1 text-xs">
          🗞 {c.status === "printed" ? "Printed" : "Prints"} {fmtDate(c.printDate)} · {c.page}
        </div>
      )}
      {c.editorNote && <p className="mt-3 border-l-2 border-mid pl-3 text-sm italic text-ink/75">Editor: “{c.editorNote}”</p>}
    </li>
  );
}
