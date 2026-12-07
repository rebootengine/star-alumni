import { UNIT_DAYS, isHouse, placementById } from "./config";
import type { Booking, DB } from "./types";

const DAY = 86400000;

export function bookingRange(b: Booking) {
  const start = new Date(b.startDate).getTime();
  return { start, end: start + UNIT_DAYS[placementById(b.placementId).unit] * b.units * DAY };
}

/** YYYY-MM-DD in the viewer's local time zone (toISOString would shift it to UTC). */
export function localISO(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function nextMondays(count: number, now = new Date()) {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return Array.from({ length: count }, (_, i) => {
    const w = new Date(d);
    w.setDate(d.getDate() + i * 7);
    return localISO(w);
  });
}

/** Status of a placement for the week starting on `iso`. */
export function weekStatus(db: DB, placementId: string, iso: string): "free" | "sold" | "hold" {
  const p = placementById(placementId);
  if (!p.exclusive) return "free";
  const t = new Date(iso).getTime() + DAY; // a moment inside the week
  for (const b of db.bookings) {
    if (b.placementId !== placementId || b.status === "rejected" || isHouse(b.org)) continue;
    const { start, end } = bookingRange(b);
    if (t >= start && t < end) return b.status === "approved" ? "sold" : "hold";
  }
  return "free";
}

/** Whether an exclusive placement is taken for the period that starts on `iso`. */
export function periodTaken(db: DB, placementId: string, iso: string, units: number, ignoreId?: string) {
  const p = placementById(placementId);
  if (!p.exclusive) return false;
  const s = new Date(iso).getTime();
  const e = s + UNIT_DAYS[p.unit] * units * DAY;
  return db.bookings.some((b) => {
    if (b.id === ignoreId || b.placementId !== placementId || b.status !== "approved" || isHouse(b.org)) return false;
    const r = bookingRange(b);
    return s < r.end && e > r.start;
  });
}

/** Illustrative delivery numbers for the sponsor report. */
const WEEKLY_VIEWS: Record<string, number> = {
  "cert-title": 21000, "uni-partner": 6000, "mentors-powered": 6000, "bank-partner": 9000, "jobs-featured": 2600,
  "summit-stand": 0, "stars-presenting": 55000, "stars-category": 14000, "voices-series": 38000,
  "circle-partner": 400, "summit-headline": 12000, "csr-match": 3000, "wall-sponsored": 18000,
};

export function delivery(b: Booking, now = new Date()) {
  if (b.status !== "approved") return { impressions: 0, clicks: 0, ctr: 0, progress: 0 };
  const { start, end } = bookingRange(b);
  const t = Math.min(now.getTime(), end);
  const days = Math.max(0, (t - start) / DAY);
  const impressions = Math.round(((WEEKLY_VIEWS[b.placementId] ?? 5000) * days) / 7);
  let h = 0;
  for (const ch of b.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const ctr = 0.004 + (h % 90) / 10000; // 0.40% – 1.30%
  return { impressions, clicks: Math.round(impressions * ctr), ctr, progress: Math.min(1, Math.max(0, (now.getTime() - start) / (end - start))) };
}
