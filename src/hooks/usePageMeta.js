import { useEffect } from 'react';

export default function usePageMeta(title, description) {
  useEffect(() => {
    const previousTitle = document.title;
    const meta = document.querySelector('meta[name="description"]');
    const previousDescription = meta?.getAttribute('content');

    document.title = title;
    if (meta && description) meta.setAttribute('content', description);

    return () => {
      document.title = previousTitle;
      if (!meta) return;
      if (previousDescription === null) meta.removeAttribute('content');
      else meta.setAttribute('content', previousDescription);
    };
  }, [title, description]);
}
