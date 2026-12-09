import { Link } from 'react-router-dom';
import PageLayout from '../components/PageLayout';
import HeroBanner from '../components/HeroBanner';
import Reveal from '../components/Reveal';
import usePageMeta from '../hooks/usePageMeta';
import { pageMeta } from '../data/siteMeta';
import { programs, CONTACT_EMAIL } from '../data/programs';

export default function Programs() {
  usePageMeta(pageMeta.programs.title, pageMeta.programs.description);

  return (
    <PageLayout>
      <HeroBanner
        badge="Free for All Students"
        title="Programs Built to Empower"
        subtitle="Every workshop is free, student-led, and designed to give real-world financial skills."
      />

      <section className="section" aria-label="Workshop programs">
        <div className="container">
          <ol className="programs">
            {programs.map((program, index) => (
              <Reveal
                as="li"
                className="program"
                key={program.num}
                delay={Math.min(index, 4) * 70}
              >
                <article className="program__card">
                  <p className="program__num">{program.num}</p>
                  <h3 className="program__title">{program.title}</h3>
                  <p className="program__desc">{program.desc}</p>
                  <ul className="tags">
                    {program.topics.map((topic) => (
                      <li className="tag" key={topic}>
                        {topic}
                      </li>
                    ))}
                  </ul>
                  <Link className="link-arrow" to={`/programs/${program.slug}`}>
                    View this workshop
                    <span className="link-arrow__arrow">→</span>
                  </Link>
                </article>
              </Reveal>
            ))}

            <Reveal as="li" className="program program--dark">
              <article className="program__card">
                <p className="program__num">By request</p>
                <h3 className="program__title">Request a Custom Session</h3>
                <p className="program__desc">
                  Have a school, youth group, or community org that needs a tailored
                  financial literacy session? We'll build something for you — at no cost.
                </p>
                <a className="link-arrow" href={`mailto:${CONTACT_EMAIL}`}>
                  Email us to get started
                  <span className="link-arrow__arrow">→</span>
                </a>
              </article>
            </Reveal>
          </ol>
        </div>
      </section>
    </PageLayout>
  );
}
