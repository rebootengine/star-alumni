"use client";

import { OfferCard } from "@/components/offers";
import { useState } from "react";
import { Credit, PageHeader } from "@/components/shell";
import { Box, Button, Notice, cx } from "@/components/ui";
import { CEREMONY } from "@/lib/seed";

export default function CeremonyPage() {
  const [album, setAlbum] = useState(false);
  const [photo, setPhoto] = useState<number | null>(null);

  return (
    <>
      <PageHeader group="junior" title={CEREMONY.title} sub={CEREMONY.date} partner={<Credit placementId="cert-title" prefix="Ceremony partner:" />} />

      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <div className="space-y-4">
          {/* ticket */}
          <div className="relative overflow-hidden rounded-3xl bg-junior p-6 text-white">
            <div className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/60">Your seat</div>
            <div className="headline mt-2 text-3xl leading-tight">{CEREMONY.seat}</div>
            <div className="mt-3 text-sm text-white/80">{CEREMONY.arrive}</div>
            <div className="absolute -bottom-3 left-0 right-0 flex justify-between px-4">
              {Array.from({ length: 12 }, (_, i) => <span key={i} className="h-6 w-6 rounded-full bg-[#f6f4f0]" />)}
            </div>
          </div>
          <Box title="Running order">
            <ol className="space-y-0.5">
              {CEREMONY.order.map((r) => (
                <li key={r.time} className={cx("flex gap-3 rounded-xl px-2 py-1.5 text-sm", r.you && "bg-amber-50 font-bold")}>
                  <span className="w-11 shrink-0 font-mono text-xs text-muted">{r.time}</span>
                  <span>{r.item}{r.you && " ← you"}</span>
                </li>
              ))}
            </ol>
          </Box>
          <OfferCard offerId="ds-epaper" />
        </div>

        <Box title={`Photos · Scholastica · ${CEREMONY.album}`}>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {Array.from({ length: 12 }, (_, i) => (
              <button key={i} onClick={() => setPhoto(i)} aria-label={`Photo ${i + 1}`} className={cx("aspect-square rounded-xl transition hover:opacity-80", photo === i && "ring-4 ring-junior")} style={{ background: `linear-gradient(${120 + i * 17}deg, hsl(${205 + i * 5} 35% ${72 - (i % 4) * 5}%), hsl(${220 + i * 3} 30% 88%))` }} />
            ))}
          </div>
          <p className="mt-3 text-xs text-muted">Sorted by school and batch · no face recognition</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button variant="dark" onClick={() => setAlbum(true)}>Download batch album</Button>
            {photo !== null && <span className="text-xs text-muted">Photo {photo + 1} of {CEREMONY.album} selected</span>}
          </div>
          {album && <Notice tone="ok" className="mt-3">Album link sent to your email (demo).</Notice>}
        </Box>
      </div>
    </>
  );
}
