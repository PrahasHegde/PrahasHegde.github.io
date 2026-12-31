import { useEffect, useRef, useState, type ReactNode } from 'react';
import { allProjects, demos, experience, type Tag } from '../data/content';
import { jump, prefersReducedMotion } from '../lib/ui';
import { useSeen } from '../lib/motion';
import { Reveal } from './Reveal';
import { SectionHead } from './SectionHead';

/** Counts up once, when it scrolls into view. Screen readers get the final value straight away. */
function CountUp({ to, prefix = '', suffix = '', decimals = 0 }: { to: number; prefix?: string; suffix?: string; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useSeen(ref, '-10%');
  const [v, setV] = useState(() => (prefersReducedMotion() ? to : 0));
  useEffect(() => {
    if (!inView || prefersReducedMotion()) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - t0) / 1400));
      setV(k < 1 ? to * (1 - Math.pow(1 - k, 4)) : to);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to]);
  const show = (n: number) => prefix + n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
  return (
    <span ref={ref} className="num">
      <span className="sr-only">{show(to)}</span>
      <span aria-hidden="true">{show(v)}</span>
    </span>
  );
}

function Tile({ to, kicker, className = '', i, children }: { to: string; kicker: string; className?: string; i: number; children: ReactNode }) {
  return (
    <Reveal as="button" type="button" className={`tile ${className}`.trim()} onClick={() => jump(to)} delay={(i % 4) * 0.05}>
      <span className="t-k mono">{kicker}</span>
      {children}
    </Reveal>
  );
}

const fields: { label: string; tag: Tag }[] = [
  { label: 'Agents', tag: 'agents' }, { label: 'RAG', tag: 'rag' }, { label: 'Evals', tag: 'eval' },
  { label: 'Vision', tag: 'cv' }, { label: 'Robotics', tag: 'robotics' }, { label: 'Data', tag: 'data' },
];
const segs = fields.map((f) => ({ ...f, n: allProjects.filter((p) => p.tags.includes(f.tag)).length }));
const h = (v: string) => ({ ['--h' as string]: v });

export function Numbers() {
  return (
    <section id="numbers">
      <div className="wrap">
        <SectionHead n="04" kicker="By the numbers" title="The receipts">
          Every figure comes from a project on this page. Pick one to see where.
        </SectionHead>
        <div className="bento">
          <Tile i={0} to="p-tiebreak" kicker="Tiebreak · LLM eval" className="t-big">
            <span className="t-row"><CountUp to={91} suffix="%" /><span className="t-vs">vs <b>43%</b></span></span>
            <span className="t-l">accuracy of 6 large open models <b>with</b> the rule text, against 43% from memory.</span>
            <span className="t-bars" aria-hidden="true">
              <span style={h('43%')}><i className="base" />From memory</span>
              <span style={h('91%')}><i />With the rules</span>
            </span>
          </Tile>
          <Tile i={1} to="p-wikipilot" kicker="WikiPilot · time-travel RAG" className="t-wide">
            <CountUp to={862076} />
            <span className="t-l">Wikipedia article versions you can query as of any day since 2003</span>
            <span className="t-time" aria-hidden="true"><i /></span>
            <span className="t-axis mono" aria-hidden="true"><span>2003</span><span>2026</span></span>
          </Tile>
          <Tile i={2} to="p-tiebreak" kicker="Graded answers">
            <CountUp to={684} />
            <span className="t-l">across 8 open-weight models. None graded by another AI.</span>
            <span className="t-dots" aria-hidden="true">{Array.from({ length: 8 }, (_, k) => <i key={k} />)}</span>
          </Tile>
          <Tile i={3} to="p-grpo" kicker="GRPO post-training">
            <span className="t-row">
              <CountUp to={55} suffix="%" />
              <svg className="t-ring" viewBox="0 0 36 36" aria-hidden="true">
                <circle cx="18" cy="18" r="15" />
                <circle cx="18" cy="18" r="15" className="val" pathLength="100" strokeDasharray="55 100" />
                <circle cx="18" cy="18" r="15" className="base" pathLength="100" strokeDasharray="25 100" />
              </svg>
            </span>
            <span className="t-l">Gemma-2 2B on ARC, against a 25% random baseline</span>
          </Tile>
          <Tile i={4} to="p-footballkg" kicker="Football Knowledge Graph" className="t-wide">
            <CountUp to={120496} />
            <span className="t-l">nodes, joined by 421,592 edges: every men’s international since 1872</span>
          </Tile>
          <Tile i={5} to="demos" kicker="Live demos">
            <CountUp to={demos.length} />
            <span className="t-l">apps live right now. Go on, try to break one.</span>
          </Tile>
          <Tile i={6} to="p-gpt" kicker="GPT from scratch">
            <CountUp to={6.41} prefix="$" decimals={2} />
            <span className="t-l">of cloud GPU time to train a 110M-parameter model and teach it to chat</span>
          </Tile>
          <Tile i={7} to="experience" kicker="Internships" className="t-wide">
            <CountUp to={experience.length} />
            <span className="t-l">from customer-support AI to knowledge graphs at BMW Group</span>
            <span className="t-line" aria-hidden="true">{experience.map((r, k) => <i key={r.id} className={k === experience.length - 1 ? 'now' : undefined} />)}</span>
          </Tile>
          <Tile i={8} to="work" kicker="Projects on this site" className="t-wide">
            <CountUp to={allProjects.length} />
            <span className="t-seg" aria-hidden="true">{segs.map((s) => <i key={s.tag} style={{ flex: s.n, background: `var(--c-${s.tag})` }} />)}</span>
            <span className="t-legend">{segs.map((s) => <span key={s.tag}><i style={{ background: `var(--c-${s.tag})` }} />{s.label} {s.n}</span>)}</span>
          </Tile>
        </div>
      </div>
    </section>
  );
}
