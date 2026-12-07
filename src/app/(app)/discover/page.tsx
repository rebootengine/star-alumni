"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { PageHeader, PartnerCard } from "@/components/shell";
import { Avatar, Box, Button, Chip, inputCls } from "@/components/ui";
import { timeAgo, uid, useDb, userById, visiblePosts } from "@/lib/db";
import { OFFERS } from "@/lib/seed";

const COUNTRIES = ["All", "UK", "Canada", "USA", "Malaysia", "Singapore"];

export default function DiscoverPage() {
  const { db, me, update } = useDb();
  const u = me!;
  const [country, setCountry] = useState("All");
  const [replied, setReplied] = useState<string[]>([]);
  const [msg, setMsg] = useState("");
  const guides = visiblePosts(db, u)
    .filter((p) => p.category === "Admissions guide" || (p.category === "Advice" && p.tags.some((t) => COUNTRIES.includes(t))))
    .filter((p) => country === "All" || p.tags.includes(country));
  const offersOk = u.guardian?.approved && u.guardian.offers;

  return (
    <>
      <PageHeader group="junior" title="Discover" sub="Admissions advice from winners who went before you, scholarship offers your guardian approved, and your batch." />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <section>
          <h2 className="headline mb-3 text-2xl">Admissions hub</h2>
          <div className="mb-4 flex flex-wrap gap-2">{COUNTRIES.map((c) => <Chip key={c} active={c === country} onClick={() => setCountry(c)}>{c}</Chip>)}</div>
          <div className="space-y-3">
            {guides.map((p) => {
              const a = userById(db, p.authorId);
              return (
                <Link key={p.id} href={`/wall?post=${p.id}`} className="flex items-center gap-4 rounded-2xl bg-white p-4 ring-1 ring-black/5 hover:shadow-md">
                  {p.image ? <Image src={p.image} alt="" width={72} height={56} className="h-14 w-[72px] shrink-0 rounded-xl object-cover" /> : <div className="flex h-14 w-[72px] shrink-0 items-center justify-center rounded-xl bg-junior/10 text-xs font-bold text-junior">{p.tags[0]?.slice(0, 3).toUpperCase()}</div>}
                  <div className="min-w-0">
                    <div className="font-semibold">{p.title}</div>
                    <div className="text-xs text-muted">Guide by {a?.name} · {a?.headline}</div>
                  </div>
                </Link>
              );
            })}
            {guides.length === 0 && <p className="text-sm text-muted">No guides for {country} yet.</p>}
          </div>

          <h2 className="headline mb-3 mt-10 text-2xl">Batch 2026 · O Level</h2>
          <div className="rounded-3xl bg-white p-5 ring-1 ring-black/5">
            <ul className="space-y-3">
              {db.batch.map((m) => {
                const a = userById(db, m.authorId);
                const mine = m.authorId === u.id;
                return (
                  <li key={m.id} className={`flex gap-2 ${mine ? "flex-row-reverse" : ""}`}>
                    <Avatar name={a?.name ?? "?"} group={a?.group} size={28} />
                    <div className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${mine ? "bg-junior text-white" : "bg-[#f3f1ec]"}`}>
                      {!mine && <div className="text-[11px] font-semibold">{a?.name}</div>}
                      {m.text}
                      <div className={`text-[10px] ${mine ? "text-white/60" : "text-muted"}`}>{timeAgo(m.at)}</div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <form onSubmit={(e) => { e.preventDefault(); if (!msg.trim()) return; update((d) => ({ ...d, batch: [...d.batch, { id: uid(), authorId: u.id, text: msg.trim(), at: new Date().toISOString() }] })); setMsg(""); }} className="mt-4 flex gap-2">
              <input value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Message your batch" className={inputCls} />
              <Button type="submit" variant="dark">Send</Button>
            </form>
            <p className="mt-2 text-[11px] text-muted">Created automatically for your year and level · moderated · members only</p>
          </div>
        </section>

        <aside className="space-y-4">
          <Box title="Scholarship offers">
            {offersOk ? (
              <ul className="space-y-3">
                {OFFERS.map((o) => (
                  <li key={o.id} className="rounded-2xl border-l-4 border-junior bg-[#faf8f4] p-3">
                    <div className="text-sm font-semibold">{o.uni}</div>
                    <div className="text-xs text-muted">{o.detail} · approved by guardian</div>
                    <Button size="sm" className="mt-2" variant={replied.includes(o.id) ? "done" : "outline"} onClick={() => setReplied((r) => [...r, o.id])}>{replied.includes(o.id) ? "✓ Interested" : "Reply in app"}</Button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">🔒 Hidden until your guardian approves offers. Universities never see your phone or email. <Link href="/award" className="font-semibold text-junior">Ask from My Award →</Link></p>
            )}
          </Box>
          <PartnerCard placementId="uni-partner" />
        </aside>
      </div>
    </>
  );
}
