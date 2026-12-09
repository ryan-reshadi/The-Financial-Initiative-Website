# Opportunities — The Financial Initiative Website — 2026-12-09

## What this project is

The Financial Initiative is a student-led nonprofit. This repository is its public website: a static React 18 and Vite single-page app with six routes, no backend, and no database. Students, educators, and partner organizations use it to learn about free workshops, read the advocacy letter, follow the newsletter, and contact the team. The contact form opens the visitor's email app.

## Scope of this pass

This is a feature pass. The request was for improvements that extend the site, not a bug audit. I looked for unfinished promises, friction in the core loop, unused data, and capabilities the site already implies. Repair findings are out of scope.

## What I read

- `README.md`, `package.json`, `index.html`, `vite.config.js`, `vercel.json`, `playwright.config.js`
- All six pages: `src/pages/*.jsx`
- Shared components and hooks: `src/components/*.jsx`, `src/hooks/*.js`
- Data: `src/data/programs.js`, `src/data/news.js`, `src/data/team.js`
- Styles: `src/styles/tokens.css`, `base.css`, `components.css` (2,172 lines total)
- Tests: `tests/site.spec.js`
- Git history and working tree (clean, `main`)

## Checks run

| Command | Result |
|---|---|
| `npm run build` | Not run in this planning pass. The implementation pass must run it. |
| `npm run test:e2e` | Not run in this planning pass; it starts a dev server. The last local result is `passed` in `test-results/.last-run.json`. |
| `git status --short` | Clean before this pass. |

## Opportunities

| ID | Stage | Opportunity | Evidence | Why it follows | Effort |
|---|---|---|---|---|---|
| O1 | Choose | Program detail pages | Every card links to `/get-involved` (`src/pages/Programs.jsx:37-39`). Descriptions and tags already exist in `src/data/programs.js:4-35`. | Visitors cannot judge one workshop against another before they ask for it. | M |
| O2 | Request | Structured workshop request | The form has only name, email, organization, and message (`src/pages/GetInvolved.jsx:33`). It sets the email link (`:74`) and then shows "Message Sent!" (`:77`). | The team must reply to ask which workshop, what format, and how many students. | M |
| O3 | Learn | Money tools | The site teaches about money but has no practice. `50/30/20 Rule` and `Compound Interest` are already topics (`src/data/programs.js:9,15`). | A financial literacy nonprofit should let students try the ideas, not only read about them. | M |

## Plans written

- [O1 — Program detail pages](plans/01-program-detail-pages.md) — gives each workshop a shareable page and a direct request link.
- [O2 — Structured workshop request](plans/02-structured-workshop-request.md) — collects the details the team needs and stops claiming a message was sent when it was not.
- [O3 — Money tools](plans/03-money-tools.md) — adds a budget splitter and a compound growth estimate that feed back into the workshops.

## Direction

Learn → choose → request. O3 gives a student a reason to use the site. O1 helps them choose. O2 turns that choice into a useful email. Each plan can ship alone; the plans note the small links between them. Together they form one path. The design note is at [`docs/superpowers/specs/2026-12-09-learning-path-design.md`](../../superpowers/specs/2026-12-09-learning-path-design.md).

## Decisions before build

- **Session length and format:** not confirmed. Plans 01 and 03 omit them until the team answers.
- **Email app or real delivery:** the plans keep the documented `mailto:` flow. A real form service needs a provider, a secret, and a cost. See [plan 02](plans/02-structured-workshop-request.md#open-questions).
- **"Tools" nav label:** plan 03 uses it. If the header is too tight, place the tools under Programs or use a shorter label. See [plan 03](plans/03-money-tools.md#open-questions).

Each plan ends with its own open questions: [plan 01](plans/01-program-detail-pages.md#open-questions), [plan 02](plans/02-structured-workshop-request.md#open-questions), [plan 03](plans/03-money-tools.md#open-questions).

## Considered and rejected

- **More static copy or testimonials first.** Testimonials would help trust, but there are no approved quotes, names, or photos in the repository. Writing them would invent claims.
- **A blog or CMS.** The News page already points to Substack. A second publishing system adds maintenance without a proven need.
- **Online booking and payments.** Workshops are free and arranged by email. Booking software adds a service, a calendar, and a cost before the request flow is measured.
- **Accounts, saved plans, or a student dashboard.** These need a backend and a privacy policy. They are too large for this pass and not needed to prove the path.
- **Site search.** Six pages do not need search. The header already fits the primary routes.
- **Live market data.** A nonprofit should not imply investment advice. Static, clearly labelled estimates are safer.

## Runner-up briefs

### Impact stories

Add a short stories section to Home and About with real student or educator quotes, a name, a role, and a photo. Why it follows: the site claims 2,000+ students and 12 countries but shows no voices. Smallest test: three approved quotes on the About page. Cost: content collection and photo permissions. Risk: invented or stale quotes damage trust.

### Latest Substack issues on News

Show the latest three issues on the News page with title, date, and link. Options are a Substack embed or a build-time RSS read. Why it follows: the page currently sends readers away with no preview. Cost: a third-party frame and tracking, or a build that depends on the network. Risk: the page breaks when Substack changes its feed or embed. Decide the tracking trade-off first.

### Chapter or ambassador program

Add a page that explains how a student starts a local chapter, with requirements and an interest form. Why it follows: the site says "student-led" and "12 countries", and volunteers already appear in Get Involved. Cost: the operating model must exist before the page. Risk: a page that promises support the team cannot give.

## How we would know it worked

- Request emails contain a program, format, and group size.
- The new program pages and `/tools` get views in the existing analytics property.
- The team spends less time asking follow-up questions before a session is booked.
- No new tracking code is added in this pass.

## Limits of this pass

I did not audit bugs, run a build, or run the E2E suite. The planning pass was limited to documents, so the dev server was not started. I did not read the built `dist/` output, the PDFs, or the partner image files. I did not interview the team, so session length, format, and outcome copy still need confirmation. No product code was changed.
