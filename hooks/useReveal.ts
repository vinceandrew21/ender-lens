import { useEffect } from 'react';

export function useReveal(): void {
  useEffect(() => {
    function checkEl(el: Element) {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 40) el.classList.add('visible');
    }
    function onScroll() {
      document.querySelectorAll('.reveal:not(.visible)').forEach(checkEl);
    }
    document.querySelectorAll('.reveal').forEach(checkEl);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
}
