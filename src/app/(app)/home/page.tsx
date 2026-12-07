"use client";

import { OfferCard } from "@/components/offers";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { Credit, PartnerCard, StarCard } from "@/components/shell";
import { Avatar, ButtonLink } from "@/components/ui";
import { GROUP_INFO, STAGE_NAV } from "@/lib/config";
import { timeAgo, useDb, userById, visiblePosts } from "@/lib/db";
import { STARS_LIST } from "@/lib/seed";
import type { DB, User } from "@/lib/types";

/** A one-line live status for each stage screen. */
function tileStatus(db: DB, u: User, href: string): string {
  switch (href) {
    case "/award": return u.guardian?.approved ? "Share link approved by guardian" : u.guardian?.requested ? "Waiting for guardian" : "Share link is off";
    case "/ceremony": return "Album ready · 214 photos";
    case "/discover": return u.guardian?.approved && u.guardian.offers ? "2 scholarship offers" : `${db.batch.length} new in your batch`;
    case "/credential": return u.credential?.on ? "Link on · 14 views this month" : "Link is off";
    case "/mentors": {
      const n = db.mentorRequests.filter((r) => r.fromId === u.id);
      return n.length ? `${n.filter((r) => r.status === "accepted").length}/${n.length} requests accepted` : "3 requests available";
    }
    case "/opportunities": return `${db.jobs.length} roles · summit seat free`;
    case "/stars": return STARS_LIST.some((x) => x.userId === u.id) ? "You're on the 2026 list" : "Nominations open in March";
    case "/voices": {
      if (u.invitations?.column === "open") return "Invitation waiting";
      const cols = db.columns.filter((c) => c.authorId === u.id);
      const busy = cols.filter((c) => c.status !== "printed" && c.status !== "declined").length;
      return busy ? `${busy} in progress` : `${cols.filter((c) => c.status === "printed").length} printed`;
    }
    case "/activity": return `${db.expertRequests.filter((r) => r.expertId === u.id && r.status === "pending").length} expert requests`;
    case "/circle": return u.circle ? "Next dinner · London" : "Invitation waiting";
    case "/invitations": return `${[u.invitations?.keynote, u.invitations?.judge].filter((x) => x === "open").length} open invitations`;
    case "/give": return `${db.mentorRequests.filter((r) => r.toId === u.id && r.status === "pending").length} mentoring requests`;
  }
  return "";
}

function todos(db: DB, u: User): { text: string; href: string }[] {
  const t: { text: string; href: string }[] = [];
  if (u.group === "junior" && !u.guardian?.approved) t.push({ text: u.guardian?.requested ? "Your guardian hasn't answered yet" : "Ask your guardian to approve sharing", href: "/award" });
  const incoming = db.mentorRequests.filter((r) => r.toId === u.id && r.status === "pending").length;
  if (incoming) t.push({ text: `${incoming} young winner${incoming > 1 ? "s" : ""} asked you for mentoring`, href: u.group === "senior" ? "/give" : "/activity" });
  if (u.invitations?.column === "open") t.push({ text: "The Opinion desk invited you to write a column", href: "/voices" });
  if (u.invitations?.keynote === "open") t.push({ text: "Keynote invitation · Stars Summit 2027", href: "/invitations" });
  if (u.invitations?.judge === "open") t.push({ text: "Join the Stars to Watch judging panel", href: "/invitations" });
  const expert = db.expertRequests.filter((r) => r.expertId === u.id && r.status === "pending").length;
  if (expert) t.push({ text: `${expert} paid expert request${expert > 1 ? "s" : ""}`, href: "/activity" });
  if (u.group === "young" && (db.summitSlots[u.id]?.length ?? 0) < 2) t.push({ text: "Book your 2 free mentoring slots at the Summit", href: "/opportunities" });
  return t;
}

const PERKS: Record<string, { placement: string; href: string }[]> = {
  junior: [{ placement: "uni-partner", href: "/discover" }],
  young: [{ placement: "bank-partner", href: "/opportunities" }],
  mid: [],
  senior: [],
};
const HOME_OFFERS: Record<string, string[]> = {
  junior: [],
  young: ["pb-first"],
  mid: ["pb-home", "ds-digital"],
  senior: ["pb-priority", "ds-digital"],
};

export default function HomePage() {
  const { db, me } = useDb();
  if (me?.role !== "alumni") {
    return <p className="text-sm text-muted">Home is for members. <Link className="underline" href="/">Go to your dashboard</Link>.</p>;
  }
  const u = me;
  const g = GROUP_INFO[u.group!];
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const list = todos(db, u);
  const wall = visiblePosts(db, u).slice(0, 3);

  return (
    <div className="space-y-10">
      <div>
        <div className="text-sm text-muted">{greet},</div>
        <h1 className="headline text-4xl">{u.name.split(" ")[0] === "Dr." ? u.name : u.name.split(" ")[0]}</h1>
      </div>

      <section className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <StarCard user={u} />
        <div className="flex flex-col rounded-3xl bg-white p-6 ring-1 ring-black/5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: g.color }}>{g.theme} stage · {g.ages}</div>
              <div className="headline mt-1 text-2xl">{g.promise}</div>
            </div>
          </div>
          <div className="mt-5 grid flex-1 gap-3 sm:grid-cols-3">
            {STAGE_NAV[u.group!].map((n) => (
              <Link key={n.href} href={n.href} className="group flex flex-col justify-between rounded-2xl p-4 transition hover:-translate-y-0.5" style={{ background: g.soft }}>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl text-white" style={{ background: g.color }}><Icon name={n.icon} size={17} /></span>
                <span className="mt-6">
                  <span className="block font-semibold">{n.label}</span>
                  <span className="block text-xs text-ink/60">{tileStatus(db, u, n.href)}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div>
          <div className="mb-3 flex items-end justify-between">
            <h2 className="headline text-2xl">From The Wall</h2>
            <Link href="/wall" className="text-sm font-semibold text-brand">Open The Wall →</Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {wall.map((p) => {
              const a = userById(db, p.authorId);
              return (
                <Link key={p.id} href={`/wall?post=${p.id}`} className="flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-black/5 transition hover:shadow-md">
                  {p.image ? <div className="relative aspect-[16/9]"><Image src={p.image} alt="" fill sizes="240px" className="object-cover" /></div> : <div className="h-1.5 bg-brand/80" />}
                  <div className="flex flex-1 flex-col p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-brand">{p.category}</span>
                  <span className="headline mt-2 line-clamp-3 text-[17px] leading-snug">“{p.title}”</span>
                  <span className="mt-auto flex items-center gap-2 pt-4 text-xs text-muted">
                    {a && <Avatar name={a.name} group={a.group} size={22} />} {a?.name} · {timeAgo(p.createdAt)}
                  </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
        <div className="rounded-3xl bg-ink p-6 text-white">
          <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/50">Waiting for you</h2>
          {list.length === 0 ? (
            <p className="mt-4 text-sm text-white/60">You&apos;re all caught up.</p>
          ) : (
            <ul className="mt-3 divide-y divide-white/10">
              {list.map((t) => (
                <li key={t.text}>
                  <Link href={t.href} className="flex items-center justify-between gap-3 py-3 text-sm hover:text-gold">
                    <span>{t.text}</span><span className="text-white/40">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <ButtonLink href="/wall?write=1" className="mt-5 w-full">Write something</ButtonLink>
        </div>
      </section>

      {(PERKS[u.group!].length > 0 || HOME_OFFERS[u.group!].length > 0) && (
        <section>
          <h2 className="headline mb-3 text-2xl">Partner offers for your stage</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {PERKS[u.group!].map((p) => (
              <PartnerCard key={p.placement} placementId={p.placement} action={<ButtonLink href={p.href} size="sm" variant="dark">See details</ButtonLink>} />
            ))}
            {HOME_OFFERS[u.group!].map((id) => <OfferCard key={id} offerId={id} />)}
          </div>
        </section>
      )}

      <footer className="flex flex-wrap items-center gap-2 border-t border-black/5 pt-6">
        <Credit placementId="cert-title" prefix="O & A Level Awards presented by" />
        <Credit placementId="mentors-powered" prefix="Mentorship powered by" />
      </footer>
    </div>
  );
}
