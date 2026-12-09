# Structured workshop request

**Status:** proposed · **Effort:** M · **Confidence:** n/a (feature) · **Stage:** request

## Problem

The Get Involved form is the only contact path. It asks for a name, email, organization, and free-text message (`src/pages/GetInvolved.jsx:33`). It does not ask which workshop, what format, or how many students. The team must reply to collect those details before it can plan a session.

The form also reports success too early. It sets `window.location.href` to a `mailto:` URL (`:74`) and immediately sets `submitted` to true (`:77`). If the device has no email app, the page still says "Message Sent!" while nothing was sent.

## Evidence

- `src/pages/GetInvolved.jsx:33`: `emptyForm = { name, email, org, message }`.
- `src/pages/GetInvolved.jsx:74-77`: email link assignment followed by the success state.
- `src/pages/GetInvolved.jsx:10-29`: the four involvement options use `mailto:` links, including the two workshop actions.
- `src/pages/GetInvolved.jsx:125`: the form uses `noValidate`, so browser constraints do not block an invalid group size.
- `src/data/programs.js:4-35`: the five workshop titles are available for a select.
- `tests/site.spec.js:91-110`: the current tests expect "Message Sent!" and four `mailto:` actions.

## Desired behaviour

- A visitor who arrives from a program page sees that program already selected.
- The form asks for program, format, preferred month, and group size. Only name, email, and message are required.
- A filled group size must be a whole number from 1 to 500. An invalid value shows an error and blocks submit.
- Every new field has a visible label tied to its control. The copy confirmation is announced as a status.
- The program and format selects use explicit value and label pairs. The email body uses the label, not the raw value.
- The email subject names the program when one is selected.
- The email body is labelled and includes only the fields the visitor filled.
- After submit, the page says "Check your email app", not "Message Sent!".
- The success state has a copy-details button and a visible `mailto:` fallback.
- If the clipboard is blocked, the page shows a selectable text area with the details.
- The two workshop actions on the page scroll to the form instead of opening a blank email.
- The general question path still works with no program selected.

## Approach

Keep one form on `/get-involved` and make it context-aware. Use `useSearchParams` from the existing `react-router-dom` dependency to read `?program=`. Build the options in the form from `programs`. Put the email subject and body in a pure helper so the format is testable without the page. The page keeps form state, validation, and the mail link.

Alternatives rejected:

- **A separate `/request-a-workshop` page.** It duplicates the form, validation, success state, and CSS, and adds another navigation item. The current page already owns contact.
- **A real form service now.** Formspree, Resend, or a Vercel function would deliver mail without an email app. It also adds a service, a secret, a monthly limit, and a privacy decision. The plan keeps the documented `mailto:` limit and makes it honest. This is a separate request.
- **Prefill only the message text.** It does not give the team structured fields and makes the email harder to scan.
- **Build the email body inline in the page.** The page is already the largest page in the app. A pure helper gives one owner to the format and one place to test it.
- **Put request-only labels in `programs.js`.** `programs.js` should describe workshops. General question and custom session are request options, not programs. Build them with the form.

## Changes

1. `src/data/programs.js`
   - Keep `slug` from plan 01. This plan depends on it for the query parameter. If this plan ships alone, add the slugs here first.
   - Do not add request-only labels to this file. Keep it about programs.

2. New `src/lib/requestEmail.js`
   - Export `buildRequestEmail(form, labels)`. `labels` is `{ programLabel, formatLabel }`.
   - Return `{ subject, body }`.
   - Subject:
     - `Workshop request — {programLabel} — {name}` when the program is not `general`.
     - `Get Involved — {name}` when the program is `general`.
   - Body lines:
     - `Name`, `Email`, and `Organization` when filled.
     - `Program` when the program is not `general`.
     - `Format` when a workshop or custom session is selected and the format is not `no-preference`.
     - `Preferred month` when filled.
     - `Group size` when filled.
     - A blank line, then the message.
   - Trim each value. Do not include an optional line when its value is empty. Use the label values, not raw select values.
   - Keep the helper pure: no React, no DOM, no `window`, no imports.

3. `src/pages/GetInvolved.jsx`
   - Import `programs` and `buildRequestEmail`.
   - At module scope, build the options from `programs`:
     - `requestOptions`: general question, the five programs, custom session.
     - `formatOptions`: `no-preference` / "No preference", `in-person` / "In person", `virtual` / "Virtual".
   - Extend `emptyForm` to `{ name, email, org, program, format, preferredMonth, groupSize, message }`. Default `program` to `general` and `format` to `no-preference`.
   - Read `programParam = searchParams.get('program')`. If it matches a program slug or `custom`, use it. Otherwise use `general`.
   - Initialize the form with that program. Use a function initializer so the value is set on first render. Track a `programTouched` ref set by the select's `onChange`. Add an effect that updates `program` when `programParam` changes and `programTouched.current` is false.
   - Add the fields with visible labels, matching `htmlFor` and `id`:
     - Program: label "Program", `id="program"`, `name="program"`, `className="field__input"`, options from `requestOptions`.
     - Format: label "Format", `id="format"`, options from `formatOptions`.
     - Preferred month: label "Preferred month (optional)", `id="preferred-month"`, `type="month"`.
     - Group size: label "Group size (optional)", `id="group-size"`, `type="number"`, `min="1"`, `max="500"`, `inputMode="numeric"`.
   - Place program and format in one `.form__row`; month and group size in another.
   - Validation:
     - Name, email, and message stay required. The email check stays.
     - If `groupSize` is not empty, parse it. Require a whole number from 1 to 500. Set `errors.groupSize` and `aria-invalid` when it fails.
     - Link the group size error with `aria-describedby="group-size-error"` and `role="alert"`.
     - Add `groupSize` to the focus order before `message`: `['name', 'email', 'groupSize', 'message']`.
   - Build `programLabel` and `formatLabel` with the option arrays. Call `buildRequestEmail(form, { programLabel, formatLabel })`.
   - Build `mailtoHref` with `CONTACT_EMAIL`, `encodeURIComponent`, the subject, and the body.
   - Store `prepared = { subject, body, mailtoHref }` in state before setting `window.location.href`.
   - Set `submitted` after assigning the link. The state now means "the email app was asked to open", not "sent".
   - Change the success heading to "Check your email app". Move `successRef` to it.
   - Add a paragraph: "Your message is ready in your email app. If nothing opened, copy the details or email us directly at ...".
   - Add a "Copy details" button:
     - Check for `navigator.clipboard`. Call `writeText` with `Subject: ...` and the body. Catch errors.
     - On success show "Copied" inside `<span role="status" aria-live="polite">`.
     - On failure set `copyFailed` and reveal a read-only `<textarea aria-label="Email details">` with the subject and body.
   - Add a link "Open the email app again" with `href={prepared.mailtoHref}`. Add a direct `mailto:CONTACT_EMAIL` link.
   - Point the "Attend a Workshop" and "Bring Us to Your School" options at `#contact-form` instead of `mailto:`. Keep "Volunteer" and "Partner With Us" as email links.
   - Change the form title to "Request a Workshop or Send a Message" and the note to "Tell us what you need. Expect a response within 48 hours." Keep the existing form card id.

4. `src/styles/components.css`
   - Add `#contact-form { scroll-margin-top: calc(var(--header-h) + 1.25rem); }` so the fixed header does not cover the form after a hash jump.
   - Add `.form-success__actions` (flex row, wrap, gap), `.form-success__status` (small muted text), `.form-success__fallback` (read-only textarea, full width, min-height 140px), and a copied state if needed.
   - Reuse `.btn`, `.btn--ghost`, `.field__input`, and the existing success styles.
   - Check the two new select fields use `.field__input` and keep `min-height: 48px`.

5. `tests/site.spec.js`
   - Update the existing contact test:
     - Empty submit focuses `#name`.
     - Fill name, email, org, message; submit.
     - Expect the heading "Check your email app", not "Message Sent!".
     - Expect "Copy details" and a direct email link.
   - Add a query-prefill test: goto `/get-involved?program=investing-101#contact-form`; expect `getByLabel('Program')` to have value `investing-101`; expect the form to be in view.
   - Add a pure helper test that imports `buildRequestEmail` from `../src/lib/requestEmail.js`:
     - Build a workshop request with `program: 'investing-101'`, `format: 'in-person'`, program label "Investing 101", and format label "In person".
     - Expect the subject to be "Workshop request — Investing 101 — Taylor Student".
     - Expect the body to contain "Program: Investing 101" and "Format: In person".
     - Expect the body not to contain "Organization:" when the organization is empty.
     - Build a general question with `program: 'general'` and expect "Get Involved — Taylor Student" and no "Program:" line.
   - Add a structured-body test: fill a request, submit, and assert the "Open the email app again" link `href` contains `Workshop%20request`, `Investing%20101`, and `Group%20size%3A%2030`. The `mailto:` href is the stable output; the browser does not need a mail app.
   - Add a general-question test: no program parameter, submit with message, expect the success state; the subject is `Get%20Involved`.
   - Add a group-size bounds test: fill the required fields, set group size 0, submit, expect "Enter a whole number from 1 to 500." and no success state. Repeat with 600.
   - Add a copy success test. Skip it outside desktop Chromium. Use `context.grantPermissions(['clipboard-read', 'clipboard-write'])`, click "Copy details", and expect `getByText('Copied')` to be visible. The success wrapper is also a status region, so do not query by role.
   - Add a copy-failure test. Use `page.addInitScript` to replace `navigator.clipboard.writeText` with a function that rejects. Click "Copy details" and expect `getByLabel('Email details')` to be visible and to contain "Program: Investing 101". Do not branch on browser support.
   - Update the contact-actions test: "Request a session" and "Book a session" have `href="#contact-form"`; "Join the team" and "Become a partner" keep `mailto:`.

6. `README.md`
   - Update the Get Involved line to say the form builds a structured email and opens the mail client, with a copy fallback.
   - Add the new routes to the Pages list after they ship. If this plan ships before the others, add only what exists.

## Email example

```
Subject: Workshop request — Investing 101 — Taylor Student

Name: Taylor Student
Email: taylor@example.com
Organization: Example High School
Program: Investing 101
Format: In person
Preferred month: 2026-02
Group size: 30

I would like to book this for our 10th grade personal finance class.
```

## Risks and rollback

- **Email app missing:** the success copy is honest, and the copy button gives a second path. The team still receives nothing until the visitor sends the email.
- **Clipboard blocked:** the read-only text area is the fallback. No input data leaves the browser.
- **Long form:** two extra rows. The required fields stay first. Keep the optional fields clearly marked.
- **Invalid group size:** the page validates 1–500 because the form uses `noValidate`. Do not rely on the browser range.
- **Query injection:** the program value is checked against a known list, not inserted into HTML.
- **Rollback:** remove the new fields and the success changes. The query parameter is harmless if the form ignores it.

## Verification

- `npm run build` passes.
- `npm run test:e2e` passes on desktop and mobile.
- The pure helper test fails before `src/lib/requestEmail.js` exists and passes after.
- The prefill test fails before the query handling and passes after.
- The success test fails against the old "Message Sent!" copy and passes after.
- The group-size test fails before the validation and passes after.
- The copy success and failure tests pass with the specified setup.
- Manual check: open `/get-involved?program=credit-debt#contact-form`; confirm the program, the hash scroll, the email body, and the copy fallback.
- In a browser with no mail app, confirm the page does not say "Message Sent!".

## Out of scope

- A backend, form service, autoresponder, or CRM.
- Calendar availability, booking, payments, or file upload.
- A CAPTCHA or spam protection beyond the email client.
- Prefilling the visitor's name or organization.
- Analytics events for form starts or submissions.

## Open questions

- Should a workshop request require an organization? Recommended no; a student may request for a club.
- Should "Preferred month" be required for a workshop request? Recommended no, because the team may need to negotiate.
- Should the team get a copy of the email subject format? Confirm the wording before release.
- Should the site keep the email-app flow, or move to a real form service? A service adds a provider, a key, and a cost.
