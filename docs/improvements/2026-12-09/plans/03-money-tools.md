# Money tools

**Status:** proposed · **Effort:** M · **Confidence:** n/a (feature) · **Stage:** learn

## Problem

The site tells students that free workshops cover budgeting, investing, credit, taxes, and ESG. It gives them no way to try those ideas. A visitor can read five cards and leave. The mission is financial literacy, but the site is still a brochure.

## Evidence

- `src/data/programs.js:9`: Budgeting & Saving already lists the 50/30/20 rule.
- `src/data/programs.js:15`: Investing 101 already lists compound interest.
- `src/App.jsx:15-20`: no `/tools` route.
- `src/components/Header.jsx:7-14` and `src/components/Footer.jsx:6-13`: navigation has no tools entry.
- No page stores or calculates user numbers.

## Desired behaviour

- `/tools` is a public page titled "Money Tools".
- It has two tools:
  - Budget splitter: monthly take-home pay → needs (50%), wants (30%), savings and debt (20%), in dollars.
  - Compound estimate: starting amount, monthly contribution, annual return, years → contributed, growth, total.
- Each tool shows its assumptions and the line "This is an estimate for learning, not financial advice."
- Each tool links to the workshop that teaches it and to a request link for that workshop.
- Results update on a "Calculate" button, not on every keystroke.
- Invalid input shows a clear error and no result. Valid input is formatted as USD.
- The page works with keyboard and at 390px.
- "Tools" appears in the header and footer.

## Approach

Add one page and one pure-math module. Keep the math out of the component so the numbers are easy to check and change. Use plain React state, no chart library. Show the compound result as a two-part CSS bar: contributions and growth.

Alternatives rejected:

- **Inline math in the component.** Harder to review and test; the two formulas are small but easy to get wrong.
- **A chart library.** Adds a dependency and bundle weight for one bar. CSS can show the comparison.
- **A third-party calculator embed.** Adds a frame, tracking, and a visual style that does not match the site.
- **A credit-card payoff tool in v1.** Useful, but it adds another formula and another set of edge cases. Keep v1 to the two topics that already appear on the program cards.

## Changes

1. New `src/lib/finance.js`
   - `splitBudget(income)` returns `{ needs, wants, savings }` with `needs = income * 0.5`, `wants = income * 0.3`, `savings = income * 0.2`. Round only for display.
   - `estimateGrowth({ principal, monthly, annualRate, years })` returns `{ contributed, growth, total }`.
     - `monthlyRate = annualRate / 100 / 12`
     - `months = years * 12`
     - `futureValue = principal * (1 + monthlyRate) ** months + monthly * (((1 + monthlyRate) ** months - 1) / monthlyRate)`
     - Handle `monthlyRate === 0` separately: `futureValue = principal + monthly * months`.
     - `contributed = principal + monthly * months`
     - `growth = futureValue - contributed`
     - `total = futureValue`
   - Add comments that the formula assumes monthly compounding and contributions at the end of each month.
   - Keep range checks in the page. Keep the math pure.

2. New `src/pages/Tools.jsx`
   - Use `PageLayout`, `HeroBanner` (badge "Learn by Doing", title "Money Tools", subtitle about practice), `Reveal`, and `usePageMeta`.
   - Structure: `Tools` is the page shell. Define `BudgetTool` and `CompoundTool` as local components in the same file, each with its own state, validation, and result. Do not share state.
   - Dependency: `usePageMeta` is introduced in plan 01. If this plan ships first, add that small hook first or set the title with a local effect. Do not duplicate the hook in the page.
   - Budget card:
     - Input: `id="income"`, `type="number"`, `min="0"`, `max="1000000"`, `step="100"`, default `3000`, label "Monthly take-home pay".
     - Button "Calculate budget".
     - On calculate: parse, validate 0–1,000,000. If invalid, set an error. If valid, call `splitBudget`.
     - Output: "Needs 50%", "Wants 30%", "Savings and debt 20%" with currency. Use an `aria-live="polite"` result block. Add the line "A starting point, not a rule for every budget."
     - Link: "From the Budgeting & Saving workshop" → `/programs/budgeting-saving`; "Request this workshop" → `/get-involved?program=budgeting-saving#contact-form`.
   - Compound card:
     - Inputs: starting amount (default 1000), monthly contribution (default 100), annual return (%) (default 7, min 0, max 15, step 0.1), years (default 10, min 1, max 50, step 1).
     - Button "Estimate growth".
     - On calculate: validate each range. Show one line per invalid field.
     - Output: contributed, growth, total, and a two-segment bar. The bar widths are `contributed / total` and `growth / total`, with a minimum visible width for a non-zero segment. If total is zero, hide the bar.
     - Assumption text: "Assumes a constant annual return, compounded monthly, with contributions at the end of each month. Returns are nominal and not adjusted for inflation. Returns vary. This is not a prediction."
     - Link: "From the Investing 101 workshop" → `/programs/investing-101`; "Request this workshop" → `/get-involved?program=investing-101#contact-form`.
   - Dependency: the workshop links need the program routes from plan 01. If this plan ships first, point them at `/programs` and add the direct links when plan 01 lands.
   - Page-level disclaimer: "These tools are for learning. They are not financial advice."
   - Use `Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })`. The annual return input is a percentage with `step="0.1"`.
   - Use `usePageMeta('Money Tools — The Financial Initiative', 'Try a 50/30/20 budget splitter and a compound growth estimate. Free tools from The Financial Initiative.')`.

3. `src/App.jsx`
   - Import `Tools`.
   - Add `<Route path="/tools" element={<Tools />} />`.

4. `src/components/Header.jsx`
   - Add `{ label: 'Tools', to: '/tools' }` after Programs. Check that the desktop nav still fits at 1000px. If it does not, put Tools after News or shorten the label. The plan keeps the label short.

5. `src/components/Footer.jsx`
   - Add the same item to `footerNav`.

6. `src/styles/components.css`
   - Add a "Money tools" block near the form or program styles.
   - Suggested classes: `.tools`, `.tool`, `.tool__head`, `.tool__grid`, `.tool__field`, `.tool__actions`, `.tool__result`, `.tool__row`, `.tool__bar`, `.tool__bar-segment`, `.tool__bar-segment--growth`, `.tool__assumption`, `.tool__error`, `.tool__links`.
   - Use a two-column grid on desktop and one column below 980px. Reuse `.form__row`, `.field`, `.field__input`, `.btn`, `.link-arrow`, and `.tag` where possible.
   - The bar uses `display: flex`, `height: 14px`, a rule border, and two segments with `background: var(--rule-strong)` and `background: var(--red)`.
   - Add `@media (prefers-reduced-motion: reduce)` only if a transition is added. The base styles already cover transitions.

7. `tests/site.spec.js`
   - Add `/tools` to the page loop with heading "Money Tools".
   - Add "Tools" to the desktop navigation test.
   - Budget test: fill income 3000, click "Calculate budget", expect `$1,500`, `$900`, `$600`.
   - Compound test: fill principal 1000, monthly 100, rate 7, years 10, click "Estimate growth", expect contributed `$13,000` and a total greater than `$13,000`. Assert the total is not `$0`.
   - Range test: set rate 20, click "Estimate growth", expect an error and no result.
   - Link test: "From the Budgeting & Saving workshop" links to `/programs/budgeting-saving`; "Request this workshop" links to `/get-involved?program=budgeting-saving#contact-form`.
   - Do not assert an exact compound total unless the team wants it. A relationship test is stable. If an exact value is wanted, $1,000 plus $100 per month at 7% for 10 years is about $19,318.

8. `README.md`
   - Add "Tools — Budget splitter and compound growth estimate" to the Pages list.
   - Keep the development and test instructions unchanged.

## Assumptions

- Currency is USD. The audience is US-based, and the site uses US tax and credit terms.
- Returns are nominal, not adjusted for inflation. The page says so.
- Contributions happen at the end of each month. The page says so.
- The tools do not store or send the numbers. Input values stay in the browser.
- The 50/30/20 split is a teaching rule, not a rule for every budget. The page says it is a starting point.

## Risks and rollback

- **Misleading precision:** round to whole dollars and label the result an estimate. Do not show cents.
- **Looks like advice:** the disclaimer is visible, not hidden in a footnote. No "you should invest" copy.
- **Bad input:** show an error and clear the result, so the user does not read a stale number.
- **Header crowding:** adding a seventh link at 1000px may be tight. Test at 1000px and 1280px. If it crowds, move Tools after News. Do not hide Tools on mobile; the mobile menu uses the same array.
- **Rollback:** remove the route and the nav entries. The page and math module are additive.

## Verification

- `npm run build` passes.
- `npm run test:e2e` passes on desktop and mobile.
- The budget test and compound test fail before the page exists and pass after.
- Manual check: enter a negative income, 1,000,001, rate 20, and years 0; confirm each error. Enter 0 income and confirm it is valid and shows $0.
- Manual check: keyboard tab order, the result announcement, and the bar at 390px.
- No console errors.

## Out of scope

- Accounts, saved plans, or sharing results.
- Live market data, inflation adjustment, taxes, or fees.
- Credit card payoff, loan, or retirement calculators.
- PDF or image export.
- Multiple currencies or localization.
- A chart library.

## Open questions

- Are the default values right for the audience? Recommended: $3,000 income; $1,000 start, $100 monthly, 7%, 10 years.
- Should the page show the 50/30/20 split as a pie or a bar? Recommended: three labelled rows, no chart. A pie adds little and is harder to read.
- Should the tool results be shareable by URL? Not in v1; it would put numbers in the address bar and history.
- Should the nav label be "Tools" or "Money Tools"? Recommended "Tools" to keep the header short. If it crowds, place the tools under Programs.
