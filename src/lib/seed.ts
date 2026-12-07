// Sample data for the dummy site. People are fictional. Real school and sponsor names are used only to make the demo feel real; no partnership is implied.
import { DEMO_PASSWORD, groupFromDob } from "./config";
import type { Column, DB, Post, User } from "./types";

const P = DEMO_PASSWORD;

function daysAgo(now: Date, d: number, h = 0) {
  return new Date(now.getTime() - d * 86400000 - h * 3600000).toISOString();
}
function daysAhead(now: Date, d: number) {
  return new Date(now.getTime() + d * 86400000).toISOString().slice(0, 10);
}
function mondayOf(now: Date) {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export const SEED_VERSION = 10;

// School rosters: award records for the seeded alumni, plus extra members so each school's tree has every stage.
// [id, name, school, level, year, headline, city] — ids that already exist above only get their award record.
const INTL = "Scholastica", COLLEGE = "Oxford International School", GIRLS = "Sunbeams School", RESI = "Maple Leaf International School", GRAMMAR = "South Breeze School";
type RosterRow = [string, string, string, "O Level" | "A Level", number, string, string];
const ROSTER: RosterRow[] = [
  ["tasnim", "Tasnim Akter", INTL, "A Level", 2023, "", ""],
  ["karim", "Sabbir Karim", INTL, "O Level", 2012, "", ""],
  ["rafi", "Rafi Hossain", COLLEGE, "A Level", 2022, "", ""],
  ["rubina", "Rubina Islam", GIRLS, "O Level", 2015, "", ""],
  ["lamia", "Dr. Lamia Karim", GIRLS, "O Level", 2001, "", ""],
  ["hasan", "Dr. Nafis Hasan", RESI, "O Level", 2009, "", ""],
  ["intl1", "Ishraq Hossain", INTL, "O Level", 2025, "O Level 2025", "Dhaka"],
  ["intl2", "Nadia Rahman", INTL, "O Level", 2019, "Medicine · Dhaka Medical College", "Dhaka"],
  ["intl3", "Tahmid Alam", INTL, "O Level", 2013, "Product manager · Singapore", "Singapore"],
  ["intl4", "Sharmin Akhter", INTL, "A Level", 2006, "Partner, a law firm · Dhaka", "Dhaka"],
  ["cd1", "Sumaiya Haque", COLLEGE, "A Level", 2024, "Economics · LSE", "London"],
  ["cd2", "Arif Mahmud", COLLEGE, "A Level", 2017, "Civil engineer · Dhaka Metro", "Dhaka"],
  ["cd3", "Mehnaz Kabir", COLLEGE, "A Level", 2011, "Journalist · Dhaka", "Dhaka"],
  ["cd4", "Rezaul Karim", COLLEGE, "A Level", 2003, "Founder, a logistics company", "Chattogram"],
  ["cd5", "Tanha Islam", COLLEGE, "O Level", 2026, "O Level 2026", "Dhaka"],
  ["gs1", "Afsana Mim", GIRLS, "O Level", 2008, "Architect · Dhaka", "Dhaka"],
  ["gs2", "Raisa Chowdhury", GIRLS, "O Level", 2021, "Computer science · NUS", "Singapore"],
  ["gs3", "Labiba Hoque", GIRLS, "O Level", 2026, "O Level 2026", "Dhaka"],
  ["gs4", "Shirin Sultana", GIRLS, "O Level", 2003, "Professor of Chemistry · Dhaka", "Dhaka"],
  ["rc1", "Mahbub Alam", RESI, "A Level", 2002, "Director, a telecom company", "Dhaka"],
  ["rc2", "Kawsar Ahmed", RESI, "A Level", 2014, "Data scientist · Toronto", "Toronto"],
  ["rc3", "Junaid Rahman", RESI, "A Level", 2023, "Mechanical engineering · BUET", "Dhaka"],
  ["rc4", "Sakib Hasan", RESI, "O Level", 2025, "O Level 2025", "Sylhet"],
  ["gr1", "Nusaiba Ahmed", GRAMMAR, "A Level", 2020, "Pharmacist · Dhaka", "Dhaka"],
  ["gr2", "Rehan Ali", GRAMMAR, "A Level", 2009, "Investment banker · London", "London"],
];
const EXTRA_UNCLAIMED: RosterRow[] = [
  ["", "Fahim Chowdhury", INTL, "A Level", 2020, "", ""],
  ["", "Nabil Hasan", COLLEGE, "A Level", 2011, "", ""],
  ["", "Anika Ferdous", GIRLS, "O Level", 2021, "", ""],
  ["", "Tanvir Ahmed", RESI, "A Level", 2014, "", ""],
];
const codeFor = (year: number, i: number) => `DS${String(year).slice(2)}-${String(3100 + i * 37).slice(-4)}`;

export function makeSeed(now = new Date()): DB {
  const users: User[] = [
    {
      id: "ayaan", email: "ayaan@demo.com", password: P, name: "Ayaan Rahman", role: "alumni", group: "junior", dob: "2010-03-14",
      certCode: "DS26-0814", headline: "O Level 2026 · Scholastica", city: "Dhaka", joinedAt: daysAgo(now, 20),
      guardian: { phone: "+880 17•• ••• 214", requested: false, approved: false, shareLink: false, offers: false },
    },
    {
      id: "nabila", email: "nabila@demo.com", password: P, name: "Nabila Chowdhury", role: "alumni", group: "young", dob: "2006-05-02",
      certCode: "7KQ2-M9", headline: "Physics undergraduate · University of Manchester", city: "Manchester", joinedAt: daysAgo(now, 400),
      bio: "A Level 2024 (country highest, Physics). Interested in banking technology and research.",
      credential: { on: true, board: true, distinction: true, school: false },
    },
    {
      id: "farah", email: "farah@demo.com", password: P, name: "Dr. Farah Ahmed", role: "alumni", group: "mid", dob: "1992-08-21",
      certCode: "DS08-0312", headline: "Cardiologist · Dhaka", city: "Dhaka", joinedAt: daysAgo(now, 300),
      bio: "O Level 2008. Interventional cardiologist working on affordable cardiac care outside Dhaka.",
      credential: { on: true, board: true, distinction: true, school: true },
      mentor: { available: true, topics: ["Medicine", "UK", "Scholarships"], slots: 2 },
      expert: { on: true, rate: 15000, topics: "Cardiology · hospital operations" },
      invitations: { column: "open" },
    },
    {
      id: "imran", email: "imran@demo.com", password: P, name: "Imran Kabir", role: "alumni", group: "senior", dob: "1984-01-09",
      certCode: "DS02-0021", headline: "Chief Technology Officer, a Dhaka bank", city: "Dhaka", joinedAt: daysAgo(now, 280),
      bio: "A Level 2002. Builds banking systems; mentors young engineers.",
      credential: { on: true, board: true, distinction: true, school: true },
      mentor: { available: true, topics: ["Software", "Jobs", "Engineering"], slots: 3 },
      expert: { on: false, rate: 25000, topics: "Banking technology" },
      circle: true,
      invitations: { keynote: "open", judge: "open" },
    },
    // Other alumni (can also log in with the demo password)
    { id: "tasnim", email: "tasnim@demo.com", password: P, name: "Tasnim Akter", role: "alumni", group: "young", dob: "2005-02-11", headline: "Engineering · University of Toronto", city: "Toronto", joinedAt: daysAgo(now, 200), certCode: "DS23-0441" },
    { id: "rafi", email: "rafi@demo.com", password: P, name: "Rafi Hossain", role: "alumni", group: "young", dob: "2004-07-30", headline: "Chemical Engineering · Imperial College London", city: "London", joinedAt: daysAgo(now, 220), certCode: "DS22-0190" },
    { id: "hasan", email: "hasan@demo.com", password: P, name: "Dr. Nafis Hasan", role: "alumni", group: "senior", dob: "1991-04-03", headline: "Doctor · NHS, London", city: "London", joinedAt: daysAgo(now, 310), certCode: "DS09-0577", mentor: { available: true, topics: ["Medicine", "UK", "Scholarships"], slots: 2 } },
    { id: "karim", email: "karim@demo.com", password: P, name: "Sabbir Karim", role: "alumni", group: "mid", dob: "1996-10-19", headline: "Software engineer · Toronto", city: "Toronto", joinedAt: daysAgo(now, 250), certCode: "DS12-0820", mentor: { available: true, topics: ["Software", "Canada", "Jobs"], slots: 1 } },
    { id: "rubina", email: "rubina@demo.com", password: P, name: "Rubina Islam", role: "alumni", group: "mid", dob: "1997-12-01", headline: "Economist · Dhaka", city: "Dhaka", joinedAt: daysAgo(now, 240), certCode: "DS15-0101", mentor: { available: true, topics: ["Economics", "Scholarships", "Research"], slots: 0 } },
    { id: "lamia", email: "lamia@demo.com", password: P, name: "Dr. Lamia Karim", role: "alumni", group: "senior", dob: "1985-06-06", headline: "Surgeon · London", city: "London", joinedAt: daysAgo(now, 330), certCode: "DS01-0007", circle: true, mentor: { available: true, topics: ["Medicine", "Research", "UK"], slots: 1 } },
    { id: "zarif", email: "zarif@demo.com", password: P, name: "Zarif Haque", role: "alumni", group: "junior", dob: "2010-09-02", headline: "O Level 2026", city: "Dhaka", joinedAt: daysAgo(now, 19), certCode: "DS26-0610" },
    { id: "maliha", email: "maliha@demo.com", password: P, name: "Maliha Tabassum", role: "alumni", group: "junior", dob: "2010-01-22", headline: "O Level 2026", city: "Chattogram", joinedAt: daysAgo(now, 19), certCode: "DS26-0533" },
  ];

  const post = (p: Omit<Post, "likes" | "comments" | "status" | "visibility" | "tags"> & Partial<Post>): Post => ({
    likes: [], comments: [], status: "published", visibility: "public", tags: [], ...p,
  });

  const posts: Post[] = [
    post({
      id: "p-toronto", image: "/img/toronto.jpg", authorId: "tasnim", category: "Admissions guide", createdAt: daysAgo(now, 6),
      title: "University of Toronto: costs, scholarships and the visa, step by step",
      body: "Apply by mid-January. The Lester B. Pearson scholarship needs a school nomination, so ask your counsellor in September, not December.\n\nBudget around CAD 70,000 a year before aid. Housing near campus fills by May.\n\nFor the study permit you need proof of funds. Plan this with your parents early; the bank letters take weeks.",
      likes: ["ayaan", "maliha"], tags: ["Canada", "Engineering", "Scholarships"],
    }),
    post({
      id: "p-imperial", image: "/img/imperial.jpg", authorId: "rafi", category: "Admissions guide", createdAt: daysAgo(now, 9),
      title: "Imperial College London: what I would do differently",
      body: "Take the admissions test seriously. I under-prepared and only just made the cut.\n\nStart the personal statement in the summer. Ask two senior alumni from the platform to read it; mine changed completely after one call with a mentor.\n\nLondon is expensive. Apply for halls the same day you accept your offer.",
      likes: ["ayaan"], tags: ["UK", "Engineering"],
    }),
    post({
      id: "p-mmi", image: "/img/mmi.jpg", authorId: "hasan", category: "Advice", createdAt: daysAgo(now, 3),
      title: "Preparing for UK medical school interviews: a doctor's checklist",
      body: "Most UK medical schools now use MMIs: six to ten short stations, five to seven minutes each. Practise with a timer.\n\nKnow one NHS story well. Know why you want medicine in one honest sentence.\n\nI take two mentoring requests a month on this platform. Ask early; the slots go by October.",
      likes: ["nabila", "ayaan", "maliha", "farah"], tags: ["UK", "Medicine"],
    }),
    post({
      id: "p-toronto-job", image: "/img/job.jpg", authorId: "karim", category: "Advice", createdAt: daysAgo(now, 12),
      title: "First job in Toronto: what I wish I had known",
      body: "Canadian experience matters more than your grades. Take a co-op or internship, even a small one.\n\nLinkedIn works, but alumni referrals work better. Three of my last four colleagues were hired through someone they knew.",
      likes: ["tasnim"], tags: ["Canada", "Software", "Jobs"],
    }),
    post({
      id: "p-twenty", image: "/img/twenty.jpg", authorId: "lamia", category: "Story", createdAt: daysAgo(now, 15),
      title: "Twenty-five years after the award",
      body: "I won an O Level award in 2001. I remember the hall, the heat and my father's borrowed tie.\n\nWhat I did not understand then is how many doors that afternoon would open. Not because of the certificate, but because of the people who were in that room with me.\n\nIf you are reading this as a new winner: find the people who won before you. They will answer.",
      likes: ["imran", "farah", "hasan", "nabila", "rubina", "karim"], tags: ["Anniversary"],
    }),
    post({
      id: "p-physics", authorId: "nabila", category: "Question", createdAt: daysAgo(now, 2),
      title: "Physics graduates: banking technology or research?",
      body: "I am in my second year of physics. I love research but I also see a lot of interesting work in banking technology. Has anyone made either move, and what would you do at my stage?",
      likes: ["imran"], tags: ["Careers"],
      comments: [{ id: "c2", authorId: "imran", text: "Do a summer in each before you decide. Happy to talk; send me a mentoring request.", at: daysAgo(now, 1, 6) }],
    }),
    post({
      id: "p-malaysia", image: "/img/malaysia.jpg", authorId: "maliha", category: "Question", visibility: "members", createdAt: daysAgo(now, 0, 5),
      title: "Anyone else applying to Malaysia?",
      body: "Looking at Universiti Malaya for engineering. Would love to hear from anyone who went, especially about halls.",
      tags: ["Malaysia", "Batch 2026"],
    }),
  ];


  const columns: Column[] = [
    { id: "col-nurses", authorId: "farah", status: "printed", title: "What Bangladesh can learn from how Singapore trains nurses", body: "Every cardiac ward I have worked in runs on nurses, yet we train them as an afterthought. Singapore made a different choice twenty years ago: it treated nursing as a degree-level profession with a clear career ladder, and paid for it.\n\nThe result is not just better care. It is fewer readmissions, shorter stays and doctors who can focus on what only doctors can do. We could start with three teaching hospitals and one rule: every nurse gets protected training time.\n\nNone of this needs new buildings. It needs a decision.", printDate: daysAhead(now, -2), page: "Op-Ed, p. 7", readers: 41200, editorNote: "Tightened the opening. Strong piece.", createdAt: daysAgo(now, 12) },
    { id: "col-banks", authorId: "imran", status: "printed", title: "Why our banks need more engineers than bankers", body: "Ten years ago, a bank's competitive edge was its branch network. Today it is the quality of its software. Yet most of our banks still treat technology as a cost centre staffed by contractors.\n\nI would like to see every bank in Bangladesh hire at least one hundred graduate engineers a year, and give them real problems: fraud detection, payments, lending to small firms that have no paperwork.\n\nTo the young winners reading this: the most interesting engineering jobs in the country may well be in banking.", printDate: daysAhead(now, -5), page: "Op-Ed, p. 7", readers: 36800, createdAt: daysAgo(now, 15) },
    { id: "col-climate", authorId: "rubina", status: "with_editor", title: "Climate finance: what Dhaka keeps getting wrong", body: "We keep asking for more money. We should be asking for faster money.", readers: 0, createdAt: daysAgo(now, 0, 9) },
    { id: "col-rural", authorId: "farah", status: "draft", title: "Heart attacks don't wait for Dhaka", body: "Most cardiac deaths outside the capital happen in the first six hours, long before a patient reaches a catheter lab. A district-level referral network can change that.", readers: 0, createdAt: daysAgo(now, 2) },
  ];

  // Members from the school rosters (existing users only get an award record)
  const rosterAwards = ROSTER.map(([id, name, school, level, year], i) => {
    const existing = users.find((u) => u.id === id);
    const code = existing?.certCode ?? codeFor(year, i);
    return { code, name: name.replace(/^Dr\.\s*/, ""), level, year, board: level === "O Level" ? "Cambridge" : "Pearson Edexcel", distinction: "Outstanding", school, claimedBy: id };
  });
  ROSTER.forEach(([id, name, , level, year, headline, city], i) => {
    if (users.some((u) => u.id === id)) return;
    const dob = `${year - (level === "O Level" ? 16 : 18)}-0${(i % 9) + 1}-15`;
    users.push({ id, email: `${id}@demo.com`, password: P, name, role: "alumni", group: groupFromDob(dob, now), dob, certCode: rosterAwards[i].code, headline, city, joinedAt: daysAgo(now, 30 + i * 11) });
  });
  const unclaimed = EXTRA_UNCLAIMED.map(([, name, school, level, year], i) => ({ code: codeFor(year, 50 + i), name, level, year, board: "Cambridge", distinction: "Outstanding", school }));

  return {
    version: SEED_VERSION,
    users,
    awards: [
      ...rosterAwards,
      ...unclaimed,
      { code: "DS26-0814", name: "Ayaan Rahman", level: "O Level", year: 2026, board: "Cambridge", distinction: "Highest marks in Bangladesh · Mathematics", school: "Scholastica", claimedBy: "ayaan" },
      { code: "DS26-0610", name: "Zarif Haque", level: "O Level", year: 2026, board: "Cambridge", distinction: "Outstanding · 8 A*", school: "Scholastica", claimedBy: "zarif" },
      { code: "DS26-0533", name: "Maliha Tabassum", level: "O Level", year: 2026, board: "Cambridge", distinction: "Outstanding · 9 A*", school: "South Breeze School", claimedBy: "maliha" },
      { code: "7KQ2-M9", name: "Nabila Chowdhury", level: "A Level", year: 2024, board: "Pearson Edexcel", distinction: "Country highest · Physics", school: "Oxford International School", claimedBy: "nabila" },
      { code: "DS08-0312", name: "Farah Ahmed", level: "O Level", year: 2008, board: "Cambridge", distinction: "Highest marks in Bangladesh · Biology", school: "Sunbeams School", claimedBy: "farah" },
      { code: "DS02-0021", name: "Imran Kabir", level: "A Level", year: 2002, board: "Cambridge", distinction: "Outstanding · 4 A", school: "Maple Leaf International School", claimedBy: "imran" },
      // Unclaimed records — use these to try registration
      { code: "DS26-0999", name: "Zarif Hossain", level: "O Level", year: 2026, board: "Cambridge", distinction: "Outstanding · 8 A*", school: "Scholastica" },
      { code: "DS24-1120", name: "Rafa Ahmed", level: "A Level", year: 2024, board: "Pearson Edexcel", distinction: "Outstanding · 3 A*", school: "Oxford International School" },
      { code: "DS12-0457", name: "Sadia Islam", level: "O Level", year: 2012, board: "Cambridge", distinction: "Highest marks in Bangladesh · Chemistry", school: "Sunbeams School" },
      { code: "DS04-0033", name: "Kamal Uddin", level: "A Level", year: 2004, board: "Cambridge", distinction: "Outstanding · 4 A", school: "Maple Leaf International School" },
    ],
    posts,
    bookings: [
      // Prime Bank: the demo sponsor account
      { id: "b-title", placementId: "cert-title", org: "Prime Bank", contactEmail: "partnerships@primebank.example", headline: "", body: "", cta: "", category: "finance", audience: ["junior", "young", "mid", "senior"], startDate: daysAhead(now, -30), units: 1, price: 5000000, status: "approved", createdAt: daysAgo(now, 40) },
      { id: "b-mentor", placementId: "mentors-powered", org: "Prime Bank", contactEmail: "partnerships@primebank.example", headline: "", body: "", cta: "", category: "finance", audience: ["junior", "young", "mid", "senior"], startDate: daysAhead(now, -80), units: 1, price: 450000, status: "approved", createdAt: daysAgo(now, 85) },
      { id: "b-bank", image: "/img/abroad.jpg", placementId: "bank-partner", org: "Prime Bank", contactEmail: "partnerships@primebank.example", headline: "Going abroad? Sorted in one visit.", body: "Student file, tuition payments abroad and a forex card. No account fee in the first year for award winners.", cta: "Talk to Prime Bank", category: "finance", audience: ["young", "mid"], startDate: daysAhead(now, -45), units: 1, price: 1800000, status: "approved", createdAt: daysAgo(now, 50) },
      { id: "b-stars", placementId: "stars-presenting", org: "Prime Bank", contactEmail: "partnerships@primebank.example", headline: "", body: "", cta: "", category: "finance", audience: ["young", "mid", "senior"], startDate: daysAhead(now, -300), units: 1, price: 2500000, status: "approved", createdAt: daysAgo(now, 310) },
      { id: "b-circle", placementId: "circle-partner", org: "Prime Bank Priority", contactEmail: "partnerships@primebank.example", headline: "", body: "", cta: "", category: "finance", audience: ["senior"], startDate: daysAhead(now, -60), units: 1, price: 1200000, status: "approved", createdAt: daysAgo(now, 65) },
      { id: "b-csr", placementId: "csr-match", org: "Prime Bank Foundation", contactEmail: "partnerships@primebank.example", headline: "", body: "", cta: "", category: "finance", audience: ["young", "mid", "senior"], startDate: daysAhead(now, -330), units: 1, price: 1000000, status: "approved", createdAt: daysAgo(now, 335) },
      { id: "b-voices", placementId: "voices-series", org: "Prime Bank", contactEmail: "partnerships@primebank.example", headline: "", body: "", cta: "", category: "finance", audience: ["young", "mid", "senior"], startDate: daysAhead(now, 0), units: 1, price: 1500000, status: "approved", createdAt: daysAgo(now, 1) },
      // The Daily Star's own promotions fill slots that are not sold yet (no revenue)
      { id: "b-uni", image: "/img/fair.jpg", placementId: "uni-partner", org: "The Daily Star · Campus", contactEmail: "alumni@thedailystar.example", headline: "Study-abroad fair · free passes for winners", body: "Meet 40 universities in one afternoon at the Bangabandhu International Conference Centre. Free for award winners and a parent.", cta: "Get a free pass", category: "education", audience: ["junior", "young"], startDate: daysAhead(now, -20), units: 1, price: 0, status: "approved", createdAt: daysAgo(now, 25) },
      { id: "b-story", image: "/img/supplement.jpg", placementId: "wall-sponsored", org: "The Daily Star", contactEmail: "alumni@thedailystar.example", headline: "Stars to Watch 2026: read the full supplement", body: "Every profile from this year’s list. Award winners get The Daily Star digital at half price.", cta: "Read the supplement", category: "brand", audience: ["young", "mid", "senior"], startDate: mondayOf(now), units: 2, price: 0, status: "approved", createdAt: daysAgo(now, 3) },
    ],
    verifications: [
      { id: "v1", name: "Shafiq Rahman", email: "shafiq@example.com", level: "A Level", year: 2001, school: "Maple Leaf International School", note: "Won the A Level award in 2001. Certificate scan attached; school records may be under 'Md. Shafiqur Rahman'.", status: "pending", createdAt: daysAgo(now, 2) },
      { id: "v2", name: "Anika Chowdhury", email: "anika@example.com", level: "O Level", year: 2005, school: "Sunbeams School", note: "Photo of the newspaper list from 2005 attached.", status: "pending", createdAt: daysAgo(now, 5) },
    ],
    mentorRequests: [
      { id: "mr1", fromId: "nabila", toId: "imran", message: "How do you move from physics into banking technology?", status: "pending", createdAt: daysAgo(now, 1) },
      { id: "mr2", fromId: "maliha", toId: "farah", message: "Is medicine in Malaysia recognised in Bangladesh?", status: "pending", createdAt: daysAgo(now, 2) },
    ],
    jobs: [
      { id: "j1", title: "Summer internship, technology", org: "Prime Bank", location: "Dhaka", kind: "Internship", postedBy: "imran", featured: true, description: "Ten weeks on the payments team. Paid. For second- and third-year students.", createdAt: daysAgo(now, 3) },
      { id: "j2", title: "Research assistant, materials physics", org: "[University], Singapore", location: "Singapore", kind: "Research", postedBy: "karim", description: "Six months, paid, starting March. Physics or chemistry background.", createdAt: daysAgo(now, 6) },
      { id: "j3", title: "Graduate programme 2027", org: "Prime Bank", location: "Dhaka", kind: "Graduate", postedBy: "imran", featured: true, description: "Two-year rotation programme in strategy, operations and technology.", createdAt: daysAgo(now, 9) },
      { id: "j4", title: "Data analyst intern", org: "[Startup]", location: "Remote", kind: "Internship", postedBy: "rubina", description: "Three months, part-time. Python and SQL.", createdAt: daysAgo(now, 12) },
      { id: "j5", title: "Clinical research coordinator", org: "[Hospital], Dhaka", location: "Dhaka", kind: "Experienced", postedBy: "farah", description: "Two years' experience in clinical trials. Cardiology a plus.", createdAt: daysAgo(now, 14) },
    ],
    events: [
      { id: "e-summit", title: "Stars Summit 2027", date: daysAhead(now, 75), place: "Dhaka", kind: "Summit", baseGoing: 860, going: [], capacity: 1200, description: "Keynotes, mentoring slots and university and employer stands. Free for under-25 alumni." },
      { id: "e-2012", title: "Class of 2012 · 15-year reunion", date: daysAhead(now, 40), place: "Dhaka", kind: "Reunion", baseGoing: 146, going: [], description: "Dinner and photos for O and A Level winners of 2012." },
      { id: "e-london", title: "London meetup", date: daysAhead(now, 60), place: "London", kind: "Meetup", baseGoing: 38, going: [], description: "Winners living in the UK. Drinks near King's Cross." },
      { id: "e-toronto", title: "Toronto meetup", date: daysAhead(now, 90), place: "Toronto", kind: "Meetup", baseGoing: 22, going: [], description: "Winners in Canada. Hosted by alumni at the University of Toronto." },
      { id: "e-circle-london", title: "Stars Circle dinner · London", date: daysAhead(now, 97), place: "London", kind: "Circle dinner", onlyFor: ["senior"], baseGoing: 11, going: [], capacity: 12, description: "Twelve members. Hosted by the Circle partner." },
      { id: "e-circle-dhaka", title: "Stars Circle roundtable · Dhaka", date: daysAhead(now, 116), place: "Dhaka", kind: "Circle dinner", onlyFor: ["senior"], baseGoing: 9, going: [], capacity: 16, description: "Healthcare leaders. Off the record." },
    ],
    applications: [],
    nominations: [
      { id: "n1", nominee: "Samira Haque", category: "Tech", reason: "Founded a fintech used by 2 million small shops.", byId: "imran", status: "shortlisted", createdAt: daysAgo(now, 20) },
      { id: "n2", nominee: "Nusrat Jahan", category: "Policy", reason: "Economist whose work shaped the 2025 budget's social safety net.", byId: "farah", status: "shortlisted", createdAt: daysAgo(now, 18) },
      { id: "n3", nominee: "Dr. Kamal Hossain", category: "Medicine", reason: "Runs a rural eye-care network across 12 districts.", byId: "lamia", status: "new", createdAt: daysAgo(now, 3) },
    ],
    donations: [],
    expertRequests: [
      { id: "x1", expertId: "farah", from: "[Healthcare company]", topic: "1-hour call · cardiac care pricing", fee: 15000, status: "pending" },
      { id: "x2", expertId: "farah", from: "[NGO]", topic: "Health project review · 2 weeks", fee: 60000, status: "pending" },
    ],
    scholarships: [],
    batch: [
      { id: "m1", authorId: "maliha", text: "Anyone else applying to Malaysia?", at: daysAgo(now, 0, 6) },
      { id: "m2", authorId: "zarif", text: "Yes! Universiti Malaya. The admissions guides in Discover helped a lot", at: daysAgo(now, 0, 5) },
      { id: "m3", authorId: "maliha", text: "Who has the batch album link? Found our row 😄", at: daysAgo(now, 0, 2) },
    ],
    summitSlots: {},
    columns,
    leads: [],
  };
}

export const STARS_LIST = [
  { name: "Dr. Farah Ahmed", userId: "farah", line: "O Level 2008 · Cardiologist · Dhaka", cat: "Medicine", why: "Built a cardiac referral network across four district hospitals." },
  { name: "Dr. Tanvir Saleh", line: "A Level 2010 · Researcher · Boston", cat: "Medicine", why: "Leads a vaccine-delivery study across South Asia." },
  { name: "Samira Haque", line: "A Level 2013 · Fintech founder · Dhaka", cat: "Tech", why: "Her app handles payments for two million small shops." },
  { name: "Omar Siddiqui", line: "O Level 2012 · ML engineer · London", cat: "Tech", why: "Builds Bangla speech recognition used by public services." },
  { name: "Nusrat Jahan", line: "A Level 2014 · Economist · Washington DC", cat: "Policy", why: "Her research shaped the national safety-net reform." },
  { name: "Rubina Islam", userId: "rubina", line: "O Level 2015 · Economist · Dhaka", cat: "Policy", why: "Leads climate-finance analysis for a regional think tank." },
  { name: "Rubaiyat Alam", line: "O Level 2015 · Film-maker · Dhaka", cat: "Arts", why: "Her documentary on river communities won at Busan." },
  { name: "Arnob Chowdhury", line: "A Level 2016 · Architect · Dhaka", cat: "Arts", why: "Designs low-cost flood-proof schools." },
];

export const CEREMONY = {
  title: "O & A Level Awards 2026",
  date: "18 November 2026 · Dhaka",
  seat: "Hall 2 · Row H · Seat 14",
  arrive: "Arrive by 9:00 am · Gate 3 · 2 guest passes",
  album: 214,
  order: [
    { time: "09:00", item: "Doors open · Gate 3" },
    { time: "09:40", item: "National anthem" },
    { time: "10:00", item: "Welcome from the Editor" },
    { time: "10:15", item: "O Level awards · Block A" },
    { time: "11:00", item: "Keynote · “Twenty-five years after the award”" },
    { time: "11:30", item: "Your school", you: true },
    { time: "12:30", item: "A Level awards" },
    { time: "14:00", item: "Batch photos" },
  ],
};

export const OFFERS = [
  { id: "o1", uni: "[University A], Malaysia", detail: "50% tuition scholarship · Engineering · 2028 entry" },
  { id: "o2", uni: "[University B], Canada", detail: "Entrance award CAD 10,000 · Science" },
];

/** What each partner offers members, by stage. Under-18s only ever see education offers that need no contact details. */
export const PARTNER_OFFERS: { id: string; image?: string; org: string; stages: ("junior" | "young" | "mid" | "senior")[]; title: string; body: string; cta: string; shares?: string; education?: boolean }[] = [
  { id: "pb-abroad", image: "/img/abroad.jpg", org: "Prime Bank", stages: ["young"], title: "Student file & forex card", body: "Open a student file, pay tuition abroad and get a forex card in one visit. No account fee in year one.", cta: "Talk to Prime Bank", shares: "your name and phone" },
  { id: "pb-first", image: "/img/salary.jpg", org: "Prime Bank", stages: ["young", "mid"], title: "First salary account", body: "Salary account with a free debit card and a credit card after three months, for verified winners.", cta: "I'm interested", shares: "your name and phone" },
  { id: "pb-home", image: "/img/home.jpg", org: "Prime Bank", stages: ["mid", "senior"], title: "Home loan · alumni rate", body: "An illustrative 0.5% below the standard home-loan rate for verified award winners.", cta: "Ask for a call", shares: "your name and phone" },
  { id: "pb-priority", image: "/img/priority.jpg", org: "Prime Bank", stages: ["senior"], title: "Prime Bank Priority", body: "A relationship manager, airport lounges and invitations to the Stars Circle dinners Prime Bank hosts.", cta: "Ask for a call", shares: "your name and phone" },
  { id: "ds-fair", image: "/img/fair.jpg", org: "The Daily Star", stages: ["junior", "young"], title: "Campus study-abroad fair", body: "A free pass for you and a parent. 40 universities, one afternoon.", cta: "Get a free pass", education: true },
  { id: "ds-epaper", image: "/img/epaper.jpg", org: "The Daily Star", stages: ["junior"], title: "Free e-paper for award winners", body: "Read The Daily Star e-paper free until your A Levels.", cta: "Activate", education: true },
  { id: "ds-digital", image: "/img/digital.jpg", org: "The Daily Star", stages: ["young", "mid", "senior"], title: "Daily Star digital · half price", body: "Unlimited articles, the e-paper and the Stars to Watch supplement at 50% off for alumni.", cta: "Claim offer" },
];

export const SUMMIT_SLOTS = [
  { id: "s1", time: "10:00", with: "Medicine in the UK · Dr. Nafis Hasan" },
  { id: "s2", time: "11:00", with: "Getting into tech · Sabbir Karim" },
  { id: "s3", time: "14:00", with: "Funding a master's · Rubina Islam" },
  { id: "s4", time: "15:00", with: "Banking technology · Imran Kabir" },
];

export const PODCAST = { ep: 12, title: "Building a hospital network at home", guest: "Dr. Farah Ahmed", seconds: 24 * 60 + 10 };
