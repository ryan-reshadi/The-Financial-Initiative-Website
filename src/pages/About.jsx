import { Link } from 'react-router-dom';
import PageLayout from '../components/PageLayout';
import HeroBanner from '../components/HeroBanner';
import Reveal from '../components/Reveal';
import TeamMember from '../components/TeamMember';
import { partners } from '../data/programs';
import usePageMeta from '../hooks/usePageMeta';
import { pageMeta } from '../data/siteMeta';
import { teamMembers } from '../data/team';

const missionCards = [
  {
    label: 'Mission',
    text: 'Make financial education accessible to every student, regardless of background.',
  },
  {
    label: 'Who We Are',
    text: 'A team of student leaders, educators, and community advocates.',
  },
  {
    label: 'Reach',
    text: 'Workshops in multiple states, with an international presence through partner organizations.',
  },
];

export default function About() {
  usePageMeta(pageMeta.about.title, pageMeta.about.description);

  return (
    <PageLayout>
      <HeroBanner
        badge="Our Story"
        title="About The Financial Initiative"
        subtitle="A student-led nonprofit on a mission to close the financial literacy gap."
      />

      <section className="section" aria-labelledby="mission-title">
        <div className="container about-mission">
          <div>
            <p className="eyebrow">Our Mission</p>
            <h2 id="mission-title" className="about-mission__heading">
              Why We Do This
            </h2>
            <div className="prose">
              <p>
                Financial literacy is one of the most powerful tools a young person can
                have — yet it's rarely taught in schools. The Financial Initiative was
                founded to change that.
              </p>
              <p>
                We're a student-led nonprofit that designs and delivers free financial
                education workshops for students across the country. Every session is
                practical, relatable, and built around the real questions students have
                about money.
              </p>
            </div>
          </div>

          <ul className="mission-list">
            {missionCards.map((card, index) => (
              <Reveal
                as="li"
                className="mission"
                key={card.label}
                delay={Math.min(index, 4) * 70}
              >
                <span className="mission__index" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <p className="mission__label">{card.label}</p>
                  <p className="mission__text">{card.text}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section--warm" aria-labelledby="team-title">
        <div className="container">
          <Reveal as="header" className="section__head team-head">
            <div>
              <p className="eyebrow">Our Team</p>
              <h2 id="team-title" className="section__title">
                The People Behind TFI
              </h2>
            </div>
            <p className="section__note">
              Meet the student leaders driving our mission to make financial education
              accessible to every student.
            </p>
          </Reveal>

          <div className="team-roster">
            {teamMembers.map((member, index) => (
              <TeamMember key={member.id} member={member} reverse={index % 2 === 1} />
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="partnerships">
        <div className="container">
          <Reveal as="header" className="section__head">
            <div>
              <p className="eyebrow">Partnerships</p>
              <h2 id="partnerships" className="section__title">
                Organizations We Partner With
              </h2>
            </div>
            <p className="section__note">
              We work alongside mission-aligned organizations to expand our reach and
              deepen our impact.
            </p>
          </Reveal>

          <div className="partners-grid">
            {partners.map((partner, index) => (
              <Reveal
                className="partner-card"
                key={partner.name}
                delay={Math.min(index, 4) * 70}
              >
                <div
                  className="partner-card__logo"
                  style={{ background: partner.bg }}
                >
                  <img src={partner.img} alt={partner.name} loading="lazy" decoding="async" />
                </div>
                <p className="partner-card__name">{partner.name}</p>
                <p className="partner-card__role">{partner.role}</p>
              </Reveal>
            ))}

            <Reveal
              as={Link}
              to="/get-involved#contact-form"
              className="partner-card partner-card--add"
            >
              <div className="partner-card__logo" aria-hidden="true">
                +
              </div>
              <p className="partner-card__name">Become a Partner</p>
              <p className="partner-card__cta">Get Started</p>
            </Reveal>
          </div>
        </div>
      </section>
    </PageLayout>
  );
}
