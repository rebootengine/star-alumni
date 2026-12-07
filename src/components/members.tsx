"use client";

import Link from "next/link";
import { Avatar, Box, Button, cx } from "@/components/ui";
import { useDb, userById } from "@/lib/db";
import type { DB, User } from "@/lib/types";

export function MentorInbox({ u }: { u: User }) {
  const { db, update } = useDb();
  const reqs = db.mentorRequests.filter((r) => r.toId === u.id);
  const set = (id: string, status: "accepted" | "declined") =>
    update((d) => ({ ...d, mentorRequests: d.mentorRequests.map((r) => (r.id === id ? { ...r, status } : r)) }));
  return (
    <Box title={`Mentoring requests · ${reqs.filter((r) => r.status === "pending").length} waiting`}>
      {reqs.length === 0 && <p className="text-sm text-muted">No requests yet.</p>}
      <ul className="space-y-3">
        {reqs.map((r) => {
          const from = userById(db, r.fromId);
          return (
            <li key={r.id} className="rounded-2xl bg-[#faf8f4] p-3">
              <div className="flex items-center gap-2">
                <Avatar name={from?.name ?? "?"} group={from?.group} size={32} />
                <div className="min-w-0">
                  <Link href={`/profile/${r.fromId}`} className="text-sm font-semibold hover:text-brand">{from?.name}</Link>
                  <div className="truncate text-xs text-muted">{from?.headline}</div>
                </div>
              </div>
              <p className="mt-2 text-sm italic">“{r.message}”</p>
              {r.status === "pending" ? (
                <div className="mt-2 flex gap-2">
                  <Button size="sm" variant="dark" onClick={() => set(r.id, "accepted")}>Accept</Button>
                  <Button size="sm" variant="ghost" onClick={() => set(r.id, "declined")}>Not now</Button>
                </div>
              ) : <div className={cx("mt-2 text-xs font-bold", r.status === "accepted" ? "text-emerald-700" : "text-muted")}>{r.status === "accepted" ? "✓ Accepted" : "Declined"}</div>}
            </li>
          );
        })}
      </ul>
    </Box>
  );
}

export function EventList({ db, u, kinds, onToggle }: { db: DB; u: User; kinds: string[]; onToggle: (id: string) => void }) {
  const events = db.events.filter((e) => kinds.includes(e.kind) && (!e.onlyFor || (u.group && e.onlyFor.includes(u.group))));
  return (
    <ul className="space-y-3">
      {events.map((e) => {
        const going = e.going.includes(u.id);
        const count = e.baseGoing + e.going.length;
        const full = !!e.capacity && count >= e.capacity && !going;
        const d = new Date(e.date);
        return (
          <li key={e.id} className="flex items-center gap-4 rounded-2xl bg-white p-4 ring-1 ring-black/5">
            <div className="w-14 shrink-0 rounded-xl bg-ink py-2 text-center text-white">
              <div className="text-[10px] uppercase">{d.toLocaleDateString("en-GB", { month: "short" })}</div>
              <div className="headline text-xl leading-none">{d.getDate()}</div>
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-semibold">{e.title}</div>
              <div className="text-xs text-muted">{e.place} · {count}{e.capacity ? ` of ${e.capacity}` : ""} going</div>
              <div className="mt-0.5 text-xs text-ink/70">{e.description}</div>
            </div>
            <Button size="sm" variant={going ? "done" : "outline"} disabled={full} onClick={() => onToggle(e.id)}>{going ? "✓ Going" : full ? "Full" : "RSVP"}</Button>
          </li>
        );
      })}
    </ul>
  );
}

export function useRsvp(u: User) {
  const { update } = useDb();
  return (id: string) =>
    update((d) => ({ ...d, events: d.events.map((e) => (e.id === id ? { ...e, going: e.going.includes(u.id) ? e.going.filter((x) => x !== u.id) : [...e.going, u.id] } : e)) }));
}

