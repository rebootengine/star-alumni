# Stars Alumni — clickable prototype

A dummy, frontend-only prototype of the **Daily Star O & A Level Alumni Platform**. It is a members' app, not a news site. After you sign in, you see the screens for your stage of the journey. The colours and fonts come from The Daily Star; the layout is our own.

All data is mock data kept in the browser (localStorage). There is no backend.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

## Demo accounts

The password for every account is `demo1234`. You can also click any account on the sign-in page.

| Account | Who | What they see |
|---|---|---|
| ayaan@demo.com | New winner, 16 | My Award (certificate, QR, guardian consent), Ceremony, Discover (admissions hub, batch chat, offers that need guardian approval) |
| nabila@demo.com | Young alumni, 20 | Credential (verifiable link, choose which fields to show), Mentors, Opportunities (jobs, "Talk to the bank", Stars Summit slots) |
| farah@demo.com | Mid-career, 34 | Stars to Watch (nominations), Stars Voices (column desk: write, track through editing to print, fees, podcast), My Activity (paid expert work, mentoring, reunions) |
| imran@demo.com | Senior, 42 | Stars Circle, Invitations (keynote, judge, "25 Years, 25 Stars"), Give back (matched fund, named scholarship) |

Every member also gets:

- **Home**
- **The Wall**, an open members' board: anyone posts, it's live at once and stays in the platform. Newspaper columns are separate (Stars Voices, mid-career and senior).
- **My School**, a tree of every award winner from the member's school

On My School, the school is the root and there is one branch per journey stage. Batch years sit under each branch, with members as the leaves. Your own batch is highlighted. Winners who haven't joined yet show with an *Invite* button. Under-18 members appear as private, except to new winners from the same school. Click anyone to open their profile, which shows a *School & batch* card.

## How sponsors appear

Partner offers appear in context, on the screen where they make sense:
- **The Wall:** Daily Star digital, or the free e-paper for under-18s
- **Ceremony:** the free e-paper
- **Discover:** the study-abroad fair
- **Opportunities:** Prime Bank student file and salary account
- **My Activity:** home loan and salary account
- **Stars Voices:** Daily Star digital
- **Stars Circle:** Prime Bank Priority
- **Home:** a selection for each stage

Contact offers always ask before sharing anything. Under-18s only see education offers that need no contact details.

The demo uses **Prime Bank** as the paying sponsor and **The Daily Star**'s own promotions (Campus fair, digital subscription, supplements) in slots that are not sold yet. These Daily Star promotions earn no revenue and never block a paid booking. Schools use real names (Scholastica, Oxford International School, Sunbeams, Maple Leaf, South Breeze). People are fictional, and no partnership is implied.


Sponsorship follows the proposal. Partners are credited on the screens where they make sense, and every credit is labelled **Partner**:

- **New winner:** "Awards presented by" title sponsor, and a University partner card
- **Young alumni:** "Mentorship powered by", the study-abroad bank card (members opt in before anything is shared), featured jobs, Summit stands
- **Mid-career:** Stars to Watch presenting and category partners, Stars Voices series sponsor
- **Senior:** Circle "Hosted by", Summit headline sponsor, CSR "Gifts matched by"
- **Everyone:** one sponsored story per week on The Wall

Rules:

- Members under 18 only see education partners.
- Sponsors never see member data.
- Exclusive placements can't be double-booked.

## A 5-minute demo

1. **Sign in as ayaan (new winner).** On *My Award*, tap *Ask my guardian*. Open the demo SMS link and switch both options on. `/verify/DS26-0814` now verifies, and scholarship offers appear in *Discover*. The Ceremony page shows The Daily Star's free e-paper offer.
2. **Sign in as nabila (young).** On *Opportunities*, tap *Talk to Prime Bank*: it asks before sharing anything. Book two Stars Summit slots and ask a mentor a question.
3. **Sign in as farah (mid-career).** On *Stars Voices*, see her printed column, the draft in progress, the Prime Bank "Series sponsor" credit and the podcast. Write a column and send it to the editor.
4. **Sign in as imran (senior).** Join the Stars Circle dinners hosted by Prime Bank Priority, accept a keynote invitation, and give to the Pay It Forward fund, which Prime Bank Foundation matches.
5. **Register a new member.** Go to `/register` and pick the unclaimed certificate *DS24-1120 · Rafa Ahmed*. Rafa joins as young alumni.

There are no staff or sponsor logins in this version. Partner placements are set in the sample data (`src/lib/seed.ts`).

To reset the demo data, clear localStorage in the browser.

## Tech

Next.js 16 (App Router), React 19, Tailwind CSS v4 and TypeScript. The main files:

- `src/lib/config.ts`: stages, navigation and the placement catalogue
- `src/lib/seed.ts`: mock data
- `src/lib/db.tsx`: the localStorage store

## Images

The portraits come from randomuser.me, and the photos come from Unsplash via picsum.photos. Both are stored in `public/` so the demo works offline. The people are fictional. Members under 18 have no photo and show initials instead.
