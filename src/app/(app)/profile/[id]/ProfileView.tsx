"use client";

import Link from "next/link";
import { useState } from "react";
import { Credit, StarCard } from "@/components/shell";
import { Avatar, Box, Button, GroupBadge, Notice, Verified, inputCls } from "@/components/ui";
import { GROUP_INFO } from "@/lib/config";
import { awardFor, fmtDate, timeAgo, useDb, userById, visiblePosts } from "@/lib/db";

export function ProfileView({ id }: { id: string }) {
  const { db, me, updateMe } = useDb();
  const u = userById(db, id);
  const self = me?.id === id;
  const [edit, setEdit] = useState(false);
  const [openCol, setOpenCol] = useState<string | null>(null);
  const [form, setForm] = useState({ headline: u?.headline ?? "", city: u?.city ?? "", bio: u?.bio ?? "" });

  if (!u || u.role !== "alumni") return <Notice tone="error">Member not found.</Notice>;
  const g = GROUP_INFO[u.group!];

  // Under-18 profiles are private: only the member and the editor see them.
  if (u.group === "junior" && !self && me?.role !== "editor") {
    return (
      <div className="mx-auto max-w-md rounded-3xl bg-white p-10 text-center ring-1 ring-black/5">
        <div className="text-4xl">🔒</div>
        <h1 className="headline mt-3 text-2xl">Private profile</h1>
        <p className="mt-2 text-sm text-muted">Members under 18 have private profiles. You can still reply to their posts on The Wall.</p>
      </div>
    );
  }

  const posts = visiblePosts(db, me).filter((p) => p.authorId === u.id);
  const award = awardFor(db, u);
  const myCols = db.columns.filter((c) => c.authorId === u.id);
  const printed = myCols.filter((c) => c.status === "printed").sort((a, b) => (b.printDate ?? "").localeCompare(a.printDate ?? ""));
  const canDesk = u.group === "mid" || u.group === "senior";
  const inProgress = self && canDesk ? myCols.filter((c) => ["draft", "with_editor", "edited", "scheduled"].includes(c.status)) : [];
  const STATUS_LABEL: Record<string, string> = { draft: "draft", with_editor: "with editor", edited: "edited", scheduled: "scheduled" };
  const progressText = Object.entries(inProgress.reduce<Record<string, number>>((m, c) => ({ ...m, [c.status]: (m[c.status] ?? 0) + 1 }), {})).map(([k, n]) => `${n} ${STATUS_LABEL[k]}`).join(", ");
  const schoolAwards = award ? db.awards.filter((a) => a.school === award.school) : [];
  const schoolCount = schoolAwards.length;
  const batchmates = award ? schoolAwards.filter((a) => a.year === award.year && a.level === award.level && a.code !== award.code).length : 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
      <div className="space-y-4">
        <StarCard user={u} />
        {award && (
          <Wrap href={self ? "/school" : undefined} className="block rounded-3xl bg-white p-5 ring-1 ring-black/5 transition hover:shadow-md">
            <div className="text-[11px] font-bold uppercase tracking-[0.15em] text-muted">School &amp; batch</div>
            <div className="headline mt-2 text-xl leading-tight">{award.school}</div>
            <div className="mt-1 text-sm" style={{ color: g.color }}>Batch {award.year} · {award.level}</div>
            <div className="mt-3 flex items-center justify-between text-xs text-muted">
              <span>{batchmates} batchmate{batchmates === 1 ? "" : "s"} · {schoolCount} from this school</span>
              {self && <span className="font-semibold text-ink">My network →</span>}
            </div>
          </Wrap>
        )}
        {u.group === "junior" && self && <Notice tone="info">Your profile is private until you turn 18. Only you and the Alumni Desk see it.</Notice>}
      </div>
      <div className="space-y-4">
        <div className="rounded-3xl bg-white p-6 ring-1 ring-black/5">
          <div className="flex items-start gap-4">
            <Avatar name={u.name} group={u.group} size={64} />
            <div className="min-w-0 flex-1">
              <h1 className="headline flex items-center gap-2 text-3xl">{u.name} <Verified className="h-5 w-5 text-xs" /></h1>
              <div className="text-sm text-muted">{u.headline}{u.city && ` · ${u.city}`}</div>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <GroupBadge group={u.group} />
                {printed.length > 0 && <span className="rounded-full bg-ink px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-gold">★ Stars Voices columnist</span>}
              </div>
            </div>
            {self && !edit && <Button size="sm" variant="outline" onClick={() => setEdit(true)}>Edit</Button>}
          </div>
          {edit ? (
            <form className="mt-5 space-y-3" onSubmit={(e) => { e.preventDefault(); updateMe(form); setEdit(false); }}>
              <input className={inputCls} value={form.headline} onChange={(e) => setForm({ ...form, headline: e.target.value })} placeholder="Headline" />
              <input className={inputCls} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="City" />
              <textarea rows={3} className={inputCls} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="A few lines about you" />
              <div className="flex gap-2"><Button type="submit" size="sm" variant="dark">Save</Button><Button size="sm" variant="ghost" onClick={() => setEdit(false)}>Cancel</Button></div>
            </form>
          ) : u.bio ? <p className="mt-5 text-ink/80">{u.bio}</p> : null}
          {u.mentor?.available && <p className="mt-4 text-sm"><span className="font-semibold" style={{ color: g.color }}>Mentors on:</span> {u.mentor.topics.join(", ")}</p>}
        </div>

        {(printed.length > 0 || inProgress.length > 0) && (
          <section className="rounded-3xl bg-ink p-6 text-white">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-gold">★ Stars Voices · columns in The Daily Star</div>
              <Credit placementId="voices-series" prefix="Series sponsor" dark />
            </div>
            {printed.length === 0 && <p className="mt-3 text-sm text-white/60">No printed columns yet.</p>}
            <ul className="mt-3 divide-y divide-white/10">
              {printed.map((c) => {
                const open = openCol === c.id;
                return (
                  <li key={c.id} className="py-3">
                    <button onClick={() => setOpenCol(open ? null : c.id)} className="block w-full text-left">
                      <div className="headline text-xl leading-snug hover:text-gold">“{c.title}”</div>
                      <div className="mt-1 text-xs text-white/55">{c.page}{c.printDate && ` · ${fmtDate(c.printDate)}`} · {c.readers.toLocaleString("en-IN")} readers <span className="ml-1 text-white/40">{open ? "▲ Close" : "▼ Read"}</span></div>
                    </button>
                    {open && <div className="mt-3 space-y-3 font-serif text-[16px] leading-relaxed text-white/85">{c.body.split(/\n+/).map((para, i) => <p key={i}>{para}</p>)}</div>}
                  </li>
                );
              })}
            </ul>
            {inProgress.length > 0 && (
              <Link href="/voices" className="mt-3 flex items-center justify-between rounded-2xl bg-white/[0.06] px-4 py-3 text-sm hover:bg-white/10">
                <span>{inProgress.length} in progress ({progressText}) · only you see this</span>
                <span className="font-semibold text-gold">Open my column desk →</span>
              </Link>
            )}
          </section>
        )}

        <Box title={`On The Wall · ${posts.length}`}>
          {posts.length === 0 ? <p className="text-sm text-muted">Nothing written yet.</p> : (
            <ul className="divide-y divide-black/5">
              {posts.map((p) => (
                <li key={p.id} className="py-2.5">
                  <Link href={`/wall?post=${p.id}`} className="font-semibold hover:text-brand">{p.title}</Link>
                  <div className="text-xs text-muted">{p.category} · {timeAgo(p.createdAt)}{p.status === "pending" && " · awaiting review"}</div>
                </li>
              ))}
            </ul>
          )}
        </Box>
      </div>
    </div>
  );
}

function Wrap({ href, className, children }: { href?: string; className: string; children: React.ReactNode }) {
  return href ? <Link href={href} className={className}>{children}</Link> : <div className={className}>{children}</div>;
}
