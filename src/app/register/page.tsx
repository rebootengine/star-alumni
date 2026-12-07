"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SiteFooter, Wordmark } from "@/components/shell";
import { Button, Field, GroupBadge, Notice, cx, inputCls } from "@/components/ui";
import { GROUP_INFO, STAGE_NAV, groupFromDob } from "@/lib/config";
import { uid, useDb } from "@/lib/db";
import type { AwardRecord, Group } from "@/lib/types";

const norm = (s: string) => s.toLowerCase().replace(/^dr\.?\s*/, "").replace(/[^a-z ]/g, "").replace(/\s+/g, " ").trim();
type Step = "find" | "details" | "done" | "manual" | "manualSent";

export default function RegisterPage() {
  const { db, register, update, me } = useDb();
  const router = useRouter();
  const [step, setStep] = useState<Step>("find");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [level, setLevel] = useState("O Level");
  const [year, setYear] = useState("");
  const [error, setError] = useState("");
  const [award, setAward] = useState<AwardRecord | null>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [dob, setDob] = useState("");
  const [city, setCity] = useState("");
  const [headline, setHeadline] = useState("");
  const [guardianPhone, setGuardianPhone] = useState("");
  const [agree, setAgree] = useState(false);
  const [newGroup, setNewGroup] = useState<Group | null>(null);

  const unclaimed = db.awards.filter((a) => !a.claimedBy);
  const group = dob ? groupFromDob(dob) : null;
  const ageAtAward = dob && award ? award.year - new Date(dob).getFullYear() : null;
  const implausible = ageAtAward !== null && (ageAtAward < 13 || ageAtAward > 21);
  const stepIdx = step === "details" ? 1 : step === "done" ? 2 : 0;

  const find = (e: React.FormEvent) => {
    e.preventDefault();
    const rec = db.awards.find((a) => a.code.toUpperCase() === code.trim().toUpperCase());
    if (!rec || norm(rec.name) !== norm(name) || rec.level !== level || String(rec.year) !== year.trim()) {
      return setError("We couldn't match these details to an award in our records. Check the certificate number and your name exactly as printed, or ask for a manual check.");
    }
    if (rec.claimedBy) return setError("This award has already been claimed. If this is you, ask for a manual check.");
    setError("");
    setAward(rec);
    setStep("details");
  };

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    if (!award || !group) return;
    if (db.users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) return setError("An account with this email already exists.");
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    if (implausible) return setError("Your date of birth doesn't match the award year.");
    if (group === "junior" && !guardianPhone.trim()) return setError("Members under 18 need a guardian's mobile number.");
    setError("");
    const u = register({ award, email, password, dob, city, headline, guardianPhone });
    setNewGroup(u.group!);
    setStep("done");
  };

  return (
    <div className="min-h-screen">
      <div className="bg-ink px-6 py-5"><div className="mx-auto max-w-4xl"><Wordmark /></div></div>
      <div className="mx-auto max-w-4xl px-6 py-10">
        <h1 className="headline text-3xl sm:text-4xl">Claim your award</h1>
        <p className="mt-1 text-sm text-muted">Membership is only for verified O &amp; A Level award winners. We check your details against 25 years of award records.</p>

        <ol className="mt-6 mb-8 flex gap-2">
          {["Find your award", "Your account", "Welcome"].map((s, i) => (
            <li key={s} className={cx("flex-1 rounded-full px-3 py-1.5 text-center text-xs font-semibold", i <= stepIdx ? "bg-ink text-white" : "bg-white text-muted ring-1 ring-black/5")}>{i + 1}. {s}</li>
          ))}
        </ol>

        {me && step === "find" && <Notice tone="warn" className="mb-6">You are signed in as {me.name}. Sign out first to register someone else.</Notice>}

        {step === "find" && (
          <div className="grid gap-8 md:grid-cols-[1fr_280px]">
            <form onSubmit={find} className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-black/5">
              <Field label="Certificate number" hint="Printed at the bottom of your certificate">
                <input value={code} onChange={(e) => setCode(e.target.value)} required className={cx(inputCls, "font-mono uppercase tracking-wider")} placeholder="DS__-____" />
              </Field>
              <Field label="Full name as on the certificate"><input value={name} onChange={(e) => setName(e.target.value)} required className={inputCls} /></Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Award">
                  <select value={level} onChange={(e) => setLevel(e.target.value)} className={inputCls}><option>O Level</option><option>A Level</option></select>
                </Field>
                <Field label="Year"><input value={year} onChange={(e) => setYear(e.target.value)} required inputMode="numeric" maxLength={4} className={inputCls} placeholder="2024" /></Field>
              </div>
              {error && <Notice tone="error">{error}</Notice>}
              <div className="flex flex-wrap items-center gap-3">
                <Button type="submit">Find my award</Button>
                <button type="button" onClick={() => setStep("manual")} className="text-sm font-semibold text-muted underline hover:text-brand">Older award? Ask for a manual check</button>
              </div>
            </form>
            <aside className="rounded-3xl bg-white/60 p-5 text-sm ring-1 ring-black/5">
              <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand">Demo · unclaimed awards</div>
              <ul className="mt-3 space-y-1">
                {unclaimed.map((a) => (
                  <li key={a.code}>
                    <button onClick={() => { setCode(a.code); setName(a.name); setLevel(a.level); setYear(String(a.year)); setError(""); }} className="w-full rounded-xl px-2 py-2 text-left hover:bg-white">
                      <span className="block font-semibold">{a.name}</span>
                      <span className="block font-mono text-xs text-muted">{a.code} · {a.level} {a.year}</span>
                    </button>
                  </li>
                ))}
                {unclaimed.length === 0 && <li className="text-xs text-muted">All claimed. Reset the demo from the sign-in page.</li>}
              </ul>
            </aside>
          </div>
        )}

        {step === "details" && award && (
          <div className="grid gap-8 md:grid-cols-[1fr_300px]">
            <form onSubmit={create} className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-black/5">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Email"><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} /></Field>
                <Field label="Password" hint="At least 8 characters"><input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} /></Field>
                <Field label="Date of birth" hint="Sets your stage. Never shown."><input type="date" required value={dob} onChange={(e) => setDob(e.target.value)} className={inputCls} /></Field>
                <Field label="City"><input value={city} onChange={(e) => setCity(e.target.value)} className={inputCls} placeholder="Dhaka" /></Field>
              </div>
              <Field label="What do you do now?" hint="e.g. Medical student · King's College London"><input value={headline} onChange={(e) => setHeadline(e.target.value)} className={inputCls} /></Field>
              {group && <div className="text-sm">You will join as <GroupBadge group={group} /> <span className="text-muted">({GROUP_INFO[group].ages})</span></div>}
              {implausible && <Notice tone="warn">That date of birth would make you {ageAtAward} at the time of the award.</Notice>}
              {group === "junior" && (
                <div className="space-y-3 rounded-2xl bg-amber-50 p-4 ring-1 ring-amber-200">
                  <div className="text-sm font-semibold">You are under 18</div>
                  <p className="text-xs text-amber-900">Your profile stays private. Sharing your certificate and receiving scholarship offers need your guardian&apos;s approval — we send them a link by SMS.</p>
                  <Field label="Guardian's mobile number"><input value={guardianPhone} onChange={(e) => setGuardianPhone(e.target.value)} className={inputCls} placeholder="+880 1…" /></Field>
                </div>
              )}
              <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1" />
                <span>I agree to the privacy terms. Partners can contact me only if I opt in.</span>
              </label>
              {error && <Notice tone="error">{error}</Notice>}
              <div className="flex gap-3">
                <Button type="submit" disabled={!agree}>Create my account</Button>
                <Button variant="ghost" onClick={() => setStep("find")}>Back</Button>
              </div>
            </form>
            <aside className="rounded-3xl bg-ink p-6 text-white">
              <div className="text-[10px] font-bold uppercase tracking-[0.25em] text-emerald-400">✓ Award found</div>
              <div className="headline mt-4 text-2xl">{award.name}</div>
              <div className="mt-1 text-sm text-white/60">{award.level} {award.year} · {award.board}</div>
              <div className="mt-3 text-sm font-semibold text-gold">{award.distinction}</div>
              <div className="mt-1 text-xs text-white/50">{award.school}</div>
              <div className="mt-5 font-mono text-xs text-white/40">{award.code}</div>
            </aside>
          </div>
        )}

        {step === "done" && newGroup && (
          <div className="mx-auto max-w-xl rounded-3xl bg-white p-8 text-center ring-1 ring-black/5">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-2xl text-white">✓</div>
            <h2 className="headline mt-4 text-3xl">Welcome, {award?.name.split(" ")[0]}</h2>
            <p className="mt-2 text-muted">Your award is verified. You start your journey as <GroupBadge group={newGroup} />.</p>
            <div className="mt-6 grid gap-2 text-left sm:grid-cols-3">
              {STAGE_NAV[newGroup].map((n) => (
                <div key={n.href} className="rounded-2xl p-3" style={{ background: GROUP_INFO[newGroup].soft }}>
                  <div className="text-sm font-semibold" style={{ color: GROUP_INFO[newGroup].color }}>{n.label}</div>
                  <div className="text-xs text-muted">{n.blurb}</div>
                </div>
              ))}
            </div>
            <Button className="mt-6" onClick={() => router.push("/home")}>Enter the platform</Button>
          </div>
        )}

        {step === "manual" && (
          <ManualCheck
            prefill={{ name, level, year }}
            onBack={() => setStep("find")}
            onSubmit={(v) => {
              update((d) => ({ ...d, verifications: [{ id: uid(), ...v, status: "pending", createdAt: new Date().toISOString() }, ...d.verifications] }));
              setStep("manualSent");
            }}
          />
        )}

        {step === "manualSent" && (
          <div className="mx-auto max-w-xl rounded-3xl bg-white p-8 text-center ring-1 ring-black/5">
            <h2 className="headline text-3xl">Request received</h2>
            <p className="mt-2 text-muted">The Alumni Desk checks older awards against the archive and school records, usually within 3 working days, then emails you a link to finish.</p>
            <Link href="/" className="mt-6 inline-block text-sm font-semibold text-brand">Back to sign in</Link>
          </div>
        )}

        {step !== "done" && <p className="mt-8 text-center text-sm text-muted">Already a member? <Link href="/" className="font-semibold text-brand">Sign in</Link></p>}
      </div>
      <SiteFooter />
    </div>
  );
}

function ManualCheck({ prefill, onSubmit, onBack }: {
  prefill: { name: string; level: string; year: string };
  onSubmit: (v: { name: string; email: string; level: string; year: number; school: string; note: string }) => void;
  onBack: () => void;
}) {
  const [v, setV] = useState({ name: prefill.name, email: "", level: prefill.level, year: prefill.year, school: "", note: "" });
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setV({ ...v, [k]: e.target.value });
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit({ ...v, year: Number(v.year) }); }} className="mx-auto max-w-2xl space-y-4 rounded-3xl bg-white p-6 ring-1 ring-black/5">
      <h2 className="headline text-2xl">Manual verification</h2>
      <p className="text-sm text-muted">For awards before digital records, or if your name has changed.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name"><input required value={v.name} onChange={set("name")} className={inputCls} /></Field>
        <Field label="Email"><input required type="email" value={v.email} onChange={set("email")} className={inputCls} /></Field>
        <Field label="Award"><select value={v.level} onChange={set("level")} className={inputCls}><option>O Level</option><option>A Level</option></select></Field>
        <Field label="Year"><input required value={v.year} onChange={set("year")} className={inputCls} /></Field>
      </div>
      <Field label="School at the time"><input required value={v.school} onChange={set("school")} className={inputCls} /></Field>
      <Field label="Evidence" hint="Photo of the certificate or the newspaper list (demo: not uploaded)"><input type="file" accept="image/*,.pdf" className="text-sm" /></Field>
      <Field label="Anything we should know?"><textarea rows={3} value={v.note} onChange={set("note")} className={inputCls} /></Field>
      <div className="flex gap-3">
        <Button type="submit">Send for checking</Button>
        <Button variant="ghost" onClick={onBack}>Back</Button>
      </div>
    </form>
  );
}
