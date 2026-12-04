import { useEffect, useRef, useState, type CSSProperties } from 'react';
import './feature-reveal.css';

// Scroll-triggered entrance shared by the last sections of the page, matching the timeline and
// selling-point cards: elements marked .rv fade in with a slight blur and rise, at fixed
// delays, once their section scrolls into view. Nothing is hidden without JavaScript or under
// reduced motion, because the section is only armed in the browser.
export function useReveal<T extends Element>(threshold = 0.2) {
  const ref = useRef<T>(null);
  const [armed, setArmed] = useState(false);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setArmed(true);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setInView(true); observer.disconnect(); }
    }, { threshold });
    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold]);
  return { ref, 'data-armed': armed || undefined, 'data-inview': inView || undefined };
}

export const rv = (ms: number): CSSProperties => ({ animationDelay: Math.round(ms) + 'ms' });
