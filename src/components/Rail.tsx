import { useCallback, useEffect, useRef, useState, type FocusEvent, type PointerEvent, type ReactNode } from 'react';
import { prefersReducedMotion } from '../lib/ui';
import { Chevron } from './Icons';

/** A row of tiles that slides sideways: arrows, a bar to drag, mouse drag, swipe, trackpad or the keyboard. Children are `<li>`s. */
export function Rail({ title, count, children }: { title: string; count: number; children: ReactNode }) {
  const list = useRef<HTMLUListElement>(null);
  const thumb = useRef<HTMLElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const [at, setAt] = useState({ start: true, end: false, fits: false });

  const sync = useCallback(() => {
    const el = list.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const next = { start: el.scrollLeft < 4, end: el.scrollLeft > max - 4, fits: max < 4 };
    setAt((a) => (a.start === next.start && a.end === next.end && a.fits === next.fits ? a : next));
    if (thumb.current) {
      const w = el.clientWidth / el.scrollWidth;
      thumb.current.style.width = `${w * 100}%`;
      thumb.current.style.left = `${(max > 0 ? el.scrollLeft / max : 0) * (1 - w) * 100}%`;
    }
  }, []);
  useEffect(() => {
    sync();
    const ro = new ResizeObserver(sync);
    if (list.current) ro.observe(list.current);
    return () => ro.disconnect();
  }, [sync]);

  const to = (left: number) => list.current?.scrollTo({ left, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  const page = (dir: 1 | -1) => {
    const el = list.current;
    if (!el) return;
    // move by as many whole tiles as fit
    const step = (el.firstElementChild as HTMLElement).offsetWidth + parseFloat(getComputedStyle(el).columnGap);
    const by = Math.max(1, Math.floor(el.clientWidth / step)) * step;
    // after the last tile, the arrow slides back to the first one
    if (dir === 1 && at.end) to(0); else to(el.scrollLeft + dir * by);
  };

  // Drag the tiles with a mouse. Touch already swipes by itself.
  const down = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || !list.current) return;
    drag.current = { x: e.clientX, left: list.current.scrollLeft, moved: false };
  };
  useEffect(() => {
    const move = (e: globalThis.PointerEvent) => {
      const d = drag.current, el = list.current;
      if (!d || !el) return;
      const dx = e.clientX - d.x;
      if (!d.moved && Math.abs(dx) < 6) return;
      d.moved = true;
      el.classList.add('dragging');
      el.scrollLeft = d.left - dx;
    };
    const up = () => {
      const el = list.current;
      if (drag.current?.moved && el) {
        // the click that ends a drag must not open a project
        const stop = (e: MouseEvent) => { e.stopPropagation(); e.preventDefault(); };
        el.addEventListener('click', stop, { capture: true, once: true });
        setTimeout(() => el.removeEventListener('click', stop, true), 50);
        el.classList.remove('dragging');
      }
      drag.current = null;
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); };
  }, []);

  // Tabbing through the tiles always brings the whole tile into view.
  const show = (e: FocusEvent) => {
    if (e.target.matches(':focus-visible')) e.target.closest('li')?.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'instant' });
  };

  const seek = (e: PointerEvent<HTMLDivElement>) => {
    const el = list.current;
    if (!el || (e.type === 'pointermove' && !e.currentTarget.hasPointerCapture(e.pointerId))) return;
    if (e.type === 'pointerdown') { e.currentTarget.setPointerCapture(e.pointerId); el.classList.add('dragging'); }
    const r = e.currentTarget.getBoundingClientRect(), w = el.clientWidth / el.scrollWidth;
    el.scrollLeft = ((e.clientX - r.left) / r.width - w / 2) / (1 - w) * (el.scrollWidth - el.clientWidth);
  };

  return (
    <div className={`rail${at.start ? ' at-start' : ''}${at.end ? ' at-end' : ''}${at.fits ? ' fits' : ''}`} role="group" aria-label={title}>
      <div className="wrap rail-head">
        <h3>{title} <span>{count}</span></h3>
        <div className="rail-nav">
          <button type="button" aria-label={`Previous: ${title}`} aria-disabled={at.start} onClick={() => !at.start && page(-1)}><Chevron style={{ transform: 'scaleX(-1)' }} /></button>
          <button type="button" aria-label={at.end ? `Back to the start: ${title}` : `Next: ${title}`} onClick={() => page(1)}><Chevron /></button>
        </div>
      </div>
      <ul ref={list} role="list" onScroll={sync} onPointerDown={down} onFocus={show} onDragStart={(e) => e.preventDefault()}>{children}</ul>
      <div className="wrap"><div className="rail-bar" aria-hidden="true" onPointerDown={seek} onPointerMove={seek} onPointerUp={() => list.current?.classList.remove('dragging')} onPointerCancel={() => list.current?.classList.remove('dragging')}><i ref={thumb} /></div></div>
    </div>
  );
}
