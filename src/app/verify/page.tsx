"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { PublicFrame } from "@/components/shell";
import { Button, Field, inputCls } from "@/components/ui";

export default function VerifyLookup() {
  const router = useRouter();
  const [code, setCode] = useState("");
  return (
    <PublicFrame>
      <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand">For universities &amp; employers</div>
      <h1 className="headline mt-1 text-3xl">Verify a certificate</h1>
      <p className="mb-6 mt-2 text-sm text-muted">Enter the certificate number from an applicant&apos;s certificate or credential link. Only details the holder has chosen to share are shown.</p>
      <form onSubmit={(e) => { e.preventDefault(); if (code.trim()) router.push(`/verify/${encodeURIComponent(code.trim().toUpperCase())}`); }} className="flex items-end gap-3">
        <div className="flex-1">
          <Field label="Certificate number" hint="Try 7KQ2-M9 (shared), DS26-0814 (under 18, private until guardian approves)">
            <input value={code} onChange={(e) => setCode(e.target.value)} className={`${inputCls} font-mono uppercase tracking-wider`} placeholder="DS__-____" />
          </Field>
        </div>
        <Button type="submit" variant="dark" className="mb-6">Verify</Button>
      </form>
    </PublicFrame>
  );
}
