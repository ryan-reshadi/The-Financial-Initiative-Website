import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageLayout from '../components/PageLayout';
import HeroBanner from '../components/HeroBanner';
import { CONTACT_EMAIL, programs } from '../data/programs';
import { buildRequestEmail } from '../lib/requestEmail';

const involvementOptions = [
  {
    title: 'Attend a Workshop',
    desc: 'Free financial literacy sessions open to all students. No sign-up fees, no strings attached.',
    action: 'Request a session',
    href: '#contact-form',
  },
  {
    title: 'Volunteer',
    desc: "Help us expand our reach. We're always looking for passionate people to help plan, present, and grow.",
    action: 'Join the team',
    href: `mailto:${CONTACT_EMAIL}`,
  },
  {
    title: 'Bring Us to Your School',
    desc: "Are you an educator or administrator? We'll customize a session for your students at no cost.",
    action: 'Book a session',
    href: '#contact-form',
  },
  {
    title: 'Partner With Us',
    desc: 'Organizations aligned with our mission can amplify impact through formal partnerships.',
    action: 'Become a partner',
    href: `mailto:${CONTACT_EMAIL}`,
  },
];

const requestOptions = [
  { value: 'general', label: 'General question' },
  ...programs.map((program) => ({ value: program.slug, label: program.title })),
  { value: 'custom', label: 'Custom session' },
];

const formatOptions = [
  { value: 'no-preference', label: 'No preference' },
  { value: 'in-person', label: 'In person' },
  { value: 'virtual', label: 'Virtual' },
];

const emptyForm = {
  name: '',
  email: '',
  org: '',
  program: 'general',
  format: 'no-preference',
  preferredMonth: '',
  groupSize: '',
  message: '',
};

function programFromParam(param) {
  return requestOptions.some((option) => option.value === param) ? param : 'general';
}

function labelFor(options, value) {
  return options.find((option) => option.value === value)?.label ?? '';
}

export default function GetInvolved() {
  const [searchParams] = useSearchParams();
  const programParam = programFromParam(searchParams.get('program'));

  const [form, setForm] = useState(() => ({ ...emptyForm, program: programParam }));
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [prepared, setPrepared] = useState(null);
  const [copyStatus, setCopyStatus] = useState('idle');
  const programTouched = useRef(false);
  const successRef = useRef(null);
  const fieldRefs = useRef({});

  useEffect(() => {
    if (submitted) successRef.current?.focus();
  }, [submitted]);

  useEffect(() => {
    if (programTouched.current) return;
    setForm((prev) =>
      prev.program === programParam ? prev : { ...prev, program: programParam }
    );
  }, [programParam]);

  const updateField = (key) => (event) => {
    const { value } = event.target;
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  };

  const updateProgram = (event) => {
    programTouched.current = true;
    updateField('program')(event);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Please enter your name.';
    if (!form.email.trim()) nextErrors.email = 'Please enter your email address.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    const groupSize = form.groupSize.trim();
    if (groupSize) {
      const parsed = Number(groupSize);
      if (!Number.isInteger(parsed) || parsed < 1 || parsed > 500) {
        nextErrors.groupSize = 'Enter a whole number from 1 to 500.';
      }
    }

    if (!form.message.trim()) {
      nextErrors.message = 'Please tell us how you would like to get involved.';
    }

    setErrors(nextErrors);

    const firstInvalid = ['name', 'email', 'groupSize', 'message'].find(
      (key) => nextErrors[key]
    );
    if (firstInvalid) {
      fieldRefs.current[firstInvalid]?.focus();
      return;
    }

    const { subject, body } = buildRequestEmail(form, {
      programLabel: labelFor(requestOptions, form.program),
      formatLabel: labelFor(formatOptions, form.format),
    });
    const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    setPrepared({ subject, body, mailtoHref });
    window.location.href = mailtoHref;
    setSubmitted(true);
  };

  const handleCopy = async () => {
    if (!prepared) return;
    const details = `Subject: ${prepared.subject}\n\n${prepared.body}`;

    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(details);
      setCopyStatus('copied');
    } catch {
      setCopyStatus('failed');
    }
  };

  return (
    <PageLayout>
      <HeroBanner
        badge="Join Us"
        title="Get Involved"
        subtitle="Whether you're a student, educator, or organization — there's a place for you in our mission."
      />

      <section className="section section--warm">
        <div className="container">
          <p className="eyebrow">Ways to get involved</p>

          <ul className="options">
            {involvementOptions.map((option, index) => (
              <li className="option" key={option.title}>
                <p className="option__num" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </p>
                <h3 className="option__title">{option.title}</h3>
                <p className="option__desc">{option.desc}</p>
                <a className="link-arrow" href={option.href}>
                  {option.action}
                  <span className="link-arrow__arrow">→</span>
                </a>
              </li>
            ))}
          </ul>

          <div className="form-card" id="contact-form">
            <h2 className="form-card__title">Request a Workshop or Send a Message</h2>
            <p className="form-card__note">
              Tell us what you need. Expect a response within 48 hours.
            </p>

            {submitted ? (
              <div className="form-success" role="status" aria-live="polite">
                <span className="form-success__mark" aria-hidden="true">
                  ✓
                </span>
                <h3 className="form-success__title" ref={successRef} tabIndex={-1}>
                  Check your email app
                </h3>
                <p className="form-success__text">
                  Your message is ready in your email app. If nothing opened, copy the details
                  or email us directly at{' '}
                  <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
                </p>
                <div className="form-success__actions">
                  <button type="button" className="btn btn--ghost" onClick={handleCopy}>
                    Copy details
                  </button>
                  <a className="btn btn--primary" href={prepared?.mailtoHref}>
                    Open the email app again
                  </a>
                </div>
                <p className="form-success__status">
                  {copyStatus === 'copied' && (
                    <span role="status" aria-live="polite">
                      Copied
                    </span>
                  )}
                  {copyStatus === 'failed' && (
                    <span role="status" aria-live="polite">
                      Copy failed. Select the details below.
                    </span>
                  )}
                </p>
                {copyStatus === 'failed' && prepared && (
                  <textarea
                    className="form-success__fallback"
                    aria-label="Email details"
                    readOnly
                    value={`Subject: ${prepared.subject}\n\n${prepared.body}`}
                  />
                )}
              </div>
            ) : (
              <form className="form" onSubmit={handleSubmit} noValidate>
                <div className="form__row">
                  <div className="field">
                    <label className="field__label" htmlFor="name">
                      Name *
                    </label>
                    <div className="field__control">
                      <input
                        id="name"
                        name="name"
                        className="field__input"
                        placeholder="Your name"
                        autoComplete="name"
                        required
                        aria-invalid={errors.name ? 'true' : undefined}
                        aria-describedby={errors.name ? 'name-error' : undefined}
                        value={form.name}
                        onChange={updateField('name')}
                        ref={(el) => {
                          fieldRefs.current.name = el;
                        }}
                      />
                    </div>
                    {errors.name && (
                      <p className="field__error" id="name-error" role="alert">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div className="field">
                    <label className="field__label" htmlFor="email">
                      Email *
                    </label>
                    <div className="field__control">
                      <input
                        id="email"
                        name="email"
                        type="email"
                        className="field__input"
                        placeholder="you@email.com"
                        autoComplete="email"
                        required
                        aria-invalid={errors.email ? 'true' : undefined}
                        aria-describedby={errors.email ? 'email-error' : undefined}
                        value={form.email}
                        onChange={updateField('email')}
                        ref={(el) => {
                          fieldRefs.current.email = el;
                        }}
                      />
                    </div>
                    {errors.email && (
                      <p className="field__error" id="email-error" role="alert">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="form__row">
                  <div className="field">
                    <label className="field__label" htmlFor="program">
                      Program
                    </label>
                    <div className="field__control">
                      <select
                        id="program"
                        name="program"
                        className="field__input"
                        value={form.program}
                        onChange={updateProgram}
                      >
                        {requestOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="field">
                    <label className="field__label" htmlFor="format">
                      Format
                    </label>
                    <div className="field__control">
                      <select
                        id="format"
                        name="format"
                        className="field__input"
                        value={form.format}
                        onChange={updateField('format')}
                      >
                        {formatOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="form__row">
                  <div className="field">
                    <label className="field__label" htmlFor="preferred-month">
                      Preferred month (optional)
                    </label>
                    <div className="field__control">
                      <input
                        id="preferred-month"
                        name="preferredMonth"
                        type="month"
                        className="field__input"
                        value={form.preferredMonth}
                        onChange={updateField('preferredMonth')}
                      />
                    </div>
                  </div>

                  <div className="field">
                    <label className="field__label" htmlFor="group-size">
                      Group size (optional)
                    </label>
                    <div className="field__control">
                      <input
                        id="group-size"
                        name="groupSize"
                        type="number"
                        min="1"
                        max="500"
                        inputMode="numeric"
                        className="field__input"
                        aria-invalid={errors.groupSize ? 'true' : undefined}
                        aria-describedby={errors.groupSize ? 'group-size-error' : undefined}
                        value={form.groupSize}
                        onChange={updateField('groupSize')}
                        ref={(el) => {
                          fieldRefs.current.groupSize = el;
                        }}
                      />
                    </div>
                    {errors.groupSize && (
                      <p className="field__error" id="group-size-error" role="alert">
                        {errors.groupSize}
                      </p>
                    )}
                  </div>
                </div>

                <div className="field">
                  <label className="field__label" htmlFor="org">
                    Organization
                  </label>
                  <div className="field__control">
                    <input
                      id="org"
                      name="org"
                      className="field__input"
                      placeholder="School, company, or group (optional)"
                      autoComplete="organization"
                      value={form.org}
                      onChange={updateField('org')}
                    />
                  </div>
                </div>

                <div className="field">
                  <label className="field__label" htmlFor="message">
                    Message *
                  </label>
                  <div className="field__control">
                    <textarea
                      id="message"
                      name="message"
                      rows={5}
                      className="field__input"
                      placeholder="How would you like to get involved?"
                      required
                      aria-invalid={errors.message ? 'true' : undefined}
                      aria-describedby={errors.message ? 'message-error' : undefined}
                      value={form.message}
                      onChange={updateField('message')}
                      ref={(el) => {
                        fieldRefs.current.message = el;
                      }}
                    />
                  </div>
                  {errors.message && (
                    <p className="field__error" id="message-error" role="alert">
                      {errors.message}
                    </p>
                  )}
                </div>

                <button className="btn btn--primary form__submit" type="submit">
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </PageLayout>
  );
}
