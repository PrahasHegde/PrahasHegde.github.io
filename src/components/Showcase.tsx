import { Fragment, useCallback, useRef } from 'react';
import { useOnScroll } from '../lib/motion';

/* ---------------- manifesto: words light up as you scroll ---------------- */

const KICKER = 'What I believe';
const TEXT = 'Models learn what’s likely. I engineer for what’s true.';
const WORDS = TEXT.split(' ');
const ACCENT_FROM = 4; // index of the first word shown in the accent colour

export function Manifesto() {
  const box = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLSpanElement>(null);
  // Starts when the top is 85% down the window, all lit when the bottom is 60% down it.
  useOnScroll(useCallback(() => {
    if (!box.current || !words.current) return;
    const r = box.current.getBoundingClientRect(), vh = window.innerHeight;
    const p = (0.85 * vh - r.top) / (r.height + 0.25 * vh) * (WORDS.length + 0.5);
    words.current.querySelectorAll('span').forEach((w, i) => { w.style.opacity = String(0.14 + 0.86 * Math.min(1, Math.max(0, (p - i) / 1.5))); });
  }, []));
  return (
    <section className="manifesto" aria-label={KICKER}>
      <div className="wrap" ref={box}>
        <div className="m-quote">
          <p className="mono m-kicker"><span className="slash">//</span> {KICKER}</p>
          <div className="m-text">
            <span className="sr-only">{TEXT}</span>
            <span aria-hidden="true" ref={words}>
              {WORDS.map((w, i) => (
                <Fragment key={i}>
                  {i === ACCENT_FROM && <br />}
                  <span className={i >= ACCENT_FROM ? 'em' : undefined}>{w} </span>
                </Fragment>
              ))}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
