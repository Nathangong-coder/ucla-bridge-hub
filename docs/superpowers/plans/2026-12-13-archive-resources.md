# Archive, Resources & Officers Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a phone-editable session Archive, a levelled self-study Resources tab with practice problems, and an officer-only Officers page with the attendance sheet.

**Architecture:** Public pages stay static React. Archive content and auth go through Supabase (Lovable Cloud), read at page view, so edits are live without republishing. Pure logic (grouping, URL safety, image sizing, autosave timing, resource data integrity) lives in `src/lib/*` and is unit-tested with Vitest. UI is verified by `npm run build`, `npm run lint`, and a browser pass.

**Tech Stack:** Vite 5, React 18, TypeScript, Tailwind, shadcn/ui, @tanstack/react-query (already installed), `@supabase/supabase-js` (new), Vitest (new, dev).

**Spec:** `docs/superpowers/specs/2026-12-13-archive-resources-design.md`

## Global Constraints

- Env vars: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` (Lovable Cloud's names). Missing vars must never crash a page.
- Tables: `archive_weeks`, `archive_photos`, `officers`, `club_settings`. Bucket: `archive-photos` (public read).
- Quarters, in display order: `fall`, `winter`, `spring`, `summer`. `academic_year` is the start year; it is displayed as `"2026–27"` (en dash).
- Week range: 0–11, displayed `"Week N"`.
- Photo resize: longest edge 1600 px, JPEG quality 0.82.
- Autosave delay: 800 ms after the last keystroke.
- Settings key for the sheet: `attendance_sheet_url`.
- Routes: `/archive`, `/resources`, `/officers`. Nav order: Home · The Game · Sessions · Archive · Resources · Join.
- Visual system: reuse `PageHeader`, `Eyebrow`, `ChunkyLink`, `keyline`, `PlayingCard`, and the cream/ink/blue/gold tokens. No new fonts or colours.
- User-entered URLs render only if `http(s):`.
- Every external link in `resources.ts` must return 2xx/3xx before shipping.

## Review Focus

1. **Supabase not configured** (local dev, or before Lovable Cloud is on): `/archive` shows an explanatory empty state, `/officers` says login is unavailable, and nothing throws. Test: `getSupabase()` returns `null` without env (Task 1).
2. **A `javascript:` or garbage doc link typed by an officer**: rendered as no link at all. Test: `safeHttpUrl` cases (Task 2).
3. **Leaving the page mid-typing** (phone locks, back button): the pending autosave still fires. Test: `flush()` saves immediately and cancels the timer (Task 3).
4. **A batch of large phone photos where one upload fails**: the others still upload, and the failed one shows an error with retry. Covered by `uploadPhotos` returning per-file results, checked in the browser pass (Task 6).
5. **Two weeks with the same number in one quarter, or a week edited to clash**: both still display, in a stable order (week desc, then date desc, then created_at desc). Test: `groupWeeks` tie ordering (Task 2).

---

### Task 1: Tooling, Supabase client, database migration

**Files:**
- Modify: `package.json` (add `@supabase/supabase-js`; dev `vitest`; script `"test": "vitest run"`)
- Create: `src/lib/supabase.ts`, `src/lib/supabase.test.ts`
- Create: `supabase/migrations/20261213000000_archive.sql`

**Interfaces:**
- Produces: `getSupabase(): SupabaseClient | null` (memoised; `null` when either env var is empty); `PHOTO_BUCKET = "archive-photos"`.

- [ ] Install: `npm i @supabase/supabase-js && npm i -D vitest`
- [ ] Test `supabase.test.ts`: with `vi.stubEnv("VITE_SUPABASE_URL", "")`, `getSupabase()` is `null`. Run `npx vitest run src/lib/supabase.test.ts` and expect FAIL (module missing).
- [ ] Implement `getSupabase` with `createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true } })`, reading `import.meta.env` at call time. Run the test and expect PASS.
- [ ] Write the migration: the four tables as in the spec (`archive_weeks.quarter` gets a check constraint on the four values; `week` a check of 0–11; `updated_at` trigger); `archive_photos.week_id` references `archive_weeks(id) on delete cascade`; `is_officer()` SQL function `security definer` returning `exists(select 1 from officers where lower(email) = lower(auth.jwt()->>'email'))`; RLS enabled on all four. Policies: public `select` on weeks and photos; officer-only `insert/update/delete` on weeks and photos; officer-only all on `officers` and `club_settings`. Bucket `archive-photos` inserted `public = true` with storage policies giving officer-only insert/update/delete on `bucket_id = 'archive-photos'`. Finish with a commented line `-- insert into officers(email) values ('you@g.ucla.edu');`.
- [ ] Commit: `feat: add Supabase client, archive schema and test runner`

### Task 2: Archive domain logic

**Files:**
- Create: `src/lib/archive.ts`, `src/lib/archive.test.ts`

**Interfaces:**
- Produces:
  - `type Quarter = "fall" | "winter" | "spring" | "summer"`; `QUARTERS: Quarter[]` (display order); `QUARTER_LABEL: Record<Quarter, string>`
  - `type ArchiveWeek = { id; academic_year: number; quarter: Quarter; week: number; session_date: string | null; title: string; summary: string; doc_url: string | null; created_at: string; photos: ArchivePhoto[] }`
  - `type ArchivePhoto = { id; week_id; path; caption: string | null; position: number }`
  - `formatAcademicYear(y: number): string`
  - `groupWeeks(weeks: ArchiveWeek[]): { year: number; quarters: { quarter: Quarter; weeks: ArchiveWeek[] }[] }[]`: years desc, quarters in reverse `QUARTERS` order (the latest quarter first), weeks sorted week desc → session_date desc → created_at desc; photos sorted by position asc.
  - `nextWeekNumber(weeks: ArchiveWeek[]): number`: max + 1, clamped to 11; 1 if the list is empty.
  - `currentAcademicYear(d: Date): number`: month ≥ September (index 8) → that year, else year − 1.
  - `safeHttpUrl(s: string | null): string | null`
  - `paragraphs(s: string): string[]`: split on blank lines, trimmed, empties dropped.

- [ ] Tests (one `it` each): `formatAcademicYear(2026) === "2026–27"`, `formatAcademicYear(2099) === "2099–00"`; `groupWeeks` puts 2026 before 2025, `winter` before `fall` within one year, and two `week: 3` entries ordered by `session_date` desc; `nextWeekNumber([]) === 1`, `([w 10, w 11]) === 11`; `currentAcademicYear(new Date(2026, 8, 1)) === 2026`, `(new Date(2027, 2, 1)) === 2026`; `safeHttpUrl("javascript:alert(1)") === null`, `("docs.google.com/x") === null`, `("https://docs.google.com/d/1") === "https://docs.google.com/d/1"`, `(null) === null`; `paragraphs("a\n\n\n b \n\n") ` → `["a","b"]`.
- [ ] Run `npx vitest run src/lib/archive.test.ts` and expect FAIL.
- [ ] Implement (use `new URL()` inside try/catch for `safeHttpUrl`).
- [ ] Run and expect PASS. Commit: `feat: archive grouping and URL helpers`

### Task 3: Autosaver and image sizing

**Files:**
- Create: `src/lib/autosave.ts`, `src/lib/autosave.test.ts`, `src/lib/images.ts`, `src/lib/images.test.ts`
- Create: `src/hooks/useAutosave.ts`

**Interfaces:**
- Produces:
  - `type SaveStatus = "idle" | "pending" | "saving" | "saved" | "error"`
  - `class Autosaver<T> { constructor(save: (v: T) => Promise<void>, onStatus: (s: SaveStatus) => void, delayMs = 800); push(v: T): void; flush(): Promise<void>; retry(): Promise<void>; dispose(): void }`. Only the latest pushed value is saved. `retry` re-saves the last failed value.
  - `useAutosave<T>(save, delayMs?): { status: SaveStatus; push: (v: T) => void; retry: () => void }`. Flushes on unmount and on `visibilitychange` to hidden.
  - `fitWithin(w: number, h: number, max = 1600): { width: number; height: number }`: never upscales; rounds.
  - `resizeImage(file: File, max = 1600, quality = 0.82): Promise<Blob>`: `createImageBitmap` → canvas → `toBlob("image/jpeg")`. If decoding fails, return the original file.

- [ ] Autosave tests with `vi.useFakeTimers()`: three `push`es within 800 ms → `save` called once with the last value after `advanceTimersByTime(800)`; `flush()` before the timer fires → saved immediately, and no second save after the timer would have fired; `save` rejects → status ends `"error"`, `retry()` calls `save` again with the same value; status sequence on success is `pending → saving → saved`.
- [ ] Image tests: `fitWithin(4032, 3024)` → `{width:1600,height:1200}`; `fitWithin(3024, 4032)` → `{width:1200,height:1600}`; `fitWithin(800, 600)` → unchanged.
- [ ] Run both and expect FAIL. Implement. Run both and expect PASS.
- [ ] Commit: `feat: debounced autosaver and photo resize helpers`

### Task 4: Data layer and auth hooks

**Files:**
- Create: `src/lib/archiveApi.ts`, `src/hooks/useOfficer.ts`

**Interfaces:**
- Consumes: `getSupabase`, `PHOTO_BUCKET`, the types from Task 2, `resizeImage`.
- Produces:
  - `useArchiveWeeks(): UseQueryResult<ArchiveWeek[]>` (query key `["archive"]`; selects `*, photos:archive_photos(*)`; returns `[]` when there's no client)
  - `photoUrl(path: string): string` (public URL)
  - `createWeek(input: { academic_year; quarter; week; title?: string }): Promise<ArchiveWeek>`
  - `updateWeek(id: string, patch: Partial<Pick<ArchiveWeek,"week"|"session_date"|"title"|"summary"|"doc_url">>): Promise<void>`
  - `deleteWeek(id: string): Promise<void>` (also removes its storage objects)
  - `uploadPhotos(weekId: string, files: File[], startPosition: number, onEach: (i: number, r: { ok: true; photo: ArchivePhoto } | { ok: false; error: string }) => void): Promise<void>`: sequential, each file independent, path `${weekId}/${crypto.randomUUID()}.jpg`
  - `updatePhoto(id, patch: { caption?: string | null; position?: number })`, `deletePhoto(photo: ArchivePhoto)`
  - `getSetting(key: string): Promise<string | null>`, `setSetting(key: string, value: string): Promise<void>`
  - `useOfficer(): { configured: boolean; loading: boolean; session: Session | null; isOfficer: boolean; signIn(email, pw): Promise<string | null>; signUp(email, pw): Promise<string | null>; signOut(): Promise<void> }`. `isOfficer` comes from `rpc("is_officer")`, re-checked on auth change; sign-in/up return an error message or null.
- [ ] Implement. Mutations throw `Error` with Supabase's message. Callers invalidate `["archive"]`.
- [ ] Verify with `npx tsc -p tsconfig.app.json --noEmit` (no errors) and `npx vitest run` (all pass).
- [ ] Commit: `feat: archive data layer and officer auth hook`

### Task 5: Archive page (read view)

**Files:**
- Create: `src/pages/Archive.tsx`, `src/components/archive/WeekCard.tsx`, `src/components/archive/PhotoViewer.tsx`
- Modify: `src/App.tsx` (route `/archive`)

**Interfaces:**
- Consumes: `useArchiveWeeks`, `groupWeeks`, `formatAcademicYear`, `QUARTER_LABEL`, `paragraphs`, `safeHttpUrl`, `photoUrl`, `useOfficer`.
- Produces: `WeekCard({ week, editable }: { week: ArchiveWeek; editable: boolean })`. When `editable`, it renders `WeekEditor` (Task 6) instead of the read view. `PhotoViewer({ photos, index, onClose })`: a full-screen dialog with swipe/arrow navigation, using the shadcn `Dialog`.

- [ ] `PageHeader` eyebrow "Archive", title "Every Friday, / on the record.", plus a lede about what was taught and who was there.
- [ ] Year pills (selected defaults to the newest year with data); quarter sections with a heading like "Fall 2026"; week cards. The card's read view: eyebrow `Week N · Oct 17`, display-font title, summary paragraphs, a photo strip (horizontal scroll on mobile, lazy `<img>`), and a `ChunkyLink` "Full lesson notes ↗" when `safeHttpUrl(doc_url)` is set.
- [ ] States: loading skeleton; error with retry; no client → "The archive isn't connected yet"; no weeks → "The archive starts this quarter."
- [ ] Verify with `npm run build` (succeeds) and `npm run dev`: `/archive` renders the not-connected state with no console errors.
- [ ] Commit: `feat: public archive page`

### Task 6: Archive editing for officers

**Files:**
- Create: `src/components/archive/WeekEditor.tsx`, `src/components/archive/PhotoManager.tsx`, `src/components/archive/AddWeek.tsx`
- Modify: `src/pages/Archive.tsx`

**Interfaces:**
- Consumes: `useAutosave`, `updateWeek`, `createWeek`, `deleteWeek`, `uploadPhotos`, `updatePhoto`, `deletePhoto`, `nextWeekNumber`, `currentAcademicYear`.
- Produces: `WeekEditor({ week })`, `PhotoManager({ week })`, `AddWeek({ year, quarter?, weeks })`.

- [ ] When `isOfficer`, show a gold strip under the header: "Editing on: changes save automatically" with a sign-out link.
- [ ] `WeekEditor`: a week stepper (−/+, clamped 0–11), a date input, a title input, an auto-growing summary textarea, and a doc URL input that shows an inline "must start with https://" hint when `safeHttpUrl` rejects a non-empty value (the value still saves). One `useAutosave` per card saves the patch. A status chip shows Saving… / Saved / "Couldn't save — retry". Delete week goes through a shadcn `AlertDialog` confirm.
- [ ] `PhotoManager`: an "Add photos" button wrapping `<input type="file" accept="image/*" multiple>`. While uploading, show local `URL.createObjectURL` previews with a spinner, then an error and retry button for any failed file. Each existing photo has a caption input (autosaved), ←/→ buttons that swap `position` with its neighbour, and delete.
- [ ] `AddWeek`: per quarter, "+ Add week" creates `{year, quarter, week: nextWeekNumber(weeks)}`. At the top, "+ Add quarter" opens a small form (year select: current academic year ±1 plus existing years; quarter select) and creates that quarter's first week (`week: 1`, or `0` for fall). Refetch after each create.
- [ ] Verify with `npm run build` and `npm run lint` (no new errors). The browser check waits for the end-to-end pass in Task 10.
- [ ] Commit: `feat: in-place archive editing with autosave and phone photo upload`

### Task 7: Officers page

**Files:**
- Create: `src/pages/Officers.tsx`
- Modify: `src/App.tsx` (route `/officers`), `src/components/Footer.tsx` (an "Officer login" link under Pages, styled smaller and dimmer)

**Interfaces:**
- Consumes: `useOfficer`, `getSetting`, `setSetting`.

- [ ] States: not configured → an explanation; signed out → email/password form with Sign in / Create account tabs (when sign-up needs email confirmation, show "check your email"); signed in but not an officer → "`{email}` isn't on the officer list — ask an officer to add you" plus sign out; officer → the dashboard.
- [ ] Dashboard: an **Attendance** card. If `attendance_sheet_url` is set: an "Open in Google Sheets ↗" `ChunkyLink` above an `<iframe>` (h-[70vh], `src` = the sheet URL with `/edit…` normalised to `/edit?rm=minimal`), with a note that if the embed is blank, the button always works. A "Change sheet" input saves through `setSetting`, accepting only `https://docs.google.com/spreadsheets/` URLs. Then an **Archive** card that links to `/archive` and explains that editing happens in place there. Sign out.
- [ ] Verify with `npm run build`. In dev, `/officers` shows the not-configured state.
- [ ] Commit: `feat: officer login and attendance page`

### Task 8: Resources content

**Files:**
- Create: `src/lib/resources.ts`, `src/lib/resources.test.ts`
- Modify: `src/lib/club.ts` (remove `RESOURCES`; its entries move into `resources.ts`)

**Interfaces:**
- Produces:
  - `type Level = "novice" | "beginner" | "intermediate" | "advanced"`; `type Skill = "bidding" | "defense" | "declaring"`
  - `type Link = { name: string; href: string; host: string; why: string }`
  - `type Hand = { S: string; H: string; D: string; C: string }` (ranks like `"AKJ4"`, `"—"` for a void)
  - `type Problem = { id: string; level: Level; skill: Skill | "rules"; prompt: string; hand?: Hand; dummy?: Hand; auction?: string[]; options: string[]; answer: number; explanation: string }`
  - `NOVICE: { intro: string[]; steps: { title: string; body: string }[]; links: Link[] }`
  - `LEVELS: Record<Exclude<Level,"novice">, { blurb: string; skills: Record<Skill, { focus: string; links: Link[] }> }>`
  - `PROBLEMS: Problem[]`
- [ ] Tests: every level other than novice has all three skills, each with 2–4 links; Declaring in each level includes a `bridgebase.com` link; every href starts with `https://`; problem ids are unique; every `answer` is a valid index; every `Hand` has exactly 13 cards and no card repeats across hand+dummy; each level has ≥ 5 problems; novice problems are all `skill: "rules"`.
- [ ] Run and expect FAIL. Write the content: links researched and checked, and problems written against Standard American / 2/1 conventions with each answer re-derived by hand (count HCP, count tricks). Run and expect PASS.
- [ ] Link check: `node scripts/check-links.mjs` (create it: imports nothing; parses `https://` URLs from `src/lib/resources.ts` with a regex, `fetch` with a GET and a 15 s timeout, prints the status of each, exits 1 on any failure). Expect all OK. Replace any dead or blocked link.
- [ ] Commit: `feat: levelled resource list and practice problems`

### Task 9: Resources page

**Files:**
- Create: `src/pages/Resources.tsx`, `src/components/resources/ProblemCard.tsx`, `src/components/resources/HandDiagram.tsx`
- Modify: `src/App.tsx` (route `/resources`), `src/pages/AboutPage.tsx` (replace the resources grid with a short teaser + `ChunkyLink to="/resources"`)

**Interfaces:**
- Consumes: `NOVICE`, `LEVELS`, `PROBLEMS`, `PlayingCard`, shadcn `Tabs`.
- Produces: `ProblemCard({ problem })` (pick an option → lock it, mark right/wrong, show the explanation; "Try again" resets); `HandDiagram({ hand, label })` (four suit rows using suit glyphs, red for ♥♦).

- [ ] `PageHeader` eyebrow "Resources", title "Get better / between Fridays." Level tabs synced to `?level=`. Novice shows the intro, numbered steps, and links. Other levels show the blurb, then the three skills (stacked on mobile, three columns on `lg`), each with its focus and link cards in the existing card style. A "Test yourself" section lists that level's problems with a running score ("3 / 6").
- [ ] Verify with `npm run build`. In dev, switch every tab and answer one problem per level; there are no console errors and the `/about` teaser link reaches `/resources`.
- [ ] Commit: `feat: resources page with practice problems`

### Task 10: Navigation, docs, end-to-end verification

**Files:**
- Modify: `src/components/Navbar.tsx` (six links; desktop gap from `gap-9` to `gap-6 lg:gap-9`), `src/components/Footer.tsx` (pages list), `README.md` (new pages; the "Turning on the archive" steps: enable Lovable Cloud → ask Lovable chat to run the migration → add officer emails → Publish), `index.html` only if the nav needs it.

- [ ] Verify the navbar at 768 px and 1280 px widths: no wrapping or overlap.
- [ ] Run `npx vitest run && npm run lint && npm run build`: everything passes.
- [ ] Browser pass (dev): every page at phone width (390 px) and desktop. `/archive` and `/officers` show their not-connected states cleanly.
- [ ] Commit: `feat: add Archive and Resources to navigation; document setup`
