"use client";

import { OfferCard } from "@/components/offers";
import Link from "next/link";
import { EventList, useRsvp } from "@/components/members";
import { Credit, PageHeader } from "@/components/shell";
import { Avatar, Box, Button, Verified } from "@/components/ui";
import { useDb } from "@/lib/db";

export default function CirclePage() {
  const { db, me, updateMe } = useDb();
  const u = me!;
  const rsvp = useRsvp(u);
  const members = db.users.filter((x) => x.role === "alumni" && x.circle);

  return (
    <>
      <PageHeader group="senior" kicker="Invitation only · 35+" title="Stars Circle" sub="A small, private network of senior winners: off-the-record dinners and roundtables in Dhaka, London and Toronto." partner={<Credit placementId="circle-partner" prefix="Hosted by" />} />

      {!u.circle ? (
        <div className="rounded-3xl bg-senior p-8 text-white">
          <div className="headline text-3xl">You’re invited to the Circle</div>
          <p className="mt-2 max-w-lg text-white/75">Membership is free for verified winners aged 35+. Your profile is visible only to other Circle members.</p>
          <Button className="mt-5" onClick={() => updateMe({ circle: true })}>Join the Circle</Button>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <section>
            <h2 className="headline mb-3 text-2xl">Upcoming</h2>
            <EventList db={db} u={u} kinds={["Circle dinner"]} onToggle={rsvp} />
            <h2 className="headline mb-3 mt-10 text-2xl">Reunions</h2>
            <EventList db={db} u={u} kinds={["Reunion", "Meetup"]} onToggle={rsvp} />
          </section>
          <aside className="space-y-4">
            <OfferCard offerId="pb-priority" />
            <Box title={`Members · ${members.length + 140}`}>
              <ul className="space-y-3">
                {members.map((x) => (
                  <li key={x.id} className="flex items-center gap-3">
                    <Avatar name={x.name} group="senior" size={36} />
                    <div className="min-w-0">
                      <Link href={`/profile/${x.id}`} className="flex items-center gap-1 text-sm font-semibold hover:text-brand">{x.name} <Verified /></Link>
                      <div className="truncate text-xs text-muted">{x.headline}</div>
                    </div>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-muted">and about 140 more</p>
            </Box>
          </aside>
        </div>
      )}
    </>
  );
}
