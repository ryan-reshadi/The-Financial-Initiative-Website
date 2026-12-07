import { useEffect, useRef } from 'react';

let observer = null;

function getObserver() {
  if (observer) return observer;

  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -5% 0px' }
  );

  return observer;
}

function observe(el) {
  if (typeof IntersectionObserver === 'undefined') {
    el.classList.add('is-revealed');
    return () => {};
  }

  getObserver().observe(el);
  return () => {
    if (observer) observer.unobserve(el);
  };
}

/**
 * Reveals an element once it enters the viewport. Content already on screen at
 * mount is revealed on the next frame so it never waits for a scroll event.
 */
export default function useReveal() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const rect = el.getBoundingClientRect();
    const alreadyVisible = rect.top < window.innerHeight * 0.94;

    if (alreadyVisible) {
      const frame = requestAnimationFrame(() => el.classList.add('is-revealed'));
      return () => cancelAnimationFrame(frame);
    }

    return observe(el);
  }, []);

  return ref;
}
