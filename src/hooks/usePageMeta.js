import { useEffect } from 'react';

function applyAttribute(selector, attribute, value) {
  const element = document.querySelector(selector);
  if (!element || !value) return null;

  const previous = element.getAttribute(attribute);
  element.setAttribute(attribute, value);
  return { element, attribute, previous };
}

export default function usePageMeta(title, description) {
  useEffect(() => {
    const url = `${window.location.origin}${window.location.pathname}`;
    const previousTitle = document.title;

    document.title = title;

    const applied = [
      applyAttribute('meta[name="description"]', 'content', description),
      applyAttribute('meta[property="og:title"]', 'content', title),
      applyAttribute('meta[property="og:description"]', 'content', description),
      applyAttribute('meta[property="og:url"]', 'content', url),
      applyAttribute('meta[name="twitter:title"]', 'content', title),
      applyAttribute('meta[name="twitter:description"]', 'content', description),
      applyAttribute('link[rel="canonical"]', 'href', url),
    ];

    return () => {
      document.title = previousTitle;
      for (const item of applied) {
        if (!item) continue;
        if (item.previous === null) item.element.removeAttribute(item.attribute);
        else item.element.setAttribute(item.attribute, item.previous);
      }
    };
  }, [title, description]);
}
