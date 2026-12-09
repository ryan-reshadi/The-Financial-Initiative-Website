import { Link } from 'react-router-dom';
import CountUpNumber from '../components/CountUpNumber';
import PageLayout from '../components/PageLayout';
import Reveal from '../components/Reveal';
import useMagnetic from '../hooks/useMagnetic';
import usePageMeta from '../hooks/usePageMeta';
import { pageMeta } from '../data/siteMeta';
import { impactStats, partners } from '../data/programs';

const gridLines = [50, 98, 146, 194, 242, 290];

function GrowthGraphic() {
  return (
    <div className="hero__graphic" aria-hidden="true">
      <svg viewBox="0 0 520 380" focusable="false" role="presentation">
        <g className="curve-grid" stroke="var(--rule-strong)" strokeWidth="1">
          {gridLines.map((y) => (
            <line key={y} x1="24" y1={y} x2="496" y2={y} />
          ))}
        </g>

        <line x1="24" y1="336" x2="496" y2="336" stroke="var(--ink)" strokeWidth="1.5" />

        <path
          className="curve-line curve-line--ink"
          pathLength="1"
          d="M24 334 C 110 330, 150 310, 210 278 C 268 246, 300 214, 356 170 C 400 136, 448 120, 496 106"
          fill="none"
          stroke="var(--ink)"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.35"
        />

        <path
          className="curve-line"
          pathLength="1"
          d="M24 328 C 96 320, 132 300, 186 262 C 240 224, 268 190, 322 142 C 372 98, 428 76, 496 54"
          fill="none"
          stroke="var(--red)"
          strokeWidth="3.5"
          strokeLinecap="round"
        />

        <circle className="curve-dot" cx="496" cy="54" r="5" fill="var(--red)" />
      </svg>
    </div>
  );
}

function PrimaryCta() {
  const ref = useMagnetic();

  return (
    <Link ref={ref} to="/programs" className="btn btn--primary magnetic">
      Explore Programs
      <span className="btn__arrow">→</span>
    </Link>
  );
}

export default function Home() {
  usePageMeta(pageMeta.home.title, pageMeta.home.description);

  return (
    <PageLayout>
      <section className="hero">
        <div className="container hero__inner">
          <div className="hero__copy">
            <p className="eyebrow eyebrow--red">Student-Led Nonprofit · Est. 2024</p>
            <h1 className="hero__title">
              Financial Literacy
              <br />
              <em>for Every Student.</em>
            </h1>
            <p className="hero__lede">
              The Financial Initiative delivers free, high-impact workshops on budgeting,
              investing, credit, and more — directly to students who need it most.
            </p>
            <div className="hero__actions">
              <PrimaryCta />
              <Link className="btn btn--ghost" to="/get-involved">
                Get Involved
              </Link>
            </div>
          </div>

          <GrowthGraphic />
        </div>
      </section>

      <section className="section section--warm" aria-labelledby="impact-title">
        <div className="container">
          <Reveal as="header" className="section__head">
            <div>
              <p className="eyebrow">Our Impact</p>
              <h2 id="impact-title" className="section__title">
                Making a Real Difference
              </h2>
            </div>
            <p className="section__note">
              Free workshops, delivered by students, for students — in classrooms and
              communities around the world.
            </p>
          </Reveal>

          <div className="stats">
            {impactStats.map((stat, index) => (
              <Reveal as="div" className="stat" key={stat.label} delay={index * 70}>
                <CountUpNumber
                  className="stat__value"
                  value={stat.value}
                  suffix={stat.suffix}
                  delay={index * 120}
                />
                <p className="stat__label">{stat.label}</p>
                <p className="stat__desc">{stat.desc}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="partners-title">
        <div className="container">
          <p className="eyebrow" id="partners-title">
            Trusted Partners
          </p>

          <ul className="partner-strip">
            {partners.map((partner) => (
              <li
                className="partner-strip__item"
                key={partner.name}
                style={{ background: partner.bg }}
              >
                <img
                  src={partner.img}
                  alt={partner.name}
                  loading="lazy"
                  decoding="async"
                />
              </li>
            ))}
          </ul>

          <Link className="link-arrow partners-cta" to="/about#partnerships">
            Learn about our partnerships
            <span className="link-arrow__arrow">→</span>
          </Link>
        </div>
      </section>
    </PageLayout>
  );
}
