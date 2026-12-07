"use client";

import { OfferCard } from "@/components/offers";
import { useState } from "react";
import { PageHeader, PartnerCard } from "@/components/shell";
import { Button, Chip, Notice, cx } from "@/components/ui";
import { fmtDate, isActive, sponsorFor, uid, useDb, userById } from "@/lib/db";
import { SUMMIT_SLOTS } from "@/lib/seed";

const KINDS = ["All", "Internship", "Graduate", "Research", "Experienced"] as const;

export default function OpportunitiesPage() {
  const { db, me, update } = useDb();
  const u = me!;
  const [kind, setKind] = useState<(typeof KINDS)[number]>("All");
  const [bank, setBank] = useState<"idle" | "ask" | "done">("idle");

  const jobs = db.jobs
    .filter((j) => kind === "All" || j.kind === kind)
    .sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
  const applied = (id: string) => db.applications.some((a) => a.jobId === id && a.userId === u.id);
  const summit = db.events.find((e) => e.kind === "Summit")!;
  const slots = db.summitSlots[u.id] ?? [];
  const stands = db.bookings.filter((b) => b.placementId === "summit-stand" && isActive(b)).map((b) => b.org);

  const toggleSlot = (id: string) =>
    update((d) => {
      const cur = d.summitSlots[u.id] ?? [];
      return { ...d, summitSlots: { ...d.summitSlots, [u.id]: cur.includes(id) ? cur.filter((x) => x !== id) : cur.length >= 2 ? cur : [...cur, id] } };
    });

  return (
    <>
      <PageHeader group="young" title="Opportunities" sub="Internships and graduate roles posted by alumni and partner employers, help with going abroad, and your free Stars Summit seat." />

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <section>
          <div className="mb-4 flex flex-wrap gap-2">{KINDS.map((k) => <Chip key={k} active={k === kind} onClick={() => setKind(k)}>{k}</Chip>)}</div>
          <div className="space-y-3">
            {jobs.map((j) => (
              <div key={j.id} className={cx("rounded-2xl bg-white p-4 ring-1", j.featured ? "ring-gold" : "ring-black/5")}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-young">{j.kind}{j.featured && <span className="ml-2 rounded-full bg-gold/20 px-1.5 text-[#8a6410]">Featured</span>}</div>
                    <div className="font-semibold">{j.title}</div>
                    <div className="text-xs text-muted">{j.org} · {j.location} · posted by {userById(db, j.postedBy)?.name ?? "a partner"}</div>
                    <p className="mt-1 text-sm text-ink/75">{j.description}</p>
                  </div>
                  {applied(j.id) ? <span className="text-xs font-bold text-emerald-700">✓ Applied</span> : (
                    <Button size="sm" variant="dark" onClick={() => update((d) => ({ ...d, applications: [...d.applications, { jobId: j.id, userId: u.id, at: new Date().toISOString() }] }))}>Apply with credential</Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        <aside className="space-y-4">
          <PartnerCard
            placementId="bank-partner"
            action={
              bank === "done" ? (
                <Notice tone="ok">Shared your name, phone and destination. They will call within 1 working day.</Notice>
              ) : bank === "ask" ? (
                <div className="rounded-2xl bg-white p-3 text-sm">
                  <b>Share with the bank?</b>
                  <ul className="mt-1 list-disc pl-4 text-xs"><li>Your name and phone</li><li>Destination country</li></ul>
                  <p className="mt-1 text-xs text-muted">Not your results, school or anything else.</p>
                  <div className="mt-2 flex gap-2">
                    <Button size="sm" onClick={() => { const org = sponsorFor(db, "bank-partner", u)?.org ?? "Partner"; update((d) => ({ ...d, leads: [...d.leads, { id: uid(), org, offerId: "pb-abroad", userId: u.id, at: new Date().toISOString() }] })); setBank("done"); }}>Yes, share</Button>
                    <Button size="sm" variant="ghost" onClick={() => setBank("idle")}>Cancel</Button>
                  </div>
                </div>
              ) : (
                <>
                  <Button size="sm" variant="dark" onClick={() => setBank("ask")}>{sponsorFor(db, "bank-partner", u)?.cta || "Talk to the bank"}</Button>
                  <p className="mt-2 text-[11px] text-ink/60">They contact you only if you tap.</p>
                </>
              )
            }
          />

          <div className="rounded-2xl bg-emerald-50 p-5 ring-1 ring-emerald-200">
            <div className="text-[11px] font-bold uppercase tracking-[0.15em] text-young">🎟 {summit.title}</div>
            <div className="headline mt-1 text-xl">Your seat is free</div>
            <div className="text-xs text-muted">{fmtDate(summit.date)} · {summit.place}</div>
            <div className="mt-4 text-xs font-semibold">Book 2 mentoring slots ({slots.length}/2)</div>
            <div className="mt-2 space-y-1.5">
              {SUMMIT_SLOTS.map((s) => {
                const on = slots.includes(s.id);
                return (
                  <button key={s.id} disabled={!on && slots.length >= 2} onClick={() => toggleSlot(s.id)} className={cx("flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition disabled:opacity-40", on ? "bg-young text-white" : "bg-white")}>
                    <span><b>{s.time}</b> · {s.with}</span><span>{on ? "✓" : "+"}</span>
                  </button>
                );
              })}
            </div>
            {stands.length > 0 && <p className="mt-3 text-[11px] text-muted">Stands: {stands.join(", ")}</p>}
          </div>
          <OfferCard offerId="pb-first" />
        </aside>
      </div>
    </>
  );
}
