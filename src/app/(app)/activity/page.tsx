"use client";

import { OfferCard } from "@/components/offers";
import { EventList, MentorInbox, useRsvp } from "@/components/members";
import { PageHeader } from "@/components/shell";
import { Box, Button, Toggle, cx } from "@/components/ui";
import { bdt } from "@/lib/config";
import { fmtDate, useDb } from "@/lib/db";

export default function ActivityPage() {
  const { db, me, update, updateMe } = useDb();
  const u = me!;
  const rsvp = useRsvp(u);
  const ex = u.expert ?? { on: false, rate: 15000, topics: "" };
  const reqs = db.expertRequests.filter((r) => r.expertId === u.id);
  const earned = reqs.filter((r) => r.status === "accepted").reduce((s, r) => s + r.fee * 0.85, 0);
  const m = u.mentor ?? { available: false, topics: [], slots: 0 };

  return (
    <>
      <PageHeader group="mid" title="Your activity" sub="Paid expert work, the young winners you mentor, and reunions." />

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <Box title="Expert network">
            <Toggle on={ex.on} onChange={(v) => updateMe({ expert: { ...ex, on: v } })} label="Companies can hire me" hint="Consulting calls and short projects. The platform keeps 15%." />
            {ex.on && ex.topics && <p className="mt-2 text-sm text-muted">Topics: <span className="text-ink">{ex.topics}</span></p>}
            <ul className="mt-4 space-y-2">
              {reqs.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-[#faf8f4] p-3">
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold">{r.from}</div>
                    <div className="text-xs text-muted">{r.topic} · {bdt(r.fee)} · you get {bdt(r.fee * 0.85)}</div>
                  </div>
                  {r.status === "pending" ? (
                    <div className="flex gap-1">
                      <Button size="sm" variant="dark" onClick={() => update((d) => ({ ...d, expertRequests: d.expertRequests.map((x) => (x.id === r.id ? { ...x, status: "accepted" } : x)) }))}>Accept</Button>
                      <Button size="sm" variant="ghost" onClick={() => update((d) => ({ ...d, expertRequests: d.expertRequests.map((x) => (x.id === r.id ? { ...x, status: "declined" } : x)) }))}>Decline</Button>
                    </div>
                  ) : <span className={cx("text-xs font-bold", r.status === "accepted" ? "text-emerald-700" : "text-muted")}>{r.status === "accepted" ? "✓ Accepted" : "Declined"}</span>}
                </li>
              ))}
            </ul>
            {earned > 0 && <p className="mt-3 text-sm font-semibold">Earned so far: {bdt(earned)}</p>}
          </Box>

          <Box title="Mentoring">
            <Toggle on={m.available} onChange={(v) => updateMe({ mentor: { ...m, available: v } })} label="Open to mentoring requests" hint={`${m.slots} slots a month · topics: ${m.topics.join(", ") || "none"}`} />
          </Box>
          <MentorInbox u={u} />
        </div>

        <div>
          <h2 className="headline mb-3 text-2xl">Reunions & meetups</h2>
          <EventList db={db} u={u} kinds={["Reunion", "Meetup"]} onToggle={rsvp} />
          <p className="mt-3 text-xs text-muted">Next big one: Stars Summit · {fmtDate(db.events.find((e) => e.kind === "Summit")!.date)}</p>
          <h2 className="headline mb-3 mt-10 text-2xl">For you, from our partners</h2>
          <div className="space-y-4">
            <OfferCard offerId="pb-home" />
            <OfferCard offerId="pb-first" compact />
          </div>
        </div>
      </div>
    </>
  );
}
