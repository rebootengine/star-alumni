export type Group = "junior" | "young" | "mid" | "senior";
export type Role = "alumni" | "editor" | "sponsor";

export type User = {
  id: string;
  email: string;
  password: string; // demo only — never store plain passwords in a real system
  name: string;
  role: Role;
  group?: Group;
  dob?: string;
  certCode?: string;
  headline?: string;
  city?: string;
  bio?: string;
  org?: string; // sponsor organisation
  guardian?: { phone: string; requested: boolean; approved: boolean; shareLink: boolean; offers: boolean };
  credential?: { on: boolean; board: boolean; distinction: boolean; school: boolean };
  mentor?: { available: boolean; topics: string[]; slots: number };
  expert?: { on: boolean; rate: number; topics: string };
  circle?: boolean;
  invitations?: { keynote?: "open" | "accepted"; judge?: "open" | "accepted"; column?: "open" | "accepted" };
  joinedAt: string;
};

export type AwardRecord = {
  code: string;
  name: string;
  level: "O Level" | "A Level";
  year: number;
  board: string;
  distinction: string;
  school: string;
  claimedBy?: string;
};

export type PostCategory = "Opinion" | "Advice" | "Story" | "Admissions guide" | "Question";

export type Post = {
  id: string;
  authorId: string;
  title: string;
  body: string;
  category: PostCategory;
  tags: string[];
  createdAt: string;
  likes: string[];
  comments: { id: string; authorId: string; text: string; at: string }[];
  status: "published" | "pending" | "rejected";
  visibility: "public" | "members";
  image?: string; // cover photo
};

export type PlacementFormat = "Credit" | "Card" | "Listing" | "Event" | "Story";

export type Placement = {
  id: string;
  name: string;
  where: string;
  stage: Group | "all";
  format: PlacementFormat;
  unit: "week" | "listing" | "quarter" | "year" | "event";
  price: number; // BDT, illustrative
  exclusive: boolean;
  screen: string;
};

export type AdCategory = "education" | "finance" | "employer" | "brand";

export type Booking = {
  id: string;
  placementId: string;
  org: string;
  contactEmail: string;
  sponsorUserId?: string;
  headline: string;
  body: string;
  cta: string;
  category: AdCategory;
  audience: Group[];
  startDate: string; // ISO date
  units: number;
  price: number;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  ref?: string; // e.g. the job id for a featured-job booking
  image?: string; // ad creative
};

export type VerificationRequest = {
  id: string;
  name: string;
  email: string;
  level: string;
  year: number;
  school: string;
  note: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
};

export type MentorRequest = {
  id: string;
  fromId: string;
  toId: string;
  message: string;
  status: "pending" | "accepted" | "declined";
  createdAt: string;
};

export type Job = {
  id: string;
  title: string;
  org: string;
  location: string;
  kind: "Internship" | "Graduate" | "Research" | "Experienced";
  postedBy: string;
  featured?: boolean;
  description: string;
  createdAt: string;
};

export type EventItem = {
  id: string;
  title: string;
  date: string;
  place: string;
  kind: "Reunion" | "Meetup" | "Summit" | "Circle dinner" | "Ceremony";
  onlyFor?: Group[];
  baseGoing: number;
  going: string[];
  capacity?: number;
  description: string;
};

export type Nomination = {
  id: string;
  nominee: string;
  category: string;
  reason: string;
  byId: string;
  status: "new" | "shortlisted" | "selected";
  createdAt: string;
};

export type Donation = { id: string; userId: string; amount: number; at: string };
export type Application = { jobId: string; userId: string; at: string };
export type ExpertRequest = { id: string; expertId: string; from: string; topic: string; fee: number; status: "pending" | "accepted" | "declined" };
export type Scholarship = { id: string; userId: string; subject: string; district: string; amount: number; status: "requested" | "active" };

export type ColumnStatus = "draft" | "with_editor" | "edited" | "scheduled" | "printed" | "declined";
export type Column = { id: string; authorId: string; title: string; body: string; status: ColumnStatus; editorNote?: string; printDate?: string; page?: string; readers: number; createdAt: string };

/** A member who tapped a partner offer and agreed to share contact details. */
export type Lead = { id: string; org: string; offerId: string; userId: string; at: string };

export type BatchMessage = { id: string; authorId: string; text: string; at: string };

export type DB = {
  version: number;
  users: User[];
  awards: AwardRecord[];
  posts: Post[];
  bookings: Booking[];
  verifications: VerificationRequest[];
  mentorRequests: MentorRequest[];
  jobs: Job[];
  events: EventItem[];
  applications: Application[];
  nominations: Nomination[];
  donations: Donation[];
  expertRequests: ExpertRequest[];
  scholarships: Scholarship[];
  batch: BatchMessage[];
  summitSlots: Record<string, string[]>; // userId -> slot ids
  columns: Column[];
  leads: Lead[];
};
