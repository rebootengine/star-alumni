import type { Group, Placement, User } from "./types";

export const GROUP_INFO: Record<Group, { label: string; ages: string; color: string; soft: string; theme: string; promise: string; unlocks: number }> = {
  junior: { label: "New winner", ages: "16–18", color: "#2068b0", soft: "#e8f1fa", theme: "Growth", promise: "Your award becomes something you can use.", unlocks: 16 },
  young: { label: "Young alumni", ages: "18–25", color: "#2e8b57", soft: "#e7f4ec", theme: "Activity", promise: "From award to university to first job.", unlocks: 18 },
  mid: { label: "Mid-career", ages: "25–35", color: "#c4161c", soft: "#fbe9ea", theme: "Content", promise: "Recognition and a public voice.", unlocks: 25 },
  senior: { label: "Senior", ages: "35+", color: "#6b3fa0", soft: "#f1ebf8", theme: "Prestige", promise: "Status, peers and a way to give back.", unlocks: 35 },
};

export const GROUP_ORDER: Group[] = ["junior", "young", "mid", "senior"];

export function groupFromDob(dob: string, now = new Date()): Group {
  const d = new Date(dob);
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
  if (age < 18) return "junior";
  if (age < 25) return "young";
  if (age < 35) return "mid";
  return "senior";
}

export type IconName = "home" | "wall" | "award" | "ceremony" | "compass" | "badge" | "people" | "briefcase" | "star" | "mic" | "pulse" | "circle" | "mail" | "heart" | "shield" | "chart" | "user" | "tree" | "tag";

/** The three screens each stage gets (as in the proposal), plus the shared ones. */
export const STAGE_NAV: Record<Group, { href: string; label: string; icon: IconName; blurb: string }[]> = {
  junior: [
    { href: "/award", label: "My Award", icon: "award", blurb: "Certificate, QR and sharing" },
    { href: "/ceremony", label: "Ceremony", icon: "ceremony", blurb: "Seat, running order, photos" },
    { href: "/discover", label: "Discover", icon: "compass", blurb: "Admissions, offers, batch" },
  ],
  young: [
    { href: "/credential", label: "Credential", icon: "badge", blurb: "What a university sees" },
    { href: "/mentors", label: "Mentors", icon: "people", blurb: "Ask winners who went before" },
    { href: "/opportunities", label: "Opportunities", icon: "briefcase", blurb: "Jobs, banking, summit" },
  ],
  mid: [
    { href: "/stars", label: "Stars to Watch", icon: "star", blurb: "The yearly list" },
    { href: "/voices", label: "Stars Voices", icon: "mic", blurb: "My column desk & podcast" },
    { href: "/activity", label: "My Activity", icon: "pulse", blurb: "Expert calls, reunions" },
  ],
  senior: [
    { href: "/circle", label: "Stars Circle", icon: "circle", blurb: "Invite-only dinners" },
    { href: "/invitations", label: "Invitations", icon: "mail", blurb: "Keynotes, judging, columns" },
    { href: "/give", label: "Give back", icon: "heart", blurb: "Fund, scholarships, mentoring" },
  ],
};

/** Which stages may open each stage screen. */
export const ROUTE_ACCESS: Record<string, Group[]> = Object.fromEntries(
  (Object.entries(STAGE_NAV) as [Group, { href: string }[]][]).flatMap(([g, items]) => items.map((i) => [i.href, [g]])),
);
// Stars to Watch is readable by every adult stage (they can nominate).
ROUTE_ACCESS["/stars"] = ["young", "mid", "senior"];
// Senior winners keep their column desk.
ROUTE_ACCESS["/voices"] = ["mid", "senior"];

export const isAdult = (u: User | null | undefined) => u?.role === "alumni" && u.group !== "junior";

// ---------------- Sponsor placements (where partners appear, per the proposal) ----------------

export const PLACEMENTS: Placement[] = [
  { id: "cert-title", name: "Title sponsor", where: "“Presented by …” on every certificate, verification page and ceremony page", stage: "junior", format: "Credit", unit: "year", price: 5000000, exclusive: true, screen: "/award" },
  { id: "uni-partner", name: "University partner", where: "Partner card in the admissions hub; scholarship offers to guardian-approved winners", stage: "junior", format: "Card", unit: "year", price: 600000, exclusive: false, screen: "/discover" },
  { id: "mentors-powered", name: "Mentorship programme", where: "“Mentorship powered by …” on the mentors screen and every request", stage: "young", format: "Credit", unit: "quarter", price: 450000, exclusive: true, screen: "/mentors" },
  { id: "bank-partner", name: "Study-abroad bank", where: "“Going abroad? Talk to the bank” card — members opt in, referral fee per account", stage: "young", format: "Card", unit: "year", price: 1800000, exclusive: true, screen: "/opportunities" },
  { id: "jobs-featured", name: "Featured job", where: "Pinned to the top of Opportunities for 30 days", stage: "young", format: "Listing", unit: "listing", price: 8000, exclusive: false, screen: "/opportunities" },
  { id: "summit-stand", name: "Stars Summit stand", where: "Stand at the yearly Stars Summit, listed on the summit card", stage: "young", format: "Event", unit: "event", price: 150000, exclusive: false, screen: "/opportunities" },
  { id: "stars-presenting", name: "Stars to Watch: presenting sponsor", where: "“Presented by …” on the whole list, supplement and videos", stage: "mid", format: "Credit", unit: "year", price: 2500000, exclusive: true, screen: "/stars" },
  { id: "stars-category", name: "Stars to Watch: category partner", where: "“Category partner: …” on one category", stage: "mid", format: "Credit", unit: "year", price: 800000, exclusive: false, screen: "/stars" },
  { id: "voices-series", name: "Stars Voices series", where: "“Series sponsor: …” on every column and podcast episode", stage: "mid", format: "Credit", unit: "year", price: 1500000, exclusive: true, screen: "/voices" },
  { id: "circle-partner", name: "Stars Circle host", where: "“Hosted by …” on Circle dinners in Dhaka, London and Singapore", stage: "senior", format: "Credit", unit: "year", price: 1200000, exclusive: true, screen: "/circle" },
  { id: "summit-headline", name: "Summit headline sponsor", where: "Beside keynote speakers on the Invitations screen and at the Summit", stage: "senior", format: "Credit", unit: "year", price: 2000000, exclusive: true, screen: "/invitations" },
  { id: "csr-match", name: "CSR match partner", where: "“Gifts matched by …” on the Pay It Forward fund", stage: "senior", format: "Credit", unit: "year", price: 1000000, exclusive: true, screen: "/give" },
  { id: "wall-sponsored", name: "Sponsored story on The Wall", where: "One clearly labelled partner story among member posts", stage: "all", format: "Story", unit: "week", price: 45000, exclusive: true, screen: "/wall" },
];

export const placementById = (id: string) => PLACEMENTS.find((p) => p.id === id)!;

export const UNIT_DAYS: Record<Placement["unit"], number> = { week: 7, listing: 30, quarter: 91, year: 365, event: 1 };

export function priceFor(p: Placement, units: number) {
  const gross = p.price * units;
  const discount = p.unit === "week" ? (units >= 8 ? 0.2 : units >= 4 ? 0.1 : 0) : 0;
  return { gross, discount, net: Math.round(gross * (1 - discount)) };
}

export const bdt = (n: number) => `BDT ${n.toLocaleString("en-IN")}`;

/** Brand marks for partners (illustrative colours). The Daily Star's own promotions are "house" slots. */
export const BRANDS: { match: string; mark: string; color: string }[] = [
  { match: "Prime Bank", mark: "PB", color: "#0b3f8a" },
  { match: "The Daily Star", mark: "DS", color: "#c4161c" },
];
export const brandFor = (org: string) => BRANDS.find((b) => org.startsWith(b.match));
export const isHouse = (org: string) => org.startsWith("The Daily Star");
/** Rough yearly value of a placement if fully sold, for the sales view. */
export const annualValue = (p: Placement) => p.price * ({ year: 1, quarter: 4, week: 52, listing: 50, event: 20 } as const)[p.unit];

/** Illustrative fee paid to a member for each printed Stars Voices column. */
export const COLUMN_FEE = 8000;

export const DEMO_PASSWORD = "demo1234";

export const DEMO_ACCOUNTS: { email: string; who: string; what: string; group?: Group }[] = [
  { email: "ayaan@demo.com", who: "Ayaan Rahman", what: "New winner · 16", group: "junior" },
  { email: "nabila@demo.com", who: "Nabila Chowdhury", what: "Young alumni · 20", group: "young" },
  { email: "farah@demo.com", who: "Dr. Farah Ahmed", what: "Mid-career · 34", group: "mid" },
  { email: "imran@demo.com", who: "Imran Kabir", what: "Senior · 42", group: "senior" },
];

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const homeFor = (_u: User) => "/home";
