# Archive, Resources & Officer pages — design

Date: 2026-12-13 · Branch: `feature/archive-resources`

## Intent

Two new public tabs and one private one for the Bridge Club @ UCLA site.

- **Archive** — a record of every Friday session: what was taught and what it
  looked like. Officers must be able to add and edit it **from a phone, right
  after a session**, without touching code or republishing the site.
- **Resources** — a self-study path for anyone who wants to get better between
  Fridays (or who never comes on Fridays): the best free material, organised by
  skill level and skill, plus practice problems to test yourself.
- **Officers** (private) — a logged-in page for officers, starting with the
  attendance Google Sheet.

## Goals

- Archive grouped **academic year → quarter → week**, newest first.
- Each week: editable week number, title, lesson summary, photos, and a link to
  the full lesson notes in a **Google Doc**.
- Officers edit **in place on the Archive page** (no separate admin screen):
  text autosaves; photos upload from the phone's camera or library as soon as
  they're picked.
- Content edits appear on the live site immediately — no Lovable republish.
- Resources: Novice (what the game is), then Beginner / Intermediate /
  Advanced, each split into **Bidding / Defense / Declaring**. Declaring links
  include BBO. A set of interactive practice problems per level.
- Officer-only Attendance view that embeds the club's Google Sheet, behind the
  same login used for archive editing.

## Non-goals

- Attendance analytics (counts, stipend eligibility). Possible later.
- Comments, likes, or member accounts. Only officers log in.
- Rich-text editing. Summaries are plain text with paragraphs; long-form notes
  live in the Google Doc.
- Moving other site copy into the database.

## Anti-goals (would be a failure even if it "works")

- Member names or attendance becoming readable by the public (e.g. via a
  "publish to web" CSV or a world-readable table).
- Phone edits that silently don't save, or that need a laptop to go live.
- A Resources page that's an unsorted wall of links, or links that 404.
- Practice problems with wrong answers.

## Constraints

- Site is Vite + React 18 + TS + Tailwind + shadcn, hosted and published on
  **Lovable**, synced with GitHub `main`. Code changes need one Publish click
  in Lovable; content in the database does not.
- No backend today. Lovable's built-in Supabase ("Lovable Cloud") is the
  backend. It must be enabled once in the Lovable project by the user, which
  provides `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
- Free tier: 1 GB storage → photos must be resized on the phone before upload.
- Must match the existing visual system (cream/ink/blue/gold, chunky keylines,
  `PageHeader`, `Eyebrow`, `ChunkyLink`, display font).

## Approaches considered

1. **Edit on the site with an officer login, backed by Lovable's Supabase —
   chosen.** Matches "edit the week directly / add from my phone". Content
   loads at page-view time, so it is live on save. Cost: one-time backend setup.
2. Google Sheet as the content source, photos in Drive. No login, but editing
   never happens on the site and Drive-hosted images are unreliable.
3. Git-based CMS at `/admin` committing to GitHub. Rejected because Lovable only
   publishes on a manual click, so phone edits would sit unpublished.

Google Docs are kept as the home for **full lesson notes** (a link per week),
and Google Sheets for **attendance** (embedded on the officer page).

## Design

### Data (Supabase)

`archive_weeks`
| column | type | notes |
|---|---|---|
| id | uuid pk | |
| academic_year | int | start year: `2026` = 2026–27 (Fall 2026, Winter/Spring 2027) |
| quarter | text | `fall` \| `winter` \| `spring` \| `summer` |
| week | int | 0–11, editable; displayed "Week N" |
| session_date | date null | optional, shown if present |
| title | text | e.g. "Opening 1NT" |
| summary | text | plain text, paragraphs on blank lines |
| doc_url | text null | Google Doc link |
| created_at / updated_at | timestamptz | |

`archive_photos` — id, week_id (fk, cascade delete), path (storage key),
caption (text null), position (int), created_at.

`officers` — email (pk). The allowlist of who may edit.

`club_settings` — key (pk), value (text). Holds `attendance_sheet_url`, so
officers can change the sheet without a code change.

Storage bucket `archive-photos`, public read.

**Row-level security**
- `archive_weeks`, `archive_photos`: anyone can read; only signed-in users whose
  email is in `officers` can insert/update/delete.
- Storage `archive-photos`: public read; officer-only write/delete.
- `officers`, `club_settings`: readable and writable **only by officers**.

All of this ships as one SQL migration in `supabase/migrations/`. The user runs
it once by asking Lovable's chat to apply it, then adds officer emails.

### Auth

Supabase email + password. A small **"Officer login"** link in the footer
leads to `/officers`. Anyone can create an account, but only allowlisted emails
get edit rights; anyone else is told "this account isn't on the officer list".
The session persists on the phone, so logging in is a one-time thing per device.

### Archive page (`/archive`)

- Header in the site's `PageHeader` style.
- Year selector (pills: "2026–27", "2025–26"…, newest default), then that
  year's quarters as sections (Fall → Winter → Spring → Summer, only those with
  weeks), each with week cards newest week first.
- Week card: "Week 3 · Oct 17", title, summary, photo strip (tap → full-screen
  viewer), "Full lesson notes ↗" button if `doc_url` is set.
- Empty state for the public: "The archive starts this quarter." No database
  configured (local dev before Cloud is enabled): an empty state that says so,
  not a crash.

**When an officer is signed in**, the same page gains:
- An "**+ Add week**" button per quarter (prefills next week number) and an
  "**+ Add quarter / year**" control.
- Every field on a card becomes editable in place: week number (stepper),
  date, title, summary (auto-growing textarea), doc link. **Autosave** ~800 ms
  after typing stops, with a "Saving… / Saved" indicator and an error state
  with retry.
- "**Add photos**": `<input type="file" accept="image/*" multiple>`, which on a
  phone offers camera or library. Each image is resized in the browser (longest
  edge 1600 px, JPEG ~0.82) and uploaded immediately with a progress
  thumbnail. Photos can be deleted, captioned, and reordered (move left/right).
- Delete week (with confirm).

### Resources page (`/resources`)

- Level tabs: **Novice · Beginner · Intermediate · Advanced**.
- Novice: a short plain-English explanation of the game (the deal, bidding as
  an auction for a contract, play and tricks, scoring in one paragraph), and the
  3–4 best starting links (Bridge with Pete's "learn in 5 minutes", BBO's free
  "Learn to Play Bridge" software, ACBL's learn pages).
- Other levels: three columns/tabs **Bidding / Defense / Declaring**, each a
  short "what to work on at this level" blurb and 2–4 curated links with a
  one-line why. Declaring includes BBO (free robot play and practice hands) and
  problem sites. Every link checked to resolve before shipping.
- **Practice problems**: per level, about six problems spread over bidding,
  defense and declaring. Each shows the hand (and the auction or lead where
  relevant), multiple-choice answers, then the answer with a short explanation.
  Novice gets a few "rules of the game" questions. Scores kept only in the
  browser.
- Content lives in a typed `src/lib/resources.ts` so it can be edited like
  `club.ts`.
- The Game page's existing "Where to learn it on your own time" section is
  shortened to a teaser that links to `/resources`. Its links are folded into
  the new page.

### Officers page (`/officers`)

- Signed out: login / create-account form.
- Signed in, not on the list: a message saying so, plus sign out.
- Signed in officer: **Attendance** — the Google Sheet embedded in an iframe,
  with an always-visible "Open in Google Sheets ↗" button (iPhone Safari often
  blocks the embed's Google login, so the button is the reliable path), and a
  field to change the sheet URL. Plus a short "Editing the archive" tip and a
  link to `/archive`. Sign out.
- Access to the sheet itself is still governed by Google sharing, so the page
  adds no new exposure of names.

### Navigation

Navbar: Home · The Game · Sessions · Archive · Resources · Join. Spacing is
tightened so six links fit at the `md` breakpoint. Footer pages list matches,
and the "Officer login" link goes in the footer.

## Left to the builder

- Component breakdown, query layer (`@tanstack/react-query` is already
  installed), and exact styling within the existing system.
- Exact resource links and problem content, within the structure above. Every
  link must be verified and every problem double-checked.

## Calls I made (for the user to check)

- Years are labelled **"2026–27"**, not "2026", so Winter and Spring 2027 sit
  with Fall 2026 the way UCLA counts the year.
- Week numbers run 0–11 (UCLA has a Week 0 in Fall, and finals week).
- Login is email + password, with an officer email allowlist that is not
  invite-only, because Lovable Cloud makes adding users by hand awkward.
- Officer login lives in the footer, not the navbar.
- Summaries are plain text; formatting lives in the linked Google Doc.
