"use client";

import Link from "next/link";
import { useState } from "react";
import { PageHeader } from "@/components/shell";
import { Avatar, cx } from "@/components/ui";
import { GROUP_INFO, GROUP_ORDER, groupFromDob } from "@/lib/config";
import { awardFor, useDb, userById } from "@/lib/db";
import type { AwardRecord, Group, User } from "@/lib/types";

type Leaf = { award: AwardRecord; user?: User };
type Batch = { key: string; year: number; level: string; leaves: Leaf[] };

/** Stage of an award holder: from their date of birth if they joined, otherwise estimated from the award year. */
function stageOf(l: Leaf): Group {
  if (l.user?.group) return l.user.group;
  return groupFromDob(`${l.award.year - (l.award.level === "O Level" ? 16 : 18)}-06-01`);
}

const initialsOf = (n: string) => n.split(/\s+/).map((x) => x[0]).slice(0, 2).join("");

export function SchoolClient() {
  const { db, me } = useDb();
  const [invited, setInvited] = useState<string[]>([]);

  const mine = me ? awardFor(db, me) : undefined;
  if (!mine) return null;
  const school = mine.school;
  const isMine = true;
  const viewerJunior = me?.group === "junior";

  const leaves: Leaf[] = db.awards.filter((a) => a.school === school).map((award) => ({ award, user: award.claimedBy ? userById(db, award.claimedBy) : undefined }));
  const byStage = Object.fromEntries(GROUP_ORDER.map((g) => {
    const map = new Map<string, Batch>();
    for (const l of leaves.filter((x) => stageOf(x) === g)) {
      const key = `${l.award.year}-${l.award.level}`;
      if (!map.has(key)) map.set(key, { key, year: l.award.year, level: l.award.level, leaves: [] });
      map.get(key)!.leaves.push(l);
    }
    return [g, [...map.values()].sort((a, b) => b.year - a.year)];
  })) as Record<Group, Batch[]>;

  const joined = leaves.filter((l) => l.user).length;
  const years = new Set(leaves.map((l) => l.award.year));
  const first = Math.min(...years);
  const myBatch = `${mine.year}-${mine.level}`;

  return (
    <>
      <PageHeader group={me?.group} kicker="School alumni" title={school} sub="Your network: every award winner from your school, by batch and stage. Tap anyone to see their profile." />


      {/* ---------- The tree ---------- */}
      <div className="rounded-3xl bg-white p-5 ring-1 ring-black/5 sm:p-8">
        {/* root */}
        <div className="flex flex-col items-center">
          <div className="relative w-full max-w-md overflow-hidden rounded-3xl bg-ink px-6 py-5 text-center text-white">
            <div className="pointer-events-none absolute -right-6 -top-8 text-[120px] leading-none text-white/[0.05]">★</div>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 font-serif text-xl font-bold text-gold">{initialsOf(school.replace(/^Sample /, ""))}</div>
            <div className="headline mt-3 text-2xl leading-tight">{school}</div>
            <div className="mt-1 text-xs text-white/60">{leaves.length} award winners since {first} · {joined} on Stars Alumni · {years.size} batches</div>
            {isMine && <div className="mt-3 inline-block rounded-full bg-gold/20 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold">Your school</div>}
          </div>
          <span className="h-8 w-px bg-black/15" />
        </div>

        {/* branches */}
        <div className="relative grid gap-6 md:grid-cols-4 md:gap-4">
          <span className="absolute left-[12.5%] right-[12.5%] top-0 hidden h-px bg-black/15 md:block" />
          {GROUP_ORDER.map((g) => {
            const info = GROUP_INFO[g];
            const batches = byStage[g];
            return (
              <div key={g} className="relative flex flex-col items-center">
                <span className="hidden h-6 w-px bg-black/15 md:block" />
                <div className="w-full rounded-2xl px-4 py-3 text-center text-white" style={{ background: info.color }}>
                  <div className="text-sm font-bold">{info.label}</div>
                  <div className="text-[11px] text-white/75">{info.ages} · {(() => { const n = batches.reduce((c, b) => c + b.leaves.length, 0); return `${n} winner${n === 1 ? "" : "s"}`; })()}</div>
                </div>

                <div className="relative mt-3 w-full pl-5">
                  {batches.length > 0 && <span className="absolute bottom-6 left-2 top-0 w-px" style={{ background: info.soft }} />}
                  {batches.length === 0 && <p className="py-4 text-center text-xs text-muted">No winners at this stage yet</p>}
                  <ul className="space-y-3">
                    {batches.map((b) => {
                      const you = b.key === myBatch && isMine;
                      return (
                        <li key={b.key} className="relative">
                          <span className="absolute -left-3 top-5 h-px w-3" style={{ background: info.soft }} />
                          <div className={cx("rounded-2xl p-3 ring-1", you ? "ring-2" : "ring-black/[0.06]")} style={you ? { boxShadow: `0 0 0 2px ${info.color}`, background: info.soft } : { background: "#faf8f4" }}>
                            <div className="flex items-baseline justify-between gap-2">
                              <div className="text-sm font-bold">Batch {b.year}</div>
                              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted">{b.level}</div>
                            </div>
                            {you && <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: info.color }}>Your batch</div>}
                            <ul className="mt-2 space-y-1.5">
                              {b.leaves.map((l) => <LeafRow key={l.award.code} l={l} meId={me?.id} privateJunior={g === "junior" && !(viewerJunior && isMine)} invited={invited.includes(l.award.code)} onInvite={() => setInvited((x) => [...x, l.award.code])} />)}
                            </ul>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap gap-4 border-t border-black/5 pt-4 text-[11px] text-muted">
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-[#eee]" /> Member</span>
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full border border-dashed border-black/40" /> Winner not on the platform yet</span>
          <span className="flex items-center gap-1.5">🔒 Under 18: names visible only to new winners from the same school</span>
        </div>
      </div>

    </>
  );
}

function LeafRow({ l, meId, privateJunior, invited, onInvite }: { l: Leaf; meId?: string; privateJunior: boolean; invited: boolean; onInvite: () => void }) {
  if (!l.user) {
    return (
      <li className="flex items-center gap-2">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-dashed border-black/30 text-[10px] font-bold text-muted">{initialsOf(l.award.name)}</span>
        <span className="min-w-0 flex-1 truncate text-xs text-muted">{privateJunior ? "A new winner" : l.award.name}</span>
        {!privateJunior && (
          <button onClick={onInvite} disabled={invited} className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ring-1 ring-black/15 hover:bg-white disabled:ring-0 disabled:text-emerald-700">{invited ? "✓ Invited" : "Invite"}</button>
        )}
      </li>
    );
  }
  const u = l.user;
  const you = u.id === meId;
  if (privateJunior && !you) {
    return (
      <li className="flex items-center gap-2">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#eee] text-[11px]">🔒</span>
        <span className="text-xs text-muted">Member · private profile</span>
      </li>
    );
  }
  return (
    <li>
      <Link href={`/profile/${u.id}`} className="-mx-1.5 flex items-center gap-2 rounded-xl px-1.5 py-1 transition hover:bg-white hover:shadow-sm">
        <Avatar name={u.name} group={u.group} size={28} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-xs font-semibold">{u.name}{you && " (you)"}</div>
          {u.headline && <div className="truncate text-[10px] text-muted">{u.headline}</div>}
        </div>
      </Link>
    </li>
  );
}
