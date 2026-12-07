"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { SiteFooter, Wordmark } from "@/components/shell";
import { Button, Field, Notice, inputCls } from "@/components/ui";
import { DEMO_ACCOUNTS, DEMO_PASSWORD, GROUP_INFO, GROUP_ORDER, homeFor } from "@/lib/config";
import { useDb } from "@/lib/db";

export default function Landing() {
  const { me, login } = useDb();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (me) router.replace(homeFor(me));
  }, [me, router]);

  const submit = (em = email, pw = password) => {
    const u = login(em, pw);
    if (!u) setError("Email or password is not correct.");
  };

  return (
    <div className="flex min-h-screen flex-col">
    <div className="grid flex-1 lg:grid-cols-[1.1fr_1fr]">
      {/* Story side */}
      <section className="relative flex flex-col justify-between overflow-hidden bg-ink px-8 py-10 text-white sm:px-14">
        <div className="pointer-events-none absolute -right-24 -top-24 text-[420px] leading-none text-white/[0.03]">★</div>
        <Wordmark />
        <div className="relative my-14">
          <h1 className="headline max-w-lg text-4xl leading-[1.1] sm:text-5xl">Your award was the beginning.</h1>
          <p className="mt-4 max-w-md text-white/60">One verified network for 25 years of O &amp; A Level award winners — from the day of the ceremony to the day you fund the next generation.</p>

          <ol className="mt-10 grid max-w-xl grid-cols-4 gap-2">
            {GROUP_ORDER.map((g, i) => {
              const info = GROUP_INFO[g];
              return (
                <li key={g} className="relative">
                  <div className="h-1.5 rounded-full" style={{ background: info.color, opacity: 0.55 + i * 0.15 }} />
                  <div className="mt-3 text-[10px] font-bold uppercase tracking-widest" style={{ color: info.color }}>{info.theme}</div>
                  <div className="mt-1 text-sm font-semibold">{info.label}</div>
                  <div className="text-xs text-white/40">{info.ages}</div>
                </li>
              );
            })}
          </ol>
          <p className="mt-6 max-w-xl text-sm text-white/50">Senior alumni mentor, judge and fund the young — young alumni grow the platform and become the next Stars.</p>
        </div>
        <p className="text-xs text-white/35">Under-18s private by default with guardian consent · partner contact is opt-in · partners never see member data.</p>
      </section>

      {/* Sign-in side */}
      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <h2 className="headline text-3xl">Sign in</h2>
          <p className="mt-1 text-sm text-muted">For verified O &amp; A Level award winners.</p>
          <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="mt-6 space-y-4">
            <Field label="Email"><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} autoComplete="username" /></Field>
            <Field label="Password"><input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} autoComplete="current-password" /></Field>
            {error && <Notice tone="error">{error}</Notice>}
            <Button type="submit" variant="dark" className="w-full">Sign in</Button>
          </form>

          <div className="mt-6 rounded-2xl bg-white p-4 ring-1 ring-black/5">
            <div className="text-sm font-semibold">Won an O or A Level award?</div>
            <p className="text-xs text-muted">Join with the number on your certificate.</p>
            <Link href="/register" className="mt-3 inline-flex rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark">Claim my award →</Link>
          </div>

          <div className="mt-8">
            <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted">Try a demo account</div>
            <p className="text-xs text-muted">Password <code className="font-mono">{DEMO_PASSWORD}</code> · one click signs you in</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map((a) => (
                <button
                  key={a.email}
                  onClick={() => { setEmail(a.email); setPassword(DEMO_PASSWORD); submit(a.email, DEMO_PASSWORD); }}
                  className="rounded-xl bg-white p-3 text-left ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-md"
                  style={{ borderLeft: `4px solid ${a.group ? GROUP_INFO[a.group].color : "#1a1a1a"}` }}
                >
                  <div className="truncate text-sm font-semibold">{a.who}</div>
                  <div className="truncate text-[11px] text-muted">{a.what}</div>
                </button>
              ))}
            </div>
          </div>
          <p className="mt-8 text-center text-xs text-muted"><Link href="/verify" className="underline">Verify a certificate</Link> (for universities &amp; employers)</p>
        </div>
      </section>
    </div>
      <SiteFooter className="bg-white" />
    </div>
  );
}
