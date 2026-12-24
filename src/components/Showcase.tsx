import { Fragment, useRef } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';

/* ---------------- manifesto: words light up as you scroll ---------------- */

// `accentFrom`: index of the first word shown in the accent colour.
const QUOTES = [
  { kicker: 'in AI', text: 'Models learn what’s likely. I engineer for what’s true.', accentFrom: 4 },
  { kicker: 'in life', text: 'Never give up.', accentFrom: Infinity },
];

function Word({ w, i, n, p, em }: { w: string; i: number; n: number; p: MotionValue<number>; em: boolean }) {
  const start = i / n, end = start + 1.5 / n;
  const opacity = useTransform(p, [start, end], [0.14, 1]);
  return <motion.span style={{ opacity }} className={em ? 'em' : undefined}>{w} </motion.span>;
}

export function Manifesto() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.6'] });
  const total = QUOTES.reduce((n, q) => n + q.text.split(' ').length, 0);
  let k = 0; // words light up in order, across both quotes
  return (
    <section className="manifesto" aria-label="What I believe">
      <div className="wrap" ref={ref}>
        {QUOTES.map((q) => (
          <div className="m-quote" key={q.kicker}>
            <p className="mono m-kicker"><span className="slash">//</span> {q.kicker}</p>
            <div className="m-text">
              <span className="sr-only">{q.text}</span>
              <span aria-hidden="true">
                {q.text.split(' ').map((w, i) => (
                  <Fragment key={i}>
                    {i === q.accentFrom && <br />}
                    <Word w={w} i={k++} n={total} p={scrollYProgress} em={i >= q.accentFrom} />
                  </Fragment>
                ))}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
