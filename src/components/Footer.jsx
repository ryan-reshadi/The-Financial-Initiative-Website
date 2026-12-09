import { Link } from 'react-router-dom';
import Logo from './Logo';
import Reveal from './Reveal';
import { CONTACT_EMAIL, partners } from '../data/programs';

const footerNav = [
  { label: 'Home', to: '/' },
  { label: 'Programs', to: '/programs' },
  { label: 'Tools', to: '/tools' },
  { label: 'Legal Advocacy', to: '/legal-advocacy' },
  { label: 'About', to: '/about' },
  { label: 'News', to: '/news' },
  { label: 'Get Involved', to: '/get-involved' },
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer__grid">
          <div className="footer__brand">
            <Logo variant="color" size={56} plate />
            <p className="footer__tagline">
              Free financial literacy education for every student.
            </p>
          </div>

          <div>
            <h2 className="footer__heading">Navigate</h2>
            <ul className="footer__list">
              {footerNav.map((item) => (
                <li key={item.to}>
                  <Link className="footer__link" to={item.to}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="footer__heading">Partners</h2>
            <ul className="footer__list">
              {partners.map((partner) => (
                <li key={partner.name} className="footer__partner">
                  {partner.name}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="footer__heading">Contact</h2>
            <a className="footer__contact" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
          </div>
        </div>

        <Reveal className="footer__wordmark">
          The Financial <span>Initiative</span>
        </Reveal>

        <div className="footer__bottom">
          <span>© 2026 The Financial Initiative. All rights reserved.</span>
          <span>Student-Led Nonprofit</span>
        </div>
      </div>
    </footer>
  );
}
