"use client";

import { useState } from "react";
import { PublicFrame } from "@/components/shell";
import { Button, ButtonLink, Notice, Toggle } from "@/components/ui";
import { useDb } from "@/lib/db";

/** Opened from the SMS link sent to a guardian. No login needed: the link itself is the key. */
export function GuardianView({ id }: { id: string }) {
  const { ready, db, update } = useDb();
  const child = db.users.find((u) => u.id === id && u.group === "junior");
  const [shareLink, setShareLink] = useState<boolean | null>(null);
  const [offers, setOffers] = useState<boolean | null>(null);
  const [saved, setSaved] = useState(false);

  if (!ready) return null;
  if (!child?.guardian) return <PublicFrame><Notice tone="error">This link is not valid or has expired.</Notice></PublicFrame>;

  const g = child.guardian;
  const s = shareLink ?? g.shareLink;
  const o = offers ?? g.offers;

  const save = () => {
    update((d) => ({ ...d, users: d.users.map((u) => (u.id === id ? { ...u, guardian: { ...g, requested: true, approved: true, shareLink: s, offers: o } } : u)) }));
    setSaved(true);
  };

  return (
    <PublicFrame>
      <p className="mb-3 text-center text-xs text-muted">Opened from a link sent by SMS to {g.phone}</p>
      <div className="rounded-3xl border-t-4 border-junior bg-white p-6 shadow-lg ring-1 ring-black/5">
        <div className="text-xs font-bold uppercase tracking-wider text-junior">Guardian approval</div>
        <h1 className="headline mt-1 text-2xl">{child.name} won an O &amp; A Level award</h1>
        <p className="mt-2 text-sm text-muted">
          {child.name.split(" ")[0]} is under 18, so their profile is private. Choose what they may do on the platform. You can change this at any time from the same link.
        </p>
        <div className="mt-4 divide-y divide-black/5 border-y border-black/5">
          <Toggle on={s} onChange={setShareLink} label="Share a verification link" hint="Lets them send proof of the award to universities." />
          <Toggle on={o} onChange={setOffers} label="Receive scholarship offers" hint="Offers arrive inside the app. Universities never see phone numbers or email." />
        </div>
        <div className="mt-4 rounded-2xl bg-[#faf8f4] p-3 text-xs text-ink/80">
          <b>Always off for under-18s:</b> a public profile, search by employers, contact from the partner bank, ads other than from education partners, and any marketing. Sponsors never see your child&apos;s data.
        </div>
        {saved ? (
          <div className="mt-4 space-y-3">
            <Notice tone="ok">✓ Saved. {child.name.split(" ")[0]} has been told.</Notice>
            <ButtonLink href="/award" variant="outline">Demo: back to {child.name.split(" ")[0]}&apos;s award page</ButtonLink>
          </div>
        ) : (
          <Button className="mt-4 w-full" onClick={save}>Save my choices</Button>
        )}
      </div>
    </PublicFrame>
  );
}
