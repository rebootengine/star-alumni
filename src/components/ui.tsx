import Image from "next/image";
import Link from "next/link";
import { brandFor, GROUP_INFO } from "@/lib/config";
import { initials } from "@/lib/db";
import { photoFor } from "@/lib/photos";
import type { Group, User } from "@/lib/types";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

type BtnVariant = "primary" | "dark" | "outline" | "ghost" | "done";
const BTN: Record<BtnVariant, string> = {
  primary: "bg-brand text-white hover:bg-brand-dark",
  dark: "bg-ink text-white hover:bg-black",
  outline: "border border-ink/80 text-ink hover:bg-ink hover:text-white",
  ghost: "text-muted hover:text-ink",
  done: "bg-emerald-50 text-emerald-700",
};

export function Button({
  children, onClick, variant = "primary", disabled, className, type = "button", size = "md",
}: {
  children: React.ReactNode; onClick?: () => void; variant?: BtnVariant; disabled?: boolean; className?: string; type?: "button" | "submit"; size?: "sm" | "md";
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cx(
        "inline-flex items-center justify-center gap-1.5 font-semibold transition disabled:cursor-not-allowed disabled:opacity-40",
        size === "sm" ? "rounded-full px-3 py-1 text-xs" : "rounded-full px-4 py-2 text-sm",
        BTN[variant],
        className,
      )}
    >
      {children}
    </button>
  );
}

export function ButtonLink({ href, children, variant = "primary", className, size = "md" }: { href: string; children: React.ReactNode; variant?: BtnVariant; className?: string; size?: "sm" | "md" }) {
  return (
    <Link href={href} className={cx("inline-flex items-center justify-center gap-1.5 font-semibold transition", size === "sm" ? "rounded-full px-3 py-1 text-xs" : "rounded-full px-4 py-2 text-sm", BTN[variant], className)}>
      {children}
    </Link>
  );
}

/** Daily Star–style section heading: red label bar, serif title, rule. */
export function SectionHead({ title, href, more = "More", kicker }: { title: string; href?: string; more?: string; kicker?: string }) {
  return (
    <div className="mb-4 flex items-end justify-between border-b-2 border-ink pb-1.5">
      <div>
        {kicker && <div className="text-[11px] font-bold uppercase tracking-wider text-brand">{kicker}</div>}
        <h2 className="headline text-xl">{title}</h2>
      </div>
      {href && <Link href={href} className="text-xs font-semibold text-muted hover:text-brand">{more} →</Link>}
    </div>
  );
}

export function PageTitle({ kicker, title, sub, children }: { kicker?: string; title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
      <div>
        {kicker && <div className="text-xs font-bold uppercase tracking-wider text-brand">{kicker}</div>}
        <h1 className="headline text-3xl sm:text-4xl">{title}</h1>
        {sub && <p className="mt-1 max-w-2xl text-sm text-muted">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

export function Box({ children, className, title }: { children: React.ReactNode; className?: string; title?: string }) {
  return (
    <div className={cx("rounded-2xl bg-white p-5 shadow-[0_1px_0_rgba(0,0,0,0.04)] ring-1 ring-black/[0.06]", className)}>
      {title && <h3 className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">{title}</h3>}
      {children}
    </div>
  );
}

export function Avatar({ name, size = 36, group }: { name: string; size?: number; group?: Group }) {
  const c = group ? GROUP_INFO[group] : null;
  const src = group === "junior" ? undefined : photoFor(name);
  if (src) {
    return (
      <Image src={src} alt="" width={size} height={size} className="shrink-0 rounded-full object-cover ring-2 ring-white" style={{ width: size, height: size, boxShadow: c ? `0 0 0 ${size >= 48 ? 3 : 2}px ${c.color}` : undefined }} />
    );
  }
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full font-bold"
      style={{ width: size, height: size, fontSize: size * 0.34, background: c?.soft ?? "#ececec", color: c?.color ?? "#444" }}
    >
      {initials(name)}
    </div>
  );
}

export function GroupBadge({ group, className }: { group?: Group; className?: string }) {
  if (!group) return null;
  const g = GROUP_INFO[group];
  return (
    <span className={cx("inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide", className)} style={{ background: g.soft, color: g.color }}>
      {g.label}
    </span>
  );
}

export function Verified({ className }: { className?: string }) {
  return (
    <span title="Verified award winner" className={cx("inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-emerald-600 text-[8px] text-white", className)}>
      ✓
    </span>
  );
}

export function AuthorLine({ user, className, size = 28 }: { user?: User; className?: string; size?: number }) {
  if (!user) return null;
  return (
    <Link href={`/u/${user.id}`} className={cx("flex items-center gap-2", className)}>
      <Avatar name={user.name} group={user.group} size={size} />
      <span className="min-w-0">
        <span className="flex items-center gap-1 text-sm font-semibold">{user.name} {user.role === "alumni" && <Verified />}</span>
        <span className="block truncate text-xs text-muted">{user.headline}</span>
      </span>
    </Link>
  );
}

/** Placeholder "photo" for stories — no external images in the dummy site. */
export function StoryArt({ seed, label, className, tone }: { seed: string; label?: string; className?: string; tone?: string }) {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const palettes = [
    ["#1f3a5c", "#3f6b94"], ["#7a1d22", "#c4161c"], ["#2d4a3e", "#4f8a6b"], ["#4b2a78", "#7d55b5"], ["#5b4a2e", "#a3824a"], ["#23313f", "#5c7387"],
  ];
  const [a, b] = tone ? [tone, tone] : palettes[h % palettes.length];
  const angle = 100 + (h % 80);
  return (
    <div className={cx("relative overflow-hidden bg-ink", className)} style={{ background: `linear-gradient(${angle}deg, ${a}, ${b})` }}>
      <svg className="absolute inset-0 h-full w-full opacity-15" preserveAspectRatio="none" viewBox="0 0 100 60">
        <circle cx={20 + (h % 60)} cy={10 + (h % 40)} r={18 + (h % 12)} fill="white" />
        <circle cx={70 - (h % 30)} cy={45} r={24} fill="white" />
      </svg>
      {label && <span className="absolute bottom-2 left-2 bg-black/40 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">{label}</span>}
    </div>
  );
}

export function Toggle({ on, onChange, label, hint, disabled }: { on: boolean; onChange: (v: boolean) => void; label: string; hint?: string; disabled?: boolean }) {
  return (
    <div className={cx("flex items-center justify-between gap-4 py-2.5", disabled && "opacity-50")}>
      <span>
        <span className="block text-sm font-medium">{label}</span>
        {hint && <span className="block text-xs text-muted">{hint}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!on)}
        className={cx("relative h-6 w-11 shrink-0 rounded-full transition", on ? "bg-emerald-600" : "bg-neutral-300")}
      >
        <span className={cx("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all", on ? "left-[22px]" : "left-0.5")} />
      </button>
    </div>
  );
}

export function Notice({ children, tone = "info", className }: { children: React.ReactNode; tone?: "info" | "warn" | "ok" | "error"; className?: string }) {
  const s = { info: "border-sky-200 bg-sky-50 text-sky-900", warn: "border-amber-200 bg-amber-50 text-amber-900", ok: "border-emerald-200 bg-emerald-50 text-emerald-900", error: "border-red-200 bg-red-50 text-red-900" }[tone];
  return <div className={cx("animate-pop rounded-xl border px-3 py-2 text-sm", s, className)}>{children}</div>;
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-ink/80">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export const inputCls = "w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm focus:border-ink";

export function Chip({ active, onClick, children }: { active?: boolean; onClick?: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className={cx("shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition", active ? "border-ink bg-ink text-white" : "border-line bg-white text-ink/70 hover:border-ink")}>
      {children}
    </button>
  );
}

export function Stat({ value, label }: { value: React.ReactNode; label: string }) {
  return (
    <div className="border-l-2 border-brand pl-3">
      <div className="headline text-2xl">{value}</div>
      <div className="text-xs text-muted">{label}</div>
    </div>
  );
}

/** Deterministic fake QR code — visual only. */
export function FakeQR({ seed, size = 96 }: { seed: string; size?: number }) {
  const n = 21;
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const cells: boolean[] = [];
  for (let i = 0; i < n * n; i++) {
    h = (h * 1103515245 + 12345) >>> 0;
    cells.push(((h >> 16) & 1) === 1);
  }
  const finder = (x: number, y: number) => {
    for (const [ox, oy] of [[0, 0], [n - 7, 0], [0, n - 7]]) {
      if (x >= ox && x < ox + 7 && y >= oy && y < oy + 7) {
        const dx = x - ox, dy = y - oy;
        return dx === 0 || dx === 6 || dy === 0 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4);
      }
    }
    return null;
  };
  return (
    <svg viewBox={`0 0 ${n} ${n}`} width={size} height={size} shapeRendering="crispEdges" aria-label="QR code (illustrative)">
      <rect width={n} height={n} fill="white" />
      {Array.from({ length: n * n }, (_, i) => {
        const x = i % n, y = Math.floor(i / n);
        const f = finder(x, y);
        return (f === null ? cells[i] : f) ? <rect key={i} x={x} y={y} width={1} height={1} fill="#111" /> : null;
      })}
    </svg>
  );
}

/** A partner's brand mark: a monogram tile in the brand colour (illustrative, not the real logo). */
export function BrandMark({ org, size = 28, className }: { org: string; size?: number; className?: string }) {
  const b = brandFor(org);
  const mark = b?.mark ?? org.replace(/[[\]]/g, "").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <span className={cx("inline-flex shrink-0 items-center justify-center rounded-md font-bold text-white", className)} style={{ width: size, height: size, fontSize: size * 0.38, background: b?.color ?? "#555", letterSpacing: "0.02em" }} aria-hidden>
      {mark}
    </span>
  );
}
