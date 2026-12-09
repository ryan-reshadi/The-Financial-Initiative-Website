# Learning path design — The Financial Initiative website — 2026-12-09

**Status:** approved with the plan · **Scope:** three features · **Runtime:** static React/Vite, no backend

## Intent and why

The site explains a free workshop program well enough to earn interest. It does not help a visitor act on that interest. Every workshop card leads to the same generic contact page. The form asks for a message but not for the program, format, or group size. The site also teaches no money skills directly.

This design turns the site into one path: a student tries a money tool, sees the workshop that teaches it, and requests that workshop with the details the team needs. The work stays inside the current static setup.

## Who it serves

- Students who want to understand money and find a free workshop.
- Educators and administrators who compare workshops and request one for a class.
- Partner organizations that want a session or a partnership.

## Goals

1. Give each workshop a shareable page with what the session covers and what students leave with.
2. Let a visitor request a named workshop with format, preferred month, and group size in one step.
3. Give students two small, honest practice tools that use the workshop topics.
4. Keep the site static: no backend, no new service, no new dependency, no data storage.
5. Reuse the existing visual language: display and serif type, red accent, warm sections, card and form patterns.

## Non-goals

- Real form delivery, autoresponder, calendar booking, or payments.
- A CMS, blog, accounts, saved results, or a student dashboard.
- Live market data, personalized advice, or projected returns presented as likely.
- A site-wide 404 page, site-wide metadata, or an audit of existing pages.
- New partner or impact content that the team has not approved.

## Anti-goals

- A page that promises a session length or format the team does not offer.
- A calculator that looks like financial advice or hides its assumptions.
- A request flow that still says "Message Sent!" when no email app opened.
- A second way to do something the site already does. The existing form stays the contact path.

## Constraints

- React 18, React Router 6, Vite 6. No new packages for these features.
- The contact form is a `mailto:` form. The README documents this limit. The design must make that limit clear, not hide it.
- No server, so no server-side rendering and no per-request metadata. Page titles are set in the browser.
- The team is small. Content must be short and editable in `src/data/`.
- WCAG basics: labelled inputs, keyboard access, focus states, reduced motion, readable contrast.
- The site is deployed on Vercel with a catch-all rewrite. New client routes work without a server change.

## Approaches considered

### A. Content expansion first

Add testimonials, an FAQ, and more static sections. It improves trust, but it does not change what a visitor can do. It also needs quotes and photos that do not exist in the repository. Rejected for this pass.

### B. Workshop path only

Add program pages and a structured request. It solves the choose and request stages. It does not give a student a reason to use the site before they are ready to book. It is a good smaller version, but it leaves the "learn" stage empty. Rejected as the full direction; kept as the core of the chosen path.

### C. Learn → choose → request (chosen)

Add two practice tools, program pages, and a structured request. Each stage is visible. The tools are small and static. The program pages give the tools a destination. The request flow gives the team better emails. This is the best fit for the mission and the current code.

## The chosen design

### 1. Money tools (`/tools`)

Two cards:

- **50/30/20 budget splitter.** Input: monthly take-home pay. Output: needs (50%), wants (30%), savings and debt (20%), in dollars.
- **Compound growth estimate.** Inputs: starting amount, monthly contribution, annual return, years. Output: total contributed, estimated growth, estimated balance. A small bar compares contributions with growth.

Both use USD, show assumptions, and carry the line "This is an estimate for learning, not financial advice." Each links to the workshop that teaches the topic: Budgeting & Saving or Investing 101. No data is stored or sent.

### 2. Program detail pages (`/programs/:slug`)

Five pages, one per workshop. Each page has:

- The workshop number, title, and existing description.
- The existing topic tags.
- Three "what you leave with" bullets, drawn from the existing description and topics.
- A "Request this workshop" button to `/get-involved?program=<slug>#contact-form`.
- A link back to all programs.

No session length or format is shown until the team confirms one. A bad slug redirects to `/programs`.

### 3. Structured request (`/get-involved`)

The existing form gains:

- Program: general question, five workshops, or custom session.
- Format: no preference, in person, or virtual.
- Preferred month (optional).
- Group size (optional).

A `?program=` value preselects the program. The email body is labelled and includes only the fields the visitor filled. After submit, the page says "Check your email app", offers a copy-details button, and shows the organization email as a fallback. It never claims the message was sent.

The two workshop-related actions on Get Involved ("Request a session" and "Book a session") point to the form. Volunteer and partner actions keep their email links.

## User flow

```
Home / Tools
   ├─ try a budget or growth estimate
   └─ follow the tool's workshop link
            ↓
Programs → Program detail (what you leave with)
            ↓
"Request this workshop"
            ↓
Get Involved form, program preselected
            ↓
Email app with a complete request
   └─ if no app opens: copy details or email directly
```

## Design decisions

- **One form, not a second request page.** The existing Get Involved page already owns contact. A second page would duplicate validation, styles, and tests. The query parameter makes the form specific without adding a route.
- **Data-driven program pages.** `src/data/programs.js` already holds the content. Add `slug` and `outcomes` there. Do not hand-build five page files.
- **Email stays.** Real delivery needs a service, a key, and a monthly cost. That is a separate decision. The design fixes the false success state and makes the fallback clear.
- **No chart library.** One two-part CSS bar and formatted numbers are enough to show the idea. A library would add weight for one page.
- **Request email format has one owner.** A pure `buildRequestEmail` helper builds the subject and body. The page owns form state, validation, and the mail link.
- **Each tool owns its state.** `BudgetTool` and `CompoundTool` are local components in `Tools.jsx`; one tool's changes cannot reset the other.
- **No new dependency for metadata.** A small `usePageMeta` hook sets the title and description for the new pages and restores the previous values on unmount.

## What is left to the builder

- Draft the three outcome bullets per workshop from existing copy. Ask the team to confirm them.
- Decide whether to show a session length or format after the team answers.
- Choose the exact default values for the tools. Recommended: $3,000 income; $1,000 starting amount, $100 monthly, 7%, 10 years.
- Write the validation messages and the copy-failure fallback.
- Add the CSS for the new pages and the tests listed in each plan.

## Success signals

- Request emails name a workshop and include format and group size.
- The program pages and `/tools` get views.
- Fewer reply rounds before a session is booked.
- No increase in support questions about whether a message was sent.

## Risks and mitigations

| Risk | Mitigation |
|---|---|
| Unverified session claims | Use only existing copy; leave format out until confirmed. |
| Calculator looks like advice | State assumptions, label estimates, add the disclaimer, use fixed ranges. |
| Email app does not open | Show "Check your email app", a copy button, and the direct address. |
| New routes break deep links on Vercel | The existing catch-all rewrite already serves `index.html`; test direct URLs. |
| Content drift between cards and detail pages | Both read from `src/data/programs.js`. |
| Title or meta leaks between routes | The hook restores the previous values on unmount. |

## Approval

This design was approved with the plan on 2026-12-09. The next step is the three plans in `docs/improvements/2026-12-09/plans/`. No product code is part of this design pass.
