"use client";

import Link from "next/link";
import { Credit, PageHeader } from "@/components/shell";
import { Box, Button } from "@/components/ui";
import { fmtDate, useDb } from "@/lib/db";
import type { User } from "@/lib/types";

type Key = keyof NonNullable<User["invitations"]>;

const INVITES: { key: Key; icon: string; title: string; body: string }[] = [
  { key: "keynote", icon: "🎤", title: "Keynote at the Stars Summit", body: "20 minutes on your career, to 1,200 young winners. Travel covered." },
  { key: "judge", icon: "⚖️", title: "Judge the 2027 awards", body: "Join the panel that reviews the special-category winners. Two half-day sessions." },
  { key: "column", icon: "✍️", title: "Write a Stars Voices column", body: "800 words, edited and printed in The Daily Star." },
];

export default function InvitationsPage() {
  const { db, me, updateMe } = useDb();
  const u = me!;
  const summit = db.events.find((e) => e.kind === "Summit")!;
  const columns = db.columns.filter((c) => c.authorId === u.id && c.status === "printed").length;
  const accept = (k: Key) => updateMe({ invitations: { ...u.invitations, [k]: "accepted" } });
  const list = INVITES.map((i) => ({ ...i, state: u.invitations?.[i.key] })).filter((i) => i.state);

  return (
    <>
      <PageHeader group="senior" title="Invitations" sub="The Daily Star invites senior winners to speak, judge and write." partner={<Credit placementId="summit-headline" prefix="Summit headline partner" />} />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <section className="space-y-4">
          {list.length === 0 && <p className="text-sm text-muted">No open invitations right now.</p>}
          {list.map((i) => (
            <div key={i.key} className="flex flex-wrap items-center gap-4 rounded-3xl bg-white p-5 ring-1 ring-black/5">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-senior/10 text-2xl">{i.icon}</div>
              <div className="min-w-0 flex-1">
                <div className="font-semibold">{i.title}</div>
                <p className="text-sm text-muted">{i.body}</p>
                {i.key === "keynote" && <p className="mt-1 text-xs text-senior">{fmtDate(summit.date)} · {summit.place}</p>}
              </div>
              {i.state === "accepted" ? <span className="text-sm font-bold text-emerald-700">✓ Accepted</span> : <Button variant="dark" onClick={() => accept(i.key)}>Accept</Button>}
            </div>
          ))}

          <div className="rounded-3xl bg-ink p-6 text-white">
            <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold">Special feature · 2027</div>
            <div className="headline mt-2 text-3xl">25 Years, 25 Stars</div>
            <p className="mt-2 max-w-lg text-sm text-white/70">A print and online series marking 25 years of the awards. You’re on the longlist — the desk will be in touch for an interview.</p>
          </div>
        </section>

        <aside className="space-y-4">
          <Box title="Your record">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-muted">Columns published</dt><dd className="font-semibold">{columns}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Mentoring requests</dt><dd className="font-semibold">{db.mentorRequests.filter((r) => r.toId === u.id).length}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Stars Circle</dt><dd className="font-semibold">{u.circle ? "Member" : "—"}</dd></div>
            </dl>
            <Link href="/voices" className="mt-4 block text-sm font-semibold text-senior">Open my column desk →</Link>
          </Box>
        </aside>
      </div>
    </>
  );
}
