"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { GROUP_INFO, GROUP_ORDER, ROUTE_ACCESS, STAGE_NAV, brandFor, isHouse, type IconName } from "@/lib/config";
import { awardFor, sponsorFor, useDb } from "@/lib/db";
import type { Group, User } from "@/lib/types";
import { Icon } from "./icons";
import { Avatar, BrandMark, ButtonLink, FakeQR, cx } from "./ui";

// ---------------- Brand ----------------

export function SiteFooter({ className }: { className?: string }) {
  const year = 2026;
  return (
    <footer className={cx("border-t border-black/[0.06] px-5 py-6 text-xs text-muted sm:px-8", className)}>
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2">
        <span>© {year} The Daily Star. All rights reserved.</span>
        <span>
          Created by{" "}
          <a href="https://rebootengine.com/" target="_blank" rel="noopener noreferrer" className="font-semibold text-ink/70 hover:text-brand">Reboot Engine</a>
        </span>
      </div>
    </footer>
  );
}

export function Wordmark({ light = true, className }: { light?: boolean; className?: string }) {
  return (
    <Link href="/" className={cx("block leading-none", className)}>
      <span className={cx("block text-[10px] font-bold uppercase tracking-[0.3em]", light ? "text-white/50" : "text-muted")}>The Daily Star</span>
      <span className={cx("headline mt-1 flex items-center gap-1.5 text-[26px]", light ? "text-white" : "text-ink")}>
        <span className="text-brand">★</span>Stars Alumni
      </span>
    </Link>
  );
}

// ---------------- App shell with the "journey" rail ----------------


export function AppShell({ children }: { children: React.ReactNode }) {
  const { me } = useDb();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!me) router.replace("/");
  }, [me, router]);

  // close the mobile drawer whenever the route changes
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) { setLastPath(pathname); setOpen(false); }

  if (!me) return null;

  return (
    <div className="min-h-screen bg-[#f6f4f0] lg:pl-72">
      {/* mobile bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between bg-ink px-4 py-3 lg:hidden">
        <Wordmark />
        <button onClick={() => setOpen((o) => !o)} className="rounded-full border border-white/20 px-3 py-1 text-xs font-semibold text-white">{open ? "Close" : "Menu"}</button>
      </div>

      <aside className={cx("fixed inset-y-0 left-0 z-40 w-72 overflow-y-auto bg-ink text-white transition-transform lg:translate-x-0", open ? "translate-x-0" : "-translate-x-full")}>
        <div className="flex min-h-full flex-col px-5 py-6">
          <Wordmark />
          <MemberChip user={me} />
          {me.role === "alumni" && <JourneyNav user={me} pathname={pathname} />}
          <BottomLinks user={me} />
        </div>
      </aside>
      {open && <button aria-label="Close menu" onClick={() => setOpen(false)} className="fixed inset-0 z-30 bg-black/40 lg:hidden" />}

      <main className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-8">
        <Access user={me} pathname={pathname}>{children}</Access>
      </main>
      <SiteFooter />
    </div>
  );
}

function MemberChip({ user }: { user: User }) {
  const g = user.group ? GROUP_INFO[user.group] : null;
  return (
    <Link href={`/profile/${user.id}`} className="mt-7 flex items-center gap-3 rounded-2xl bg-white/[0.06] p-3 hover:bg-white/10">
      <div className="rounded-full p-0.5" style={{ background: g?.color ?? "#c4161c" }}>
        <Avatar name={user.role === "sponsor" ? user.org ?? user.name : user.name} group={user.group} size={40} />
      </div>
      <div className="min-w-0">
        <div className="truncate text-sm font-semibold">{user.role === "sponsor" ? user.org : user.name}</div>
        <div className="truncate text-xs text-white/50">{user.role === "alumni" ? `✓ Verified · ${g?.label}` : user.role === "editor" ? "Daily Star staff" : "Partner account"}</div>
      </div>
    </Link>
  );
}

function NavLink({ href, label, icon, active, color = "#c4161c", sub }: { href: string; label: string; icon: IconName; active: boolean; color?: string; sub?: string }) {
  return (
    <Link
      href={href}
      className={cx("group relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition", active ? "bg-white text-ink" : "text-white/75 hover:bg-white/[0.07] hover:text-white")}
    >
      <span className="flex h-7 w-7 items-center justify-center rounded-lg" style={{ background: active ? color : "rgba(255,255,255,0.06)", color: "white" }}>
        <Icon name={icon} size={15} />
      </span>
      <span className="min-w-0">
        <span className="block font-semibold leading-tight">{label}</span>
        {sub && <span className={cx("block truncate text-[11px] leading-tight", active ? "text-muted" : "text-white/40")}>{sub}</span>}
      </span>
    </Link>
  );
}

function JourneyNav({ user, pathname }: { user: User; pathname: string }) {
  const current = GROUP_ORDER.indexOf(user.group!);
  return (
    <nav className="mt-6 flex-1">
      <div className="space-y-1">
        <NavLink href="/home" label="Home" icon="home" active={pathname === "/home"} />
        <NavLink href="/wall" label="The Wall" icon="wall" active={pathname.startsWith("/wall")} sub="Members' board · post & reply" />
        <NavLink href="/school" label="My School" icon="tree" active={pathname.startsWith("/school")} sub="Your batch & school alumni tree" />
      </div>

      <div className="mb-3 mt-8 text-[10px] font-bold uppercase tracking-[0.25em] text-white/40">Your journey</div>
      <ol className="relative">
        <span className="absolute bottom-3 left-[9px] top-3 w-px bg-white/15" />
        {GROUP_ORDER.map((g, i) => {
          const info = GROUP_INFO[g];
          const state = i < current ? "done" : i === current ? "now" : "next";
          return (
            <li key={g} className="relative pb-4 pl-8 last:pb-0">
              <span
                className={cx("absolute left-0 top-0.5 flex h-[19px] w-[19px] items-center justify-center rounded-full text-[10px] font-bold", state === "next" && "border border-white/25 bg-ink")}
                style={state !== "next" ? { background: state === "now" ? info.color : "rgba(255,255,255,0.25)" } : undefined}
              >
                {state === "done" ? "✓" : state === "now" ? "★" : ""}
              </span>
              <div className={cx("flex items-baseline justify-between text-sm", state === "now" ? "font-bold text-white" : "text-white/45")}>
                <span>{info.label}</span>
                <span className="text-[11px] font-normal">{info.ages}</span>
              </div>
              {state === "now" && (
                <div className="mt-2 space-y-1">
                  {STAGE_NAV[g].map((n) => (
                    <NavLink key={n.href} href={n.href} label={n.label} icon={n.icon} sub={n.blurb} color={info.color} active={pathname.startsWith(n.href)} />
                  ))}
                </div>
              )}
              {state === "next" && <div className="text-[11px] text-white/30">Unlocks at {info.unlocks}</div>}
              {state === "done" && <div className="text-[11px] text-white/30">Completed</div>}
            </li>
          );
        })}
      </ol>
      {(user.group === "young" || user.group === "senior") && (
        <div className="mt-6 space-y-1">
          <NavLink href="/stars" label="Stars to Watch" icon="star" active={pathname.startsWith("/stars")} sub="Read the list · nominate" />
          {user.group === "senior" && <NavLink href="/voices" label="Stars Voices" icon="mic" active={pathname.startsWith("/voices")} sub="My column desk" />}
        </div>
      )}
    </nav>
  );
}


function BottomLinks({ user }: { user: User }) {
  const { logout } = useDb();
  const router = useRouter();
  return (
    <div className="mt-8 border-t border-white/10 pt-4 text-xs text-white/50">
      {user.role === "alumni" && <Link href={`/profile/${user.id}`} className="block py-1 hover:text-white">My profile</Link>}
      <button onClick={() => { logout(); router.replace("/"); }} className="block py-1 hover:text-white">Log out</button>
      <p className="mt-3 text-[10px] leading-relaxed text-white/30">Dummy platform · sample people and partners</p>
    </div>
  );
}

function Access({ user, pathname, children }: { user: User; pathname: string; children: React.ReactNode }) {

  const allowed = Object.entries(ROUTE_ACCESS).find(([href]) => pathname.startsWith(href))?.[1];
  if (allowed && user.role === "alumni" && !allowed.includes(user.group!)) {
    const target = allowed[0];
    const info = GROUP_INFO[target];
    const ahead = GROUP_ORDER.indexOf(target) > GROUP_ORDER.indexOf(user.group!);
    return (
      <Locked
        title={`Part of the ${info.label} stage`}
        body={ahead ? `This opens when you reach ${info.ages}. Your journey moves you up automatically.` : "You've moved past this stage — its features now live in your current stage."}
        color={info.color}
      />
    );
  }
  return <>{children}</>;
}

function Locked({ title, body, color = "#1a1a1a", href = "/home" }: { title: string; body: string; color?: string; href?: string }) {
  return (
    <div className="mx-auto mt-16 max-w-md rounded-3xl bg-white p-8 text-center ring-1 ring-black/5">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full text-white" style={{ background: color }}>🔒</div>
      <h1 className="headline mt-4 text-2xl">{title}</h1>
      <p className="mt-2 text-sm text-muted">{body}</p>
      <ButtonLink href={href} variant="outline" className="mt-6">Go back</ButtonLink>
    </div>
  );
}

// ---------------- Page header ----------------

export function PageHeader({ group, kicker, title, sub, partner }: { group?: Group; kicker?: string; title: string; sub?: string; partner?: React.ReactNode }) {
  const g = group ? GROUP_INFO[group] : null;
  return (
    <header className="mb-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: g?.color ?? "#c4161c" }}>{kicker ?? (g ? `${g.label} · ${g.ages}` : "")}</div>
          <h1 className="headline mt-1 text-3xl sm:text-4xl">{title}</h1>
          {sub && <p className="mt-1.5 max-w-xl text-sm text-muted">{sub}</p>}
        </div>
        {partner}
      </div>
      <div className="mt-5 h-1 w-16 rounded-full" style={{ background: g?.color ?? "#c4161c" }} />
    </header>
  );
}

// ---------------- Partner credits & cards (how sponsors appear) ----------------

/** “Presented by …” style credit. Shows nothing when the placement is unsold. */
export function Credit({ placementId, prefix = "Presented by", refKey, className, dark }: { placementId: string; prefix?: string; refKey?: string; className?: string; dark?: boolean }) {
  const { db, me } = useDb();
  const b = sponsorFor(db, placementId, me, refKey);
  if (!b) return null;
  const house = isHouse(b.org);
  return (
    <span className={cx("inline-flex items-center gap-2 rounded-full py-1 pl-1 pr-3 text-xs", dark ? "bg-white/10 text-white/80" : "bg-white text-muted ring-1 ring-black/[0.06]", className)}>
      <BrandMark org={b.org} size={20} className="rounded-full" />
      {prefix} <b className={dark ? "text-white" : "text-ink"}>{b.org}</b>
      <span className={cx("rounded-full px-1.5 py-px text-[9px] font-bold uppercase tracking-wider", dark ? "bg-white/15 text-white" : house ? "bg-brand/10 text-brand" : "bg-gold/20 text-[#8a6410]")}>{house ? "Daily Star" : "Partner"}</span>
    </span>
  );
}

/** A partner card with headline, text and an opt-in action. The Daily Star's own promotions are labelled as such. */
export function PartnerCard({ placementId, action, className, label }: { placementId: string; action?: React.ReactNode; className?: string; label?: string }) {
  const { db, me } = useDb();
  const b = sponsorFor(db, placementId, me);
  if (!b) return null;
  const brand = brandFor(b.org);
  const house = isHouse(b.org);
  return (
    <div className={cx("relative overflow-hidden rounded-2xl bg-white ring-1 ring-black/[0.06]", className)}>
      {b.image ? (
        <div className="relative aspect-[16/8]"><Image src={b.image} alt="" fill sizes="(max-width: 768px) 100vw, 480px" className="object-cover" /></div>
      ) : (
        <span className="absolute inset-x-0 top-0 h-1" style={{ background: brand?.color ?? "#e0a526" }} />
      )}
      <div className="p-5">
      <div className="flex items-center gap-2.5">
        <BrandMark org={b.org} size={32} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-bold">{b.org}</div>
          <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: brand?.color ?? "#8a6410" }}>{label ?? (house ? "From The Daily Star" : "Partner")}</div>
        </div>
      </div>
      <div className="headline mt-3 text-xl leading-snug">{b.headline}</div>
      <p className="mt-1 text-sm text-ink/75">{b.body}</p>
      {action && <div className="mt-4">{action}</div>}
      </div>
    </div>
  );
}

// ---------------- The Star card (verified award as a collectible) ----------------

export function StarCard({ user, compact }: { user: User; compact?: boolean }) {
  const { db } = useDb();
  const a = awardFor(db, user);
  const g = GROUP_INFO[user.group ?? "young"];
  if (!a) return null;
  return (
    <div className="relative overflow-hidden rounded-3xl bg-ink p-6 text-white shadow-xl" style={{ backgroundImage: `radial-gradient(circle at 100% 0%, ${g.color}55, transparent 55%), radial-gradient(circle at 0% 100%, #e0a52633, transparent 50%)` }}>
      <div className="pointer-events-none absolute -right-8 -top-10 text-[160px] leading-none text-white/[0.04]">★</div>
      <div className="flex items-start justify-between">
        <div className="text-[10px] font-bold uppercase tracking-[0.25em] text-gold">★ Verified winner</div>
        <span className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider" style={{ background: g.color }}>{g.label}</span>
      </div>
      <div className="headline mt-6 text-3xl">{a.name}</div>
      <div className="mt-1 text-sm text-white/70">{a.level} {a.year} · {a.board}</div>
      <div className="mt-3 text-sm font-semibold text-gold">{a.distinction}</div>
      {!compact && (
        <div className="mt-6 flex items-end justify-between">
          <div>
            <div className="text-[10px] uppercase tracking-widest text-white/40">Certificate</div>
            <div className="font-mono text-sm">{a.code}</div>
          </div>
          <div className="rounded-lg bg-white p-1"><FakeQR seed={a.code} size={56} /></div>
        </div>
      )}
    </div>
  );
}

// ---------------- Public pages (verify, guardian) ----------------

export function PublicFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-black/[0.06] bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-4">
          <Wordmark light={false} />
          <Link href="/" className="text-sm font-semibold text-muted hover:text-brand">Member sign-in</Link>
        </div>
      </header>
      <main className="mx-auto max-w-xl px-5 py-10">{children}</main>
      <SiteFooter />
    </div>
  );
}
