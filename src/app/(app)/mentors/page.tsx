"use client";

import Link from "next/link";
import { useState } from "react";
import { Credit, PageHeader } from "@/components/shell";
import { Avatar, Button, Chip, GroupBadge, Verified, cx, inputCls } from "@/components/ui";
import { uid, useDb, userById } from "@/lib/db";

const TOPICS = ["Medicine", "UK", "USA", "Canada", "Scholarships", "Software", "Engineering", "Jobs", "Research", "Economics"];
const MAX_OPEN = 3;

export default function MentorsPage() {
  const { db, me, update } = useDb();
  const u = me!;
  const [topics, setTopics] = useState<string[]>(["Medicine", "UK", "Scholarships"]);
  const [composing, setComposing] = useState<string | null>(null);
  const [msg, setMsg] = useState("");

  const mentors = db.users
    .filter((x) => x.role === "alumni" && x.mentor?.available && x.id !== u.id)
    .map((x) => ({ x, score: x.mentor!.topics.filter((t) => topics.includes(t)).length }))
    .sort((a, b) => b.score - a.score);
  const mine = db.mentorRequests.filter((r) => r.fromId === u.id);
  const open = mine.filter((r) => r.status === "pending").length;

  const send = (toId: string) => {
    if (!msg.trim()) return;
    update((d) => ({ ...d, mentorRequests: [{ id: uid(), fromId: u.id, toId, message: msg.trim(), status: "pending", createdAt: new Date().toISOString() }, ...d.mentorRequests] }));
    setComposing(null); setMsg("");
  };

  return (
    <>
      <PageHeader group="young" title="Mentors" sub="Senior and mid-career winners give a few hours a month. Ask one short question; limits keep mentors from being overwhelmed." partner={<Credit placementId="mentors-powered" prefix="Mentorship powered by" />} />

      <div className="mb-6 rounded-3xl bg-white p-5 ring-1 ring-black/5">
        <div className="text-[11px] font-bold uppercase tracking-[0.15em] text-muted">Match me on</div>
        <div className="mt-2 flex flex-wrap gap-2">
          {TOPICS.map((t) => <Chip key={t} active={topics.includes(t)} onClick={() => setTopics((x) => (x.includes(t) ? x.filter((y) => y !== t) : [...x, t]))}>{t}</Chip>)}
        </div>
        <p className="mt-3 text-xs text-muted">{MAX_OPEN - open} of {MAX_OPEN} open requests left</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {mentors.map(({ x, score }) => {
          const req = mine.find((r) => r.toId === x.id);
          const full = (x.mentor?.slots ?? 0) === 0;
          return (
            <div key={x.id} className={cx("rounded-3xl bg-white p-5 ring-1 ring-black/5", score === 0 && topics.length > 0 && "opacity-60")}>
              <div className="flex items-start gap-3">
                <Avatar name={x.name} group={x.group} size={48} />
                <div className="min-w-0 flex-1">
                  <Link href={`/profile/${x.id}`} className="flex items-center gap-1 font-semibold hover:text-brand">{x.name} <Verified /></Link>
                  <div className="text-xs text-muted">{x.headline}</div>
                  <GroupBadge group={x.group} className="mt-1" />
                </div>
                {score > 0 && <span className="rounded-full bg-young/10 px-2 py-0.5 text-[10px] font-bold text-young">{score} match{score > 1 ? "es" : ""}</span>}
              </div>
              <div className="mt-3 flex flex-wrap gap-1">{x.mentor!.topics.map((t) => <span key={t} className={cx("rounded-full px-2 py-0.5 text-[11px]", topics.includes(t) ? "bg-young text-white" : "bg-[#f3f1ec]")}>{t}</span>)}</div>
              <div className="mt-4">
                {req ? (
                  <div className={cx("rounded-2xl px-3 py-2 text-sm", req.status === "accepted" ? "bg-emerald-50 text-emerald-800" : "bg-[#f3f1ec]")}>
                    {req.status === "pending" ? "Request sent — usually answered within 3 days" : req.status === "accepted" ? "✓ Accepted — check your email for a time" : "Not available this time"}
                    <div className="mt-1 text-xs italic text-muted">“{req.message}”</div>
                  </div>
                ) : composing === x.id ? (
                  <div className="space-y-2">
                    <textarea autoFocus rows={3} maxLength={280} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="One clear question, under 280 characters" className={inputCls} />
                    <div className="flex items-center gap-2">
                      <Button size="sm" onClick={() => send(x.id)} disabled={!msg.trim()}>Send</Button>
                      <Button size="sm" variant="ghost" onClick={() => setComposing(null)}>Cancel</Button>
                      <span className="ml-auto text-[11px] text-muted">{msg.length}/280</span>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted">{full ? "No slots this month" : `${x.mentor!.slots} slot${x.mentor!.slots > 1 ? "s" : ""} left this month`}</span>
                    <Button size="sm" variant="dark" disabled={full || open >= MAX_OPEN} onClick={() => { setComposing(x.id); setMsg(""); }}>{full ? "Full" : "Ask"}</Button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {mine.length > 0 && <p className="mt-6 text-xs text-muted">You have asked {mine.map((r) => userById(db, r.toId)?.name).join(", ")}.</p>}
    </>
  );
}
