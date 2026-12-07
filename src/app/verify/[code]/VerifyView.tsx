"use client";

import Link from "next/link";
import { Credit, PublicFrame } from "@/components/shell";
import { useDb } from "@/lib/db";

/** The public page a university or employer sees when they open a credential link. */
export function VerifyView({ code }: { code: string }) {
  const { ready, db } = useDb();
  if (!ready) return null;

  const award = db.awards.find((a) => a.code.toUpperCase() === code.toUpperCase());
  const owner = award?.claimedBy ? db.users.find((u) => u.id === award.claimedBy) : undefined;

  let status: "ok" | "off" | "none" = "none";
  let fields = { board: true, distinction: true, school: false };
  if (award && owner) {
    if (owner.group === "junior") {
      status = owner.guardian?.approved && owner.guardian.shareLink ? "ok" : "off";
    } else {
      const c = owner.credential ?? { on: true, board: true, distinction: true, school: false };
      status = c.on ? "ok" : "off";
      fields = c;
    }
  } else if (award) {
    status = "off"; // record exists but not yet claimed
  }

  const rows: [string, string][] = award
    ? ([
        ["Name", award.name],
        ["Award", `${award.level} · ${award.year}`],
        fields.board && ["Exam board", award.board],
        fields.distinction && ["Distinction", award.distinction],
        fields.school && ["School", award.school],
      ].filter(Boolean) as [string, string][])
    : [];

  return (
    <PublicFrame>
      {status === "ok" && award ? (
        <div className="overflow-hidden rounded-3xl bg-white shadow-lg ring-1 ring-black/5">
          <div className="bg-[#1e7a46] px-6 py-8 text-center text-white">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-2xl text-[#1e7a46]">✓</div>
            <h1 className="headline mt-3 text-3xl">Verified award</h1>
            <p className="text-sm opacity-90">Issued by The Daily Star · checked against official award records</p>
          </div>
          <dl className="divide-y divide-black/5 px-6 py-2">
            {rows.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-3 text-sm">
                <dt className="text-muted">{k}</dt>
                <dd className="text-right font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/5 bg-[#faf8f4] px-6 py-3 text-xs text-muted">
            <span>Certificate {award.code} · fields chosen by the holder · checked {new Date().toLocaleDateString("en-GB")}</span>
            <Credit placementId="cert-title" prefix="Awards presented by" />
          </div>
        </div>
      ) : (
        <div className="rounded-3xl bg-white p-10 text-center ring-1 ring-black/5">
          <div className="text-4xl">{status === "off" ? "🔒" : "?"}</div>
          <h1 className="headline mt-3 text-2xl">{status === "off" ? "This link is not active" : "No verified record"}</h1>
          <p className="mt-2 text-sm text-muted">
            {status === "off" ? "The holder (or their guardian) has not turned this link on. Ask them for a new link." : `We could not find an award with the number ${code}.`}
          </p>
        </div>
      )}
      <p className="mt-6 text-center text-sm"><Link href="/verify" className="text-muted underline hover:text-brand">Check another certificate</Link></p>
    </PublicFrame>
  );
}
