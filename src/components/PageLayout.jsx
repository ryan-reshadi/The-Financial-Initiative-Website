import Header from './Header';
import Footer from './Footer';
import ScrollEffects from './ScrollEffects';

export default function PageLayout({ children }) {
  return (
    <div className="page">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main" className="page__main">
        {children}
      </main>
      <Footer />
      <ScrollEffects />
    </div>
  );
}
