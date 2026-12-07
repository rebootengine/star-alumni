"use client";

// A mock backend: the whole "database" lives in localStorage so the dummy site works with no server.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { UNIT_DAYS, groupFromDob, isHouse, placementById } from "./config";
import { SEED_VERSION, makeSeed } from "./seed";
import type { AwardRecord, Booking, DB, Group, Post, User } from "./types";

const DB_KEY = "alumni-db";
const SESSION_KEY = "alumni-session";

export const uid = () => Math.random().toString(36).slice(2, 10);

type RegisterInput = { award: AwardRecord; email: string; password: string; dob: string; headline: string; city: string; guardianPhone?: string };

type Ctx = {
  ready: boolean;
  db: DB;
  me: User | null;
  update: (fn: (db: DB) => DB) => void;
  updateMe: (patch: Partial<User> | ((u: User) => Partial<User>)) => void;
  login: (email: string, password: string) => User | null;
  logout: () => void;
  register: (input: RegisterInput) => User;
  resetAll: () => void;
};

const DbContext = createContext<Ctx | null>(null);

export function DbProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<DB | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let loaded: DB | null = null;
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DB;
        if (parsed.version === SEED_VERSION) loaded = parsed;
      }
    } catch {}
    /* eslint-disable react-hooks/set-state-in-effect -- one-time hydration from localStorage */
    setDb(loaded ?? makeSeed());
    setSessionId(localStorage.getItem(SESSION_KEY));
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    if (ready && db) localStorage.setItem(DB_KEY, JSON.stringify(db));
  }, [db, ready]);

  useEffect(() => {
    if (!ready) return;
    if (sessionId) localStorage.setItem(SESSION_KEY, sessionId);
    else localStorage.removeItem(SESSION_KEY);
  }, [sessionId, ready]);

  const me = useMemo(() => db?.users.find((u) => u.id === sessionId) ?? null, [db, sessionId]);

  const update = useCallback((fn: (db: DB) => DB) => setDb((d) => (d ? fn(d) : d)), []);

  const updateMe = useCallback<Ctx["updateMe"]>(
    (patch) => {
      if (!sessionId) return;
      setDb((d) => d && {
        ...d,
        users: d.users.map((u) => (u.id === sessionId ? { ...u, ...(typeof patch === "function" ? patch(u) : patch) } : u)),
      });
    },
    [sessionId],
  );

  const login = useCallback<Ctx["login"]>(
    (email, password) => {
      const u = db?.users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase() && x.password === password);
      if (u) setSessionId(u.id);
      return u ?? null;
    },
    [db],
  );

  const logout = useCallback(() => setSessionId(null), []);

  const register = useCallback<Ctx["register"]>((input) => {
    const group = groupFromDob(input.dob);
    const id = uid();
    const user: User = {
      id,
      email: input.email.trim(),
      password: input.password,
      name: input.award.name,
      role: "alumni",
      group,
      dob: input.dob,
      certCode: input.award.code,
      headline: input.headline || `${input.award.level} ${input.award.year} · ${input.award.school}`,
      city: input.city,
      joinedAt: new Date().toISOString(),
      ...(group === "junior"
        ? { guardian: { phone: input.guardianPhone ?? "", requested: false, approved: false, shareLink: false, offers: false } }
        : { credential: { on: true, board: true, distinction: true, school: false } }),
      ...(group === "mid" || group === "senior" ? { mentor: { available: false, topics: [], slots: 2 } } : {}),
    };
    setDb((d) => d && {
      ...d,
      users: [...d.users, user],
      awards: d.awards.map((a) => (a.code === input.award.code ? { ...a, claimedBy: id } : a)),
    });
    setSessionId(id);
    return user;
  }, []);

  const resetAll = useCallback(() => {
    setDb(makeSeed());
    setSessionId(null);
  }, []);

  // Everything is client-side mock data, so nothing renders until the browser has loaded it.
  if (!ready || !db) return <LoadingShell />;

  return (
    <DbContext.Provider value={{ ready, db, me, update, updateMe, login, logout, register, resetAll }}>{children}</DbContext.Provider>
  );
}

function LoadingShell() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink">
      <div className="headline animate-pulse text-3xl text-white"><span className="text-brand">★</span> Stars Alumni</div>
    </div>
  );
}

export function useDb() {
  const ctx = useContext(DbContext);
  if (!ctx) throw new Error("useDb must be used inside DbProvider");
  return ctx;
}

// ---------- helpers ----------

export const userById = (db: DB, id: string) => db.users.find((u) => u.id === id);
export const awardFor = (db: DB, user: User) => db.awards.find((a) => a.code === user.certCode);

/** Posts a viewer may see: published, and members-only posts hidden from logged-out visitors. */
export function visiblePosts(db: DB, viewer: User | null): Post[] {
  return db.posts
    .filter((p) => p.status === "published" || (viewer && (p.authorId === viewer.id || viewer.role === "editor")))
    .filter((p) => p.visibility === "public" || !!viewer)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function isActive(b: Booking, now = new Date()) {
  if (b.status !== "approved") return false;
  const start = new Date(b.startDate).getTime();
  const end = start + UNIT_DAYS[placementById(b.placementId).unit] * b.units * 86400000;
  const t = now.getTime();
  return t >= start && t < end;
}

/**
 * The live partner for a placement, as this viewer should see it.
 * Members under 18 only see education partners in cards and stories; brand credits (e.g. “Presented by”) are fine.
 */
export function sponsorFor(db: DB, placementId: string, viewer: User | null, ref?: string): Booking | null {
  // Paid partners win over The Daily Star's own promotions, which only fill unsold slots.
  const live = db.bookings
    .filter((b) => b.placementId === placementId && isActive(b) && (!ref || b.ref === ref))
    .sort((a, b) => Number(isHouse(a.org)) - Number(isHouse(b.org)));
  const p = placementById(placementId);
  const group: Group | undefined = viewer?.role === "alumni" ? viewer.group : undefined;
  return (
    live.find((b) => {
      if (p.format === "Credit") return true;
      if (group === "junior") return b.category === "education" && b.audience.includes("junior");
      if (group) return b.audience.includes(group);
      return true;
    }) ?? null
  );
}

export function timeAgo(iso: string) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} hr ago`;
  const d = Math.floor(s / 86400);
  if (d < 30) return `${d} day${d > 1 ? "s" : ""} ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long", year: "numeric" });

export const initials = (name: string) =>
  name.replace(/^Dr\.\s*/, "").replace(/[[\]]/g, "").split(/\s+/).map((x) => x[0]).slice(0, 2).join("").toUpperCase();
