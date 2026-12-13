# Bridge Club @ UCLA

The club website. **Fridays, 6–8 PM** — free pizza, $15/hour to learn, no experience needed.

![The home page](docs/screenshots/after-home-hero.jpg)

- **Discord** — https://discord.gg/BXm7HPEuHQ
- **Instagram** — [@bridgeclubucla](https://www.instagram.com/bridgeclubucla/)

---

## Running it

Needs Node 18+ and npm.

```sh
npm install
npm run dev      # http://localhost:8080
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload on port 8080 |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the built `dist/` locally |
| `npm run lint` | ESLint over the whole project |
| `npm test` | Unit tests (Vitest) |
| `node scripts/check-links.mjs` | Checks every link on the Resources page still loads |

Stack: **Vite + React 18 + TypeScript + Tailwind CSS**, with [shadcn/ui](https://ui.shadcn.com/) primitives and React Router.

---

## Editing the site

Almost everything an officer needs to change lives in **one file**: [`src/lib/club.ts`](src/lib/club.ts).

| To change… | Edit |
| --- | --- |
| Meeting day, time, or room | `CLUB.meets` in `src/lib/club.ts` |
| Discord invite or Instagram handle | `CLUB.discord` / `CLUB.instagram` |
| The stipend amount or its condition | `CLUB.pay` |
| Resources page links and practice problems | [`src/lib/resources.ts`](src/lib/resources.ts), then run `npm test` and `node scripts/check-links.mjs` |
| Archive write-ups and photos | On the site: sign in at `/officers` (footer → "Officer login"), then edit on `/archive` |
| Who can edit the archive | The `officers` table (see below) |
| Photos | Drop optimised JPEGs in `src/assets/photos/`, then update the imports at the top of the relevant page |
| Page copy | The page files in `src/pages/` |

Because the meeting details are read from `CLUB.meets` everywhere, changing the room in `club.ts` updates the hero, the Sessions page, the footer, and the meta description at once.

### Project layout

```
src/
  lib/club.ts            All club facts
  lib/resources.ts       Resources page: links by level and skill, practice problems
  lib/archive.ts         Archive types and sorting (pure, tested)
  lib/archiveApi.ts      Archive reads/writes and photo upload (Supabase)
  lib/supabase.ts        Database client — null until Lovable Cloud is on
  components/
    BearMark.tsx         The club bear, traced from the printed flyer (one SVG path)
    Navbar.tsx           Sticky nav
    Footer.tsx
    Bits.tsx             Shared pieces: buttons, photo cards, playing cards, page headers
    FinesseDemo.tsx      The playable bridge puzzle on the Game page
    ui/                  shadcn/ui primitives (mostly unused)
  pages/
    Home.tsx             /
    AboutPage.tsx        /about  → "The Game"
    Events.tsx           /events → "Sessions"
    JoinUs.tsx           /join
    Archive.tsx          /archive   — public, editable in place by officers
    Resources.tsx        /resources — study guide by level + practice problems
    Officers.tsx         /officers  — officer login and attendance sheet
    NotFound.tsx
  assets/photos/         Club photos, resized to 1400px and compressed
  index.css              Design tokens — colours, type, the reusable flyer devices
public/                  Favicons (the bear), robots.txt
source-images/           Original full-res photos and flyers (gitignored, not deployed)
```

### Turning on the archive (one time)

The Archive and officer login need a database. The site uses Lovable's built-in Supabase ("Lovable Cloud"). Until it's on, `/archive` and `/officers` show a friendly "not connected yet" message.

1. **Enable Cloud.** In the Lovable project, open Cloud and turn it on. Lovable writes `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` into `.env`.
2. **Create the tables.** In Lovable's chat, ask: *"Apply the SQL migration in `supabase/migrations/20261213000000_archive.sql`."* It creates the archive tables, the `archive-photos` bucket, and the permissions: anyone can read the archive, only officers can write.
3. **Keep email confirmation on.** In Cloud → Auth settings, make sure **Confirm email** is enabled (don't let Lovable turn on auto-confirm). Officer access is matched on email, so without confirmation anyone could sign up with an officer's address first.
4. **Make yourself an officer.** Create and confirm your account at `/officers` *before* your email goes on the list, then ask Lovable's chat to run
   `insert into public.officers (email) values ('your-email@g.ucla.edu');` (lower-case), once per officer.
5. **Publish** in Lovable.

After that, archive edits made on the site go live immediately with no republishing. Only code changes need the Publish button.

On `/officers`, paste the attendance Google Sheet's link once. The page embeds it and keeps an "Open in Google Sheets" button, since iPhones often block the embedded view. Who can see the sheet is still controlled by its Google sharing settings.

### Design system

Every colour is sampled directly from the club's own printed flyers, so the site and the Instagram posts match. Tokens live at the top of [`src/index.css`](src/index.css).

| Token | Hex | Used for |
| --- | --- | --- |
| `--blue` | `#004aad` | The dominant field — nav, hero, headers |
| `--blue-deep` / `--blue-ink` | darker blues | Depth, the dark "table" panels |
| `--gold` | `#c2a54c` | Display type, buttons, the bear |
| `--red` | `#bf1b2c` | Hearts and diamonds, accents |
| `--cream` | warm off-white | Paper background |
| `--ink` | near-black | Text and the keyline borders |

Type is **Bevan** (the heavy slab from the flyers) for display and **Bitter** for body copy.

Three reusable classes carry the flyer's look:

- `.text-stamp` — the hard black offset shadow under gold headlines
- `.keyline` — the white callout box: fat black border, hard offset shadow
- `.photo-card` — photos hung like dealt cards, tilted, straightening on hover

---

## The redesign

The site was originally generated by [Lovable](https://lovable.dev/) and rebuilt from scratch in early 2026 (with [Claude Code](https://claude.com/claude-code)). The original build is still live at **https://ucla-bridge-hub.lovable.app/** until the next deploy, so the before/after below can be checked against the real thing.

### What was wrong

The first version looked like a generic AI template, and none of it was actually *us*:

- Four AI-generated stock images — men in suits around a green baize table, blurred students on a leafy quad. Nobody in any of them had ever been to a session.
- A muted green-and-gold palette invented from nothing, ignoring the blue-and-gold identity already used on every flyer and Instagram post.
- Vague copy — "Master the world's greatest card game", "Sharpen Your Mind" — that never mentioned the three things people actually turn up for.
- Rows of identical icon-in-a-circle cards.

### Before → after

**Home page**

| Before | After |
| --- | --- |
| <img src="docs/screenshots/before-home-hero.jpg" width="100%"> | <img src="docs/screenshots/after-home-hero.jpg" width="100%"> |
| AI stock photo, invented green palette, "Master the world's greatest card game" | Real photos from last year's sessions, the club's own blue and gold, and the actual pitch |

**Why join**

| Before | After |
| --- | --- |
| <img src="docs/screenshots/before-about-whyjoin.jpg" width="100%"> | <img src="docs/screenshots/after-home-whyjoin.jpg" width="100%"> |
| Four identical icon cards: "Sharpen Your Mind", "Build Community"… | The three real reasons — the $15/hour stipend, the free pizza, and the people — at different weights |

**The Game**

| Before | After |
| --- | --- |
| <img src="docs/screenshots/before-home-offer.jpg" width="100%"> | <img src="docs/screenshots/after-game-steps.jpg" width="100%"> |
| Three cards: "Learn & Improve", "Build Community", "Compete & Win" | The four phases of a hand, with the auction singled out as the hard one |

### What changed

**The brand came off the flyers, not out of thin air.** The blue (`#004aad`), gold (`#c2a54c`) and card-suit red were sampled pixel-by-pixel from the club's own Canva posters. The bear logo was traced from flyer artwork into a single SVG path ([`BearMark.tsx`](src/components/BearMark.tsx)), so the navbar, the footer, the 404 page, the card backs in the demo and the browser favicon are all literally the same mark.

**Every AI image is gone.** Nine real photos from last year's sessions replaced them, auto-rotated, resized and compressed from ~40 MB down to 1.7 MB total.

**The copy says what the club actually offers** — paid $15/hour for attending at least half of a quarter's sessions, free pizza every week, and a room of about ten people who all learned the game here.

**A playable bridge puzzle** was added to the Game page ([`FinesseDemo.tsx`](src/components/FinesseDemo.tsx)). Rather than explaining a finesse in prose, it deals a two-card ending and lets you play both of declarer's hands; the defenders play themselves using real principles (second hand low, fourth hand wins cheaply), so there is exactly one order that takes both tricks.

![The interactive finesse](docs/screenshots/after-game-demo.jpg)

**Researched resources.** The Game page links six vetted places to learn bridge, including [ACBL College Bridge Online](https://acbl.org/cbo/) — a college-students-only club with masterpoint tournaments, free beyond the $5/year student ACBL membership.

**Housekeeping.** Discord and Instagram are presented as equal channels; the Lovable favicon and placeholder asset were removed; the site is responsive down to 390px and passes `tsc` and a production build clean.

> **Note on linting:** `npm run lint` reports 2 errors and 7 warnings, all of them in the untouched `src/components/ui/` shadcn files that shipped with the original scaffold. Everything outside that directory is clean — check with
> `npx eslint src --ignore-pattern "src/components/ui/**"`.

---

## Deploying

`npm run build` produces a static `dist/` folder — deploy it anywhere that serves static files (Vercel, Netlify, GitHub Pages, Cloudflare Pages).

Because the site is a single-page app with client-side routing, the host must rewrite unknown paths to `index.html`, or `/about` will 404 on a hard refresh.
