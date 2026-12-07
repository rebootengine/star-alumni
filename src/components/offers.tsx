"use client";

import Image from "next/image";
import { useState } from "react";
import { brandFor, isHouse } from "@/lib/config";
import { uid, useDb } from "@/lib/db";
import { PARTNER_OFFERS } from "@/lib/seed";
import { BrandMark, Button, cx } from "./ui";

/**
 * A partner offer shown in context (Wall, Ceremony, Opportunities…).
 * Renders nothing if the offer isn't meant for the viewer's stage. Under-18s only ever see
 * education offers that need no contact details. Contact offers ask before sharing anything.
 */
export function OfferCard({ offerId, className, compact }: { offerId: string; className?: string; compact?: boolean }) {
  const { db, me, update } = useDb();
  const [asking, setAsking] = useState(false);
  const [done, setDone] = useState(false);
  const o = PARTNER_OFFERS.find((x) => x.id === offerId);
  if (!o || !me || me.role !== "alumni" || !me.group) return null;
  if (!o.stages.includes(me.group)) return null;
  if (me.group === "junior" && (!o.education || o.shares)) return null;

  const brand = brandFor(o.org);
  const color = brand?.color ?? "#8a6410";
  const taken = done || db.leads.some((l) => l.offerId === o.id && l.userId === me.id);
  const take = () => {
    if (o.shares) update((d) => ({ ...d, leads: [...d.leads, { id: uid(), org: o.org, offerId: o.id, userId: me.id, at: new Date().toISOString() }] }));
    setDone(true);
    setAsking(false);
  };

  return (
    <div className={cx("overflow-hidden rounded-2xl bg-white ring-1 ring-black/[0.06]", className)}>
      {o.image && !compact && (
        <div className="relative aspect-[16/8]">
          <Image src={o.image} alt="" fill sizes="(max-width: 768px) 100vw, 400px" className="object-cover" />
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider" style={{ color }}>{isHouse(o.org) ? "From The Daily Star" : "Partner offer"}</span>
        </div>
      )}
      <div className="p-4">
        <div className="flex items-center gap-2">
          <BrandMark org={o.org} size={24} />
          <span className="text-xs font-bold">{o.org}</span>
          {compact && <span className="ml-auto text-[9px] font-bold uppercase tracking-wider" style={{ color }}>{isHouse(o.org) ? "Daily Star" : "Partner"}</span>}
        </div>
        <div className="headline mt-2 text-lg leading-snug">{o.title}</div>
        <p className="mt-1 text-sm text-ink/70">{o.body}</p>
        <div className="mt-3">
          {taken ? (
            <span className="text-sm font-semibold text-emerald-700">✓ {o.shares ? `${o.org} will contact you` : "Done — check your email"}</span>
          ) : asking ? (
            <div className="rounded-xl bg-[#faf8f4] p-3 text-sm">
              Share <b>{o.shares}</b> with {o.org}? Nothing else — not your results, school or age.
              <div className="mt-2 flex gap-2">
                <Button size="sm" onClick={take}>Yes, share</Button>
                <Button size="sm" variant="ghost" onClick={() => setAsking(false)}>Cancel</Button>
              </div>
            </div>
          ) : (
            <button onClick={() => (o.shares ? setAsking(true) : take())} className="rounded-full px-4 py-1.5 text-sm font-semibold text-white" style={{ background: color }}>{o.cta}</button>
          )}
        </div>
      </div>
    </div>
  );
}
