export default function HeroBanner({ badge, title, subtitle, children }) {
  return (
    <section className="page-hero">
      <div className="container page-hero__inner">
        {badge && <p className="eyebrow">{badge}</p>}
        <h1 className="page-hero__title">{title}</h1>
        {subtitle && <p className="page-hero__lede">{subtitle}</p>}
        {children}
      </div>
    </section>
  );
}
