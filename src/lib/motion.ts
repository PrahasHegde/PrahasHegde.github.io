import { useEffect, useState, type RefObject } from 'react';

/** True once the element has scrolled into view; it never goes back. `margin` grows (or shrinks) the viewport's bottom edge. */
export function useSeen(ref: RefObject<Element>, margin = '0px') {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { setSeen(true); io.disconnect(); }
    }, { rootMargin: `0px 0px ${margin} 0px` });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref, margin]);
  return seen;
}

/** Runs `update` now, and at most once per frame while the page scrolls or changes size. Pass a stable function. */
export function useOnScroll(update: () => void) {
  useEffect(() => {
    let raf = 0;
    const on = () => { raf ||= requestAnimationFrame(() => { raf = 0; update(); }); };
    update();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', on); window.removeEventListener('resize', on); };
  }, [update]);
}
