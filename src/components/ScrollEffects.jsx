import { useEffect } from 'react';

/**
 * One passive scroll listener drives the header material state, the red
 * progress rule and the hero parallax offset. Values are written straight to
 * CSS custom properties so no React render happens per frame.
 */
export default function ScrollEffects() {
  useEffect(() => {
    const root = document.documentElement;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    let frame = 0;
    let maxScroll = 0;

    const measure = () => {
      maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    };

    const update = () => {
      frame = 0;
      const y = window.scrollY || window.pageYOffset || 0;

      root.classList.toggle('is-scrolled', y > 8);

      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0;
      root.style.setProperty('--scroll-progress', ratio.toFixed(4));

      if (reducedMotion.matches) {
        root.style.setProperty('--hero-shift', '0px');
        return;
      }

      root.style.setProperty('--hero-shift', `${-Math.min(24, y * 0.04).toFixed(2)}px`);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const onResize = () => {
      measure();
      onScroll();
    };

    measure();
    update();

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('load', measure);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('load', measure);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
