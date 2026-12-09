import PageLayout from '../components/PageLayout';
import HeroBanner from '../components/HeroBanner';
import Reveal from '../components/Reveal';
import usePageMeta from '../hooks/usePageMeta';
import { pageMeta } from '../data/siteMeta';

const advocacyDocuments = [
  {
    path: '/legal-advocacy-letter.pdf',
    title: 'Letter of Advocacy',
    description: "The Financial Initiative's statement of support for SB 1147",
    openLabel: 'Open Original Letter',
  },
  {
    path: '/letter-of-advocacy-template.pdf',
    title: 'Letter of Advocacy Template',
    description: 'A customizable template for advocacy outreach',
    openLabel: 'Open Letter Template',
  },
];

export default function LegalAdvocacy() {
  usePageMeta(pageMeta.legalAdvocacy.title, pageMeta.legalAdvocacy.description);

  return (
    <PageLayout>
      <HeroBanner
        badge="Legal Advocacy"
        title="Supporting Stronger Financial Education"
        subtitle="Our advocacy work gives students a voice in policies that make practical personal finance education more accessible."
      />

      <section className="section" aria-label="Advocacy details">
        <div className="container advocacy">
          <div>
            <p className="eyebrow">The Issue</p>
            <h2 className="advocacy__title">
              Financial literacy needs time, flexibility, and real classroom depth.
            </h2>

            <div className="prose">
              <p>
                The Financial Initiative supports California Senate Bill 1147 because it
                aligns with our mission to help students build financial skills early. The
                bill would give local educational agencies the flexibility to offer a
                comprehensive, year-long integrated personal finance course that can
                fulfill high school graduation requirements.
              </p>
              <p>
                Our letter explains why a longer, integrated approach matters: students
                need time to understand budgeting, compound interest, credit, debt, and
                long-term wealth-building habits in ways they can actually apply beyond
                the classroom.
              </p>
            </div>

            <Reveal className="callout">
              <p className="callout__label">Advocacy Focus</p>
              <p className="callout__text">
                The letter respectfully requests an "Aye" vote from state legislators as
                SB 1147 moves through the legislative process.
              </p>
              <div className="callout__actions">
                {advocacyDocuments.map((document) => (
                  <a
                    className="btn btn--red"
                    key={document.path}
                    href={document.path}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {document.openLabel}
                  </a>
                ))}
              </div>
            </Reveal>
          </div>

          <div className="pdf-stack">
            {advocacyDocuments.map((document, index) => (
              <Reveal className="pdf-frame" key={document.path} delay={index * 70}>
                <div className="pdf-frame__head">
                  <div>
                    <p className="pdf-frame__title">{document.title}</p>
                    <p className="pdf-frame__desc">{document.description}</p>
                  </div>
                  <a className="pdf-frame__download" href={document.path} download>
                    Download PDF
                  </a>
                </div>
                <object
                  data={document.path}
                  type="application/pdf"
                  className="pdf-frame__object"
                  aria-label={`${document.title} PDF`}
                >
                  <div className="pdf-frame__fallback">
                    This browser cannot display embedded PDFs.{' '}
                    <a href={document.path}>Open the letter in a new tab.</a>
                  </div>
                </object>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </PageLayout>
  );
}
