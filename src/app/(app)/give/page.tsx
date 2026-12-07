"use client";

import { useState } from "react";
import { MentorInbox } from "@/components/members";
import { Credit, PageHeader } from "@/components/shell";
import { Box, Button, Chip, Field, Notice, inputCls } from "@/components/ui";
import { bdt } from "@/lib/config";
import { sponsorFor, uid, useDb } from "@/lib/db";

const AMOUNTS = [5000, 10000, 25000, 50000];
const RAISED = 1840000;
const GOAL = 3000000;

export default function GivePage() {
  const { db, me, update } = useDb();
  const u = me!;
  const [amount, setAmount] = useState(10000);
  const [done, setDone] = useState<number | null>(null);
  const [sch, setSch] = useState({ subject: "Medicine", district: "Sylhet", amount: 200000 });
  const matched = !!sponsorFor(db, "csr-match", u);
  const total = RAISED + db.donations.reduce((s, d) => s + d.amount * (matched ? 2 : 1), 0);
  const mine = db.scholarships.filter((s) => s.userId === u.id);

  return (
    <>
      <PageHeader group="senior" title="Give back" sub="Fund the next winners and mentor them. Every gift is reported back to you." partner={<Credit placementId="csr-match" prefix="Gifts matched by" />} />

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="rounded-3xl bg-white p-6 ring-1 ring-black/5">
            <div className="text-[11px] font-bold uppercase tracking-[0.15em] text-senior">Pay It Forward fund</div>
            <div className="headline mt-1 text-2xl">Exam fees for winners who can’t afford them</div>
            <div className="mt-4 h-3 overflow-hidden rounded-full bg-[#f3f1ec]"><div className="h-full rounded-full bg-senior" style={{ width: `${Math.min(100, (total / GOAL) * 100)}%` }} /></div>
            <div className="mt-1 flex justify-between text-xs text-muted"><span>{bdt(total)} raised</span><span>Goal {bdt(GOAL)}</span></div>
            <div className="mt-5 flex flex-wrap gap-2">{AMOUNTS.map((a) => <Chip key={a} active={a === amount} onClick={() => setAmount(a)}>{bdt(a)}</Chip>)}</div>
            {matched && <p className="mt-3 text-sm font-semibold text-emerald-700">Matched 1:1 — your {bdt(amount)} becomes {bdt(amount * 2)}</p>}
            <Button className="mt-4" onClick={() => { update((d) => ({ ...d, donations: [...d.donations, { id: uid(), userId: u.id, amount, at: new Date().toISOString() }] })); setDone(amount); }}>Give {bdt(amount)}</Button>
            {done && <Notice tone="ok" className="mt-3">Thank you. {bdt(matched ? done * 2 : done)} added (demo — no payment taken).</Notice>}
          </div>

          <Box title="Named scholarship">
            {mine.length > 0 ? (
              <ul className="space-y-2 text-sm">{mine.map((s) => <li key={s.id}><b>{u.name.replace(/^Dr\.\s*/, "").split(" ").pop()} Scholarship</b> · {s.subject}, {s.district} · {bdt(s.amount)}/yr · <span className="text-muted">{s.status === "requested" ? "Desk will call to set it up" : "Active"}</span></li>)}</ul>
            ) : (
              <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); update((d) => ({ ...d, scholarships: [...d.scholarships, { id: uid(), userId: u.id, ...sch, status: "requested" }] })); }}>
                <p className="text-sm text-muted">Fund one student a year in your name. You pick the subject and district.</p>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Subject"><input className={inputCls} value={sch.subject} onChange={(e) => setSch({ ...sch, subject: e.target.value })} /></Field>
                  <Field label="District"><input className={inputCls} value={sch.district} onChange={(e) => setSch({ ...sch, district: e.target.value })} /></Field>
                </div>
                <Field label="Per year (BDT)"><input type="number" className={inputCls} value={sch.amount} onChange={(e) => setSch({ ...sch, amount: Number(e.target.value) || 0 })} /></Field>
                <Button type="submit" variant="dark">Set up a scholarship</Button>
              </form>
            )}
          </Box>
        </div>

        <MentorInbox u={u} />
      </div>
    </>
  );
}
