import { useEffect, useRef, useState } from 'react';
import PageLayout from '../components/PageLayout';
import HeroBanner from '../components/HeroBanner';
import { CONTACT_EMAIL } from '../data/programs';

const involvementOptions = [
  {
    title: 'Attend a Workshop',
    desc: 'Free financial literacy sessions open to all students. No sign-up fees, no strings attached.',
    action: 'Request a session',
    href: `mailto:${CONTACT_EMAIL}`,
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
    href: `mailto:${CONTACT_EMAIL}`,
  },
  {
    title: 'Partner With Us',
    desc: 'Organizations aligned with our mission can amplify impact through formal partnerships.',
    action: 'Become a partner',
    href: `mailto:${CONTACT_EMAIL}`,
  },
];

const emptyForm = { name: '', email: '', org: '', message: '' };

export default function GetInvolved() {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const successRef = useRef(null);
  const fieldRefs = useRef({});

  useEffect(() => {
    if (submitted) successRef.current?.focus();
  }, [submitted]);

  const updateField = (key) => (event) => {
    const { value } = event.target;
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Please enter your name.';
    if (!form.email.trim()) nextErrors.email = 'Please enter your email address.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!form.message.trim()) {
      nextErrors.message = 'Please tell us how you would like to get involved.';
    }

    setErrors(nextErrors);

    const firstInvalid = ['name', 'email', 'message'].find((key) => nextErrors[key]);
    if (firstInvalid) {
      fieldRefs.current[firstInvalid]?.focus();
      return;
    }

    const body = `Name: ${form.name}\r\nEmail: ${form.email}\r\nOrganization: ${form.org}\r\n\r\n${form.message}`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
      `Get Involved - ${form.name}`
    )}&body=${encodeURIComponent(body)}`;
    setSubmitted(true);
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
            <h2 className="form-card__title">Send Us a Message</h2>
            <p className="form-card__note">
              We'd love to hear from you. Expect a response within 48 hours.
            </p>

            {submitted ? (
              <div className="form-success" role="status" aria-live="polite">
                <span className="form-success__mark" aria-hidden="true">
                  ✓
                </span>
                <h3 className="form-success__title" ref={successRef} tabIndex={-1}>
                  Message Sent!
                </h3>
                <p className="form-success__text">We&apos;ll be in touch soon.</p>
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
