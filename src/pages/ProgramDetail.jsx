import { Link, Navigate, useParams } from 'react-router-dom';
import PageLayout from '../components/PageLayout';
import HeroBanner from '../components/HeroBanner';
import Reveal from '../components/Reveal';
import usePageMeta from '../hooks/usePageMeta';
import { programs } from '../data/programs';

const siteDescription =
  'Empowering communities through financial literacy, inclusive economic education, and accessible resources to build long-term stability and wealth.';

export default function ProgramDetail() {
  const { slug } = useParams();
  const program = programs.find((item) => item.slug === slug);

  usePageMeta(
    program ? `${program.title} — The Financial Initiative` : 'Programs — The Financial Initiative',
    program ? program.desc : siteDescription
  );

  if (!program) return <Navigate to="/programs" replace />;

  return (
    <PageLayout>
      <HeroBanner badge={`Program ${program.num}`} title={program.title} />

      <section className="section" aria-label={`${program.title} details`}>
        <div className="container">
          <Link className="link-arrow program-detail__back" to="/programs">
            All programs
            <span className="link-arrow__arrow">←</span>
          </Link>

          <div className="program-detail">
            <div className="program-detail__main">
              <p className="program-detail__lede">{program.desc}</p>

              <Reveal as="div" className="outcomes">
                <h2 className="outcomes__title">What you leave with</h2>
                <ul className="outcomes__list">
                  {program.outcomes.map((outcome) => (
                    <li className="outcome" key={outcome}>
                      {outcome}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>

            <aside
              className="program-detail__aside"
              aria-label="Workshop topics, practice, and request"
            >
              <h2 className="program-detail__aside-title">Topics</h2>
              <ul className="tags">
                {program.topics.map((topic) => (
                  <li className="tag" key={topic}>
                    {topic}
                  </li>
                ))}
              </ul>

              {program.tool && (
                <div className="program-detail__tool">
                  <p className="program-detail__tool-label">Practice</p>
                  <Link className="link-arrow" to={program.tool.to}>
                    {program.tool.label}
                    <span className="link-arrow__arrow">→</span>
                  </Link>
                </div>
              )}

              <div className="program-detail__cta">
                <Link
                  className="btn btn--primary"
                  to={`/get-involved?program=${program.slug}#contact-form`}
                >
                  Request this workshop
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </PageLayout>
  );
}
