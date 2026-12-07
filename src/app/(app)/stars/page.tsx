"use client";

import Link from "next/link";
import { useState } from "react";
import { Credit, PageHeader } from "@/components/shell";
import { Avatar, Box, Button, Chip, Field, Notice, cx, inputCls } from "@/components/ui";
import { isAdult } from "@/lib/config";
import { uid, useDb } from "@/lib/db";
import { STARS_LIST } from "@/lib/seed";

const CATS = ["All", "Medicine", "Tech", "Policy", "Arts"];

export default function StarsPage() {
  const { db, me, update } = useDb();
  const u = me!;
  const [cat, setCat] = useState("All");
  const [form, setForm] = useState({ nominee: "", category: "Medicine", reason: "" });
  const [sent, setSent] = useState(false);
  const list = STARS_LIST.filter((s) => cat === "All" || s.cat === cat);
  const mine = db.nominations.filter((n) => n.byId === u.id);

  return (
    <>
      <PageHeader group={u.group === "mid" ? "mid" : undefined} kicker="Annual list · 2026" title="Stars to Watch" sub="Former winners now making a difference. Chosen each year by an editorial panel from member nominations." partner={<Credit placementId="stars-presenting" />} />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        {CATS.map((c) => <Chip key={c} active={c === cat} onClick={() => setCat(c)}>{c}</Chip>)}
        {cat !== "All" && <Credit placementId="stars-category" prefix={`${cat} category partner`} refKey={cat} className="ml-auto" />}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <ol className="grid gap-4 sm:grid-cols-2">
          {list.map((s, i) => (
            <li key={s.name} className={cx("relative overflow-hidden rounded-3xl bg-white p-5 ring-1 ring-black/5", s.userId === u.id && "ring-2 ring-gold")}>
              <span className="headline absolute right-4 top-2 text-5xl text-black/[0.06]">{String(STARS_LIST.indexOf(s) + 1).padStart(2, "0")}</span>
              <Avatar name={s.name} size={44} group={s.userId ? "mid" : undefined} />
              <div className="mt-3 font-semibold">{s.userId ? <Link href={`/profile/${s.userId}`} className="hover:text-brand">{s.name}</Link> : s.name}</div>
              <div className="text-xs text-muted">{s.line}</div>
              <p className="mt-2 text-sm text-ink/80">{s.why}</p>
              <span className="mt-3 inline-block rounded-full bg-[#f3f1ec] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">{s.cat}</span>
              {s.userId === u.id && <div className="mt-2 text-xs font-bold text-[#8a6410]">★ That’s you</div>}
              {i === 0 && cat === "All" && null}
            </li>
          ))}
        </ol>

        <aside className="space-y-4">
          {isAdult(u) ? (
            <Box title="Nominate for 2027">
              {sent ? (
                <Notice tone="ok">Thank you — the panel reads every nomination. <button className="underline" onClick={() => setSent(false)}>Nominate another</button></Notice>
              ) : (
                <form className="space-y-3" onSubmit={(e) => {
                  e.preventDefault();
                  if (!form.nominee.trim() || form.reason.trim().length < 20) return;
                  update((d) => ({ ...d, nominations: [{ id: uid(), nominee: form.nominee.trim(), category: form.category, reason: form.reason.trim(), byId: u.id, status: "new", createdAt: new Date().toISOString() }, ...d.nominations] }));
                  setForm({ nominee: "", category: "Medicine", reason: "" }); setSent(true);
                }}>
                  <Field label="Who"><input className={inputCls} value={form.nominee} onChange={(e) => setForm({ ...form, nominee: e.target.value })} placeholder="Full name of a former winner" /></Field>
                  <Field label="Category">
                    <select className={inputCls} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{CATS.slice(1).map((c) => <option key={c}>{c}</option>)}</select>
                  </Field>
                  <Field label="Why" hint="At least 20 characters"><textarea rows={3} className={inputCls} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} /></Field>
                  <Button type="submit" variant="dark" disabled={!form.nominee.trim() || form.reason.trim().length < 20}>Send nomination</Button>
                </form>
              )}
              {mine.length > 0 && <p className="mt-3 text-xs text-muted">Your nominations: {mine.map((n) => `${n.nominee} (${n.status})`).join(", ")}</p>}
            </Box>
          ) : null}
          <Box title="How it works">
            <ol className="list-decimal space-y-1 pl-4 text-sm text-ink/80">
              <li>Members nominate until 31 March</li>
              <li>An editorial panel shortlists</li>
              <li>The list is published in print and here</li>
            </ol>
          </Box>
        </aside>
      </div>
    </>
  );
}
