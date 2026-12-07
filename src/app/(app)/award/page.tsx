"use client";

import Link from "next/link";
import { useState } from "react";
import { Credit, PageHeader } from "@/components/shell";
import { Box, Button, FakeQR, Notice } from "@/components/ui";
import { awardFor, useDb } from "@/lib/db";

export default function AwardPage() {
  const { db, me, updateMe } = useDb();
  const [saved, setSaved] = useState(false);
  const [big, setBig] = useState(false);
  const u = me!;
  const a = awardFor(db, u);
  const g = u.guardian!;
  if (!a) return null;

  return (
    <>
      <PageHeader group="junior" title="My Award" sub="Your award becomes something you can use — download it, show the QR, and share it with universities once your guardian agrees." />

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        {/* Certificate */}
        <div className="rounded-3xl bg-white p-6 ring-1 ring-black/5">
          <div className="rounded-2xl border-[3px] border-double border-[#c99a3a] bg-[#fffaf0] p-8 text-center">
            <div className="text-[10px] font-bold tracking-[0.3em] text-[#9a7020]">CERTIFICATE OF ACHIEVEMENT</div>
            <div className="headline mt-4 text-4xl">{a.name}</div>
            <div className="mt-1 text-ink/70">{a.level} Awards {a.year} · {a.board}</div>
            <div className="mt-3 font-semibold text-[#9a7020]">★ {a.distinction}</div>
            <div className="text-sm text-muted">{a.school}</div>
            <div className="mt-6 flex items-center justify-center gap-6">
              <FakeQR seed={a.code} size={big ? 140 : 72} />
              <div className="text-left text-[10px] uppercase tracking-widest text-muted">The Daily Star<br />No. {a.code}</div>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button variant="dark" onClick={() => setSaved(true)}>{saved ? "✓ PDF saved" : "Download PDF"}</Button>
            <Button variant="outline" onClick={() => setBig((b) => !b)}>{big ? "Smaller QR" : "Show QR"}</Button>
            <Credit placementId="cert-title" className="ml-auto" />
          </div>
        </div>

        {/* Sharing */}
        <div className="space-y-4">
          <Box title="Share link">
            {g.approved && g.shareLink ? (
              <>
                <div className="text-sm font-semibold text-emerald-700">🔗 On — approved by your guardian</div>
                <code className="mt-2 block rounded-xl bg-[#faf8f4] px-3 py-2 font-mono text-xs">/verify/{a.code}</code>
                <Link href={`/verify/${a.code}`} className="mt-3 inline-block text-sm font-semibold text-brand">See what a university sees →</Link>
              </>
            ) : g.requested && !g.approved ? (
              <>
                <Notice tone="warn">Request sent by SMS to {g.phone}.</Notice>
                <Link href={`/guardian/${u.id}`} className="mt-3 inline-block text-xs font-semibold text-junior underline">Demo: open the link your guardian received →</Link>
              </>
            ) : (
              <>
                <p className="text-sm">🔒 Off. You are under 18, so your guardian decides whether you can share it.</p>
                <Button className="mt-3" onClick={() => updateMe((x) => ({ guardian: { ...x.guardian!, requested: true } }))}>Ask my guardian</Button>
                {g.approved && <p className="mt-2 text-xs text-muted">Your guardian kept sharing off. You can ask again.</p>}
              </>
            )}
          </Box>
          <Box title="How it works">
            <ol className="space-y-2 text-sm">
              {["Scan the QR at the ceremony", "Claim the award in 30 seconds", "Certificate ready to share"].map((s, i) => (
                <li key={s} className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-junior text-xs font-bold text-white">{i + 1}</span>{s}</li>
              ))}
            </ol>
          </Box>
        </div>
      </div>
    </>
  );
}
