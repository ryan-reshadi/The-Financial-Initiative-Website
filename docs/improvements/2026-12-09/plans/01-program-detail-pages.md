# Program detail pages

**Status:** proposed · **Effort:** M · **Confidence:** n/a (feature) · **Stage:** choose

## Problem

A student or educator who wants to compare workshops cannot do it. Every card on `/programs` ends at the same generic contact page (`src/pages/Programs.jsx:37-39`). The card shows a short description and tags, but it does not show what a student leaves with, and it gives no way to ask for that exact workshop. The visitor must remember the title and retype it in a message.

## Evidence

- `src/pages/Programs.jsx:37-39`: every card renders `<Link to="/get-involved">Join this workshop</Link>`.
- `src/data/programs.js:4-35`: five programs already have `num`, `title`, `desc`, and `topics`.
- `src/App.jsx:15-20`: six flat routes; there is no program route.
- `tests/site.spec.js:62-71`: the current test expects the first card to land on `/get-involved`, so it confirms the generic path.

## Desired behaviour

- `/programs/budgeting-saving` (and one slug per program) renders that workshop's page.
- The page shows the title, the existing description, the topic tags, and three "what you leave with" bullets.
- A "Request this workshop" link goes to `/get-involved?program=<slug>#contact-form`.
- A back link returns to `/programs`.
- An unknown slug redirects to `/programs` without an error screen.
- The page title and description match the workshop.
- The page works at 390px and at desktop widths, with keyboard focus visible.

## Approach

Use one data-driven page component and one dynamic route. This follows the existing pattern: page data lives in `src/data/`, pages render from it, and shared components (`HeroBanner`, `Reveal`, `PageLayout`) carry the look.

Alternatives rejected:

- **Accordion on `/programs`.** It hides the content, cannot be shared as a link, and gives search engines and social previews nothing specific. It also makes the Programs page long.
- **Five hand-written page files.** It duplicates the layout five times and lets content drift from `src/data/programs.js`.
- **A separate `/workshops/:slug` section.** It adds a second programs route and splits the navigation. `/programs/:slug` is the expected URL.

## Changes

1. `src/data/programs.js`
   - Add `slug` to each program: `budgeting-saving`, `investing-101`, `credit-debt`, `taxes-income`, `esg-investing`.
   - Add `outcomes`: three short strings per program. Draft them from the existing description and topics. Do not add session length, audience, or format.
   - Keep the existing `num`, `title`, `desc`, and `topics` fields unchanged.
   - Draft outcomes:
     - Budgeting & Saving: "Build a working budget you can use immediately." / "Track income and expenses." / "Start an emergency fund."
     - Investing 101: "Explain how index funds work." / "See how compound interest grows money over time." / "Describe risk tolerance and risk versus return."
     - Credit & Debt: "Understand what makes up a credit score." / "Compare interest rates and their cost." / "Use a credit card responsibly."
     - Taxes & Income: "Read a paycheck and understand W-2 and 1099 forms." / "Know the first steps to file a tax return." / "Understand deductions and credits."
     - ESG & Sustainable Investing: "Explain how ESG ratings work." / "Describe values-aligned portfolios." / "Compare green finance and impact investing options."
   - Ask the team to confirm the wording before release.

2. New `src/hooks/usePageMeta.js`
   - `usePageMeta(title, description)` sets `document.title` and the `meta[name="description"]` content.
   - Save the previous values on mount and restore them on unmount. This prevents a detail page title from leaking onto Home.
   - If the description meta tag is missing, do not create one; leave the page as it is.
   - Do not add a dependency. Do not apply it to the existing pages in this plan; that is a separate site-wide metadata change.

3. New `src/pages/ProgramDetail.jsx`
   - Read `slug` with `useParams`.
   - Find the program with `programs.find((item) => item.slug === slug)`.
   - Call `usePageMeta` before any early return. Use `${program.title} — The Financial Initiative` and `program.desc` when found; otherwise use `Programs — The Financial Initiative` and the site description. This keeps hook order stable.
   - If not found, return `<Navigate to="/programs" replace />`.
   - Render `PageLayout`, `HeroBanner` (badge `Program ${program.num}`, title, no subtitle), and a section.
   - Section layout: left column with the description and a "What you leave with" list; right column with the topics and the request CTA. Use `Reveal` for the list.
   - CTA: a `Link` with class `btn btn--primary`, to `/get-involved?program=<slug>#contact-form`, labelled "Request this workshop".
   - Back link: `<Link className="link-arrow" to="/programs">All programs</Link>`.
   - Do not show a format or duration.
   - Dependency: plan 02 adds the `?program=` preselection. If this plan ships first, the link still opens the form at `#contact-form`; the program is simply not preselected yet.

4. `src/App.jsx`
   - Import `ProgramDetail`.
   - Add `<Route path="/programs/:slug" element={<ProgramDetail />} />` after `/programs`.

5. `src/pages/Programs.jsx`
   - Change the card link to `/programs/<slug>`.
   - Change the label from "Join this workshop" to "View this workshop". The request action now lives on the detail page.
   - Keep the custom-session card as it is. Its email link is the right action because there is no fixed workshop.

6. `src/styles/components.css`
   - Add a `.program-detail` block near the existing `.programs` styles.
   - Suggested structure: two-column grid on desktop (`minmax(0, 1.4fr) minmax(0, 0.8fr)`), one column below 980px.
   - Add `.program-detail__back`, `.program-detail__lede`, `.program-detail__aside`, `.outcomes`, `.outcome`, and `.program-detail__cta`.
   - Reuse `--rule`, `--ink-soft`, `--red`, `--radius-lg`, `--section-y`, and the existing `.tag` styles. Do not add new colors.
   - Add `scroll-margin-top` only if the CTA needs it; the hash target is on another page and is handled in plan 02.

7. `tests/site.spec.js`
   - Update the workshop test: click "View this workshop →" on the first card; expect `/programs/budgeting-saving` and the heading "Budgeting & Saving".
   - Add a loop over the five slugs; expect each detail heading.
   - Add a test that the "Request this workshop" link has `href="/get-involved?program=budgeting-saving#contact-form"`.
   - Add a test that `/programs/not-a-workshop` redirects to `/programs` and shows "Programs Built to Empower".
   - Add a test that the Programs nav link has `aria-current="page"` on `/programs/budgeting-saving`.
   - Keep the existing count of six h3 headings on `/programs`.

8. Small follow-up included with this route: `src/components/Header.jsx`
   - The approved Feature 1 change list did not name this file. It is included because the new nested route would otherwise lose the active state. If scope must stay exact, ship this as a separate one-line change.
   - Treat `/programs/...` as the Programs section for `aria-current`. Use `pathname === link.to || (link.to === '/programs' && pathname.startsWith('/programs/'))`.
   - The mobile menu uses the same link array, so the fix covers both navigation surfaces.
   - Keep all other active states unchanged.

## Content notes

- The outcomes are restatements of existing claims. "Build a working budget" comes from "students leave this session with a real, working budget" (`src/data/programs.js:8`). "Emergency fund" and "expense tracking" are in the topics.
- Do not write "60 minutes", "grades 9–12", "in person", or "virtual" until the team confirms them.
- If the team cannot confirm the outcome copy, ship the pages with the existing description and topics, plus the CTA. A shorter page is better than an invented claim.

## Risks and rollback

- **Content risk:** a bullet that overstates what a session covers. The team review is the control.
- **Route risk:** an unknown slug shows a blank page. The redirect handles it. A site-wide 404 is still missing and is out of scope.
- **Metadata risk:** the hook restores the previous title, so navigation back to Home is clean.
- **Rollback:** remove the route and the card links. The extra data fields are harmless if left in place.

## Verification

- `npm run build` passes.
- `npm run test:e2e` passes on `chromium` and `mobile-chromium`.
- The new tests fail before the route exists and pass after it.
- Manual check: open `/programs/budgeting-saving` directly in the preview, then use the request link and the back link. Check one page at 390px.
- No console errors from the new route.

## Out of scope

- A site-wide 404 page.
- Page titles and descriptions for the existing six routes.
- Booking, dates, a CMS, or per-workshop registration.
- Teacher guides, worksheets, or PDFs.
- Analytics events beyond the existing page views.

## Open questions

- Does the team approve the three outcome bullets for each workshop?
- Does the team want to show a session length or format? If yes, what are the standard values? The page omits them until then.
- Should the cards keep the text "View this workshop" or use "Explore workshop"?
- Should the detail page show a related tool link? Recommended yes, after `/tools` exists.
