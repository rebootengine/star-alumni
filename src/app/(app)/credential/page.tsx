"use client";

import Link from "next/link";
import { useState } from "react";
import { Credit, PageHeader } from "@/components/shell";
import { Box, Button, Toggle } from "@/components/ui";
import { awardFor, useDb } from "@/lib/db";

export default function CredentialPage() {
  const { db, me, updateMe } = useDb();
  const [copied, setCopied] = useState(false);
  const u = me!;
  const a = awardFor(db, u);
  const c = u.credential ?? { on: true, board: true, distinction: true, school: false };
  const set = (patch: Partial<typeof c>) => updateMe({ credential: { ...c, ...patch } });
  if (!a) return null;

  const rows: [string, string, boolean][] = [
    ["Name", a.name, true],
    ["Award", `${a.level} · ${a.year}`, true],
    ["Board", a.board, c.board],
    ["Distinction", a.distinction, c.distinction],
    ["School", a.school, c.school],
  ];

  return (
    <>
      <PageHeader group="young" title="Your credential" sub="A permanent, verifiable proof of your award for universities, scholarships and jobs. You choose what it shows." />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Live preview */}
        <div>
          <div className="mb-2 text-[11px] font-bold uppercase tracking-[0.15em] text-muted">What a university sees</div>
          <div className={`overflow-hidden rounded-3xl bg-white shadow-lg ring-1 ring-black/5 transition ${c.on ? "" : "opacity-40 grayscale"}`}>
            <div className="bg-[#1e7a46] px-6 py-7 text-center text-white">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-xl text-[#1e7a46]">✓</div>
              <div className="headline mt-3 text-2xl">Verified award</div>
              <div className="text-xs opacity-80">issued by The Daily Star</div>
            </div>
            <dl className="divide-y divide-black/5 px-6 py-2">
              {rows.filter((r) => r[2]).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-2.5 text-sm"><dt className="text-muted">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>
              ))}
            </dl>
            <div className="bg-[#faf8f4] px-6 py-3 text-center text-[11px] text-muted">Fields chosen by {a.name.split(" ")[0]} · link can be turned off any time</div>
          </div>
          {!c.on && <p className="mt-2 text-center text-sm font-semibold text-brand">Link is off — the page shows “not active”.</p>}
        </div>

        <div className="space-y-4">
          <Box title="Your link">
            <code className="block rounded-xl bg-[#faf8f4] px-3 py-2 font-mono text-sm">dailystar-awards/verify/{a.code}</code>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="dark" disabled={!c.on} onClick={() => { navigator.clipboard?.writeText(`${location.origin}/verify/${a.code}`); setCopied(true); }}>{copied ? "✓ Copied" : "Copy link"}</Button>
              <Link href={`/verify/${a.code}`} className="rounded-full px-4 py-2 text-sm font-semibold text-young ring-1 ring-young">Open public page</Link>
            </div>
            <p className="mt-3 text-xs text-muted">Opened 14 times this month — 9 from the UK, 3 from Canada.</p>
          </Box>
          <Box title="What it shows">
            <div className="divide-y divide-black/5">
              <Toggle on={c.on} onChange={(v) => set({ on: v })} label="Link is on" hint="Turn it off and the page stops working at once." />
              <Toggle on={c.board} onChange={(v) => set({ board: v })} label="Exam board" disabled={!c.on} />
              <Toggle on={c.distinction} onChange={(v) => set({ distinction: v })} label="Distinction" disabled={!c.on} />
              <Toggle on={c.school} onChange={(v) => set({ school: v })} label="School" disabled={!c.on} />
            </div>
          </Box>
          <Credit placementId="cert-title" prefix="Awards presented by" />
        </div>
      </div>
    </>
  );
}
