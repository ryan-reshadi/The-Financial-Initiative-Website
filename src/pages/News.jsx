import PageLayout from '../components/PageLayout';
import HeroBanner from '../components/HeroBanner';
import Reveal from '../components/Reveal';
import {
  NEWSLETTER_URL,
  NEWSLETTER_NAME,
  newsletterHighlights,
} from '../data/news';
import usePageMeta from '../hooks/usePageMeta';
import { pageMeta } from '../data/siteMeta';

const iconProps = {
  width: 26,
  height: 26,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: 'false',
};

function HighlightIcon({ index }) {
  if (index === 0) {
    return (
      <svg {...iconProps}>
        <path d="M3 17l5-5 3.5 3.5L21 6" />
        <path d="M15 6h6v6" />
      </svg>
    );
  }

  if (index === 1) {
    return (
      <svg {...iconProps}>
        <path d="M9 18h6" />
        <path d="M10 21h4" />
        <path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5.9 1.2.9 2v.2h5.4v-.2c0-.8.3-1.5.9-2A6 6 0 0 0 12 3z" />
      </svg>
    );
  }

  if (index === 2) {
    return (
      <svg {...iconProps}>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18" />
        <path d="M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z" />
      </svg>
    );
  }

  return (
    <svg {...iconProps}>
      <rect x="3" y="5" width="18" height="14" rx="1.5" />
      <path d="M3 7l9 6 9-6" />
    </svg>
  );
}

export default function News() {
  usePageMeta(pageMeta.news.title, pageMeta.news.description);

  return (
    <PageLayout>
      <HeroBanner
        badge="Newsletter"
        title="Stay Informed with Investors Society"
        subtitle="Important news and insights from within the financial world — written for students who want to understand money, markets, and the forces shaping our economy."
      />

      <section className="section" aria-labelledby="newsletter-title">
        <div className="container newsletter">
          <div>
            <p className="eyebrow">Our Newsletter</p>
            <h2 id="newsletter-title" className="newsletter__title">
              {NEWSLETTER_NAME}
            </h2>
            <p className="newsletter__text">
              The Financial Initiative publishes {NEWSLETTER_NAME} on Substack — a
              newsletter featuring timely financial news, market analysis, and insights
              that help students connect classroom concepts to the real world.
            </p>
            <a
              className="btn btn--primary"
              href={NEWSLETTER_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              Subscribe on Substack
            </a>
          </div>

          <Reveal className="newsletter__card">
            <p className="newsletter__card-label">Published on Substack</p>
            <p className="newsletter__name">{NEWSLETTER_NAME}</p>
          </Reveal>
        </div>
      </section>

      <section className="section section--warm" aria-labelledby="highlights-title">
        <div className="container">
          <Reveal as="header" className="section__head">
            <div>
              <p className="eyebrow">Newsletter</p>
              <h2 id="highlights-title" className="section__title">
                What You'll Find
              </h2>
            </div>
            <p className="section__note">
              Each issue covers the topics that matter most to young investors and
              financially curious students.
            </p>
          </Reveal>

          <ul className="highlights">
            {newsletterHighlights.map((item, index) => (
              <Reveal
                as="li"
                className="highlight"
                key={item.title}
                delay={Math.min(index, 4) * 70}
              >
                <span className="highlight__icon">
                  <HighlightIcon index={index} />
                </span>
                <h3 className="highlight__title">{item.title}</h3>
                <p className="highlight__text">{item.text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          <Reveal className="cta-band">
            <h2 className="cta-band__title">Never Miss an Issue</h2>
            <p className="cta-band__text">
              Join readers who follow {NEWSLETTER_NAME} for weekly financial news and
              analysis. Subscribing is free — click below to read past issues or sign up
              for future ones.
            </p>
            <a
              className="btn btn--light"
              href={NEWSLETTER_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              Visit {NEWSLETTER_NAME}
            </a>
          </Reveal>
        </div>
      </section>
    </PageLayout>
  );
}
