import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useInView } from 'framer-motion';
import { withTransition } from '../lib/ui';
import { demos, featured, filters, more, MORE_SHOWN, profile, tiebreakChart, type Filter, type Project } from '../data/content';
import { Arrow } from './Icons';
import { Diagram, hasDiagram } from './Diagrams';
import { SectionHead } from './SectionHead';

const all = [...featured, ...more];
const demoOf = (p: Project) => demos.find((d) => d.id === p.id);
const hasVisual = (p: Project) => !!demoOf(p) || !!p.photo || hasDiagram(p.id);
const matches = (p: Project, f: Filter) => f === 'all' || p.tags.includes(f);
const ext = { target: '_blank', rel: 'noopener' } as const;

function Links({ p }: { p: Project }) {
  if (!p.links?.length) return p.note ? <div className="note">{p.note}</div> : null;
  return (
    <div className="links">
      {p.links.map((l) => <a key={l.href} href={l.href} {...ext} aria-label={`${l.label}: ${p.title} (new tab)`}>{l.label}<Arrow /></a>)}
    </div>
  );
}

function TryThis({ p }: { p: Project }) {
  const d = demoOf(p);
  if (!d) return null;
  return d.signIn
    ? <p className="try"><b>Private workspace:</b> <a href={`mailto:${profile.email}?subject=${encodeURIComponent(`Access to ${d.title}`)}`}>email me for access</a>, then {d.tryThis}.</p>
    : <p className="try"><b>Try this:</b> {d.tryThis}.</p>;
}

function Shot({ src, sizes, alt = '', w = 1200 }: { src: string; sizes: string; alt?: string; w?: number }) {
  return <img src={src} srcSet={`${src.replace('.webp', '-720.webp')} 720w, ${src} ${w}w`} sizes={sizes} alt={alt} decoding="async" width={w} height={Math.round(w * 0.625)} loading="lazy" />;
}

function Compare() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  return (
    <div ref={ref} className={`compare${inView ? ' in' : ''}`}>
      <h4>{tiebreakChart.title}</h4>
      <p className="note">{tiebreakChart.note}</p>
      {tiebreakChart.bars.map((b) => (
        <div className="bar-row" key={b.label}>
          <div className="lbl"><span>{b.label}</span><b>{b.value}%</b></div>
          <div className={`bar${b.good ? ' good' : ''}`} role="img" aria-label={`${b.label}: ${b.value}%`}>
            <i style={{ ['--w' as string]: `${b.value}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

/** A project card: one picture, one sentence. The detail opens on request and always prints in the CV. */
function Card({ p, flag }: { p: Project; flag?: boolean }) {
  const [open, setOpen] = useState(false);
  const demo = demoOf(p);
  const url = demo?.href ?? p.links?.[0]?.href; // printed next to the title in the PDF CV
  const main = (
    <div className="card-body">
      <span className="kick mono">{p.kicker}</span>
      <h3>{p.title}{url && <a className="print-url" href={url}>{url.replace('https://', '')}</a>}</h3>
      <p className="what">{p.what ?? `${p.line}.`}</p>
      <div className={`detail${open ? ' open' : ''}`} id={`${p.id}-detail`}>
        {p.body.map((b, i) => <p key={i}>{b}</p>)}
        {p.metrics && <div className="metrics">{p.metrics.map((m) => <div key={m.v}><b>{m.v}</b><span>{m.l}</span></div>)}</div>}
        <TryThis p={p} />
        {p.stack && <ul className="stack">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>}
      </div>
      <div className="card-foot">
        <Links p={p} />
        <button type="button" className="toggle" aria-expanded={open} aria-controls={`${p.id}-detail`} aria-label={`How it works: ${p.title}`} onClick={() => setOpen(!open)}>
          {open ? 'Less' : 'How it works'}
        </button>
      </div>
    </div>
  );
  return (
    <article id={p.id} className={`card${flag ? ' flag' : ''}`} style={{ ['--dot' as string]: `var(--c-${p.hue})`, ['--vt' as string]: p.id }}>
      {flag ? <>{main}<Compare /></> : (
        <>
          <div className={`visual${demo ? ' framed' : ''}`}>
            {demo ? <a href={demo.href} {...ext} tabIndex={-1} aria-hidden="true"><Shot src={demo.shot} sizes="(max-width:640px) 92vw, (max-width:980px) 46vw, 30vw" /><span className="live"><i />Live</span></a> : p.photo ? <Shot src={p.photo.src} alt={p.photo.alt} w={p.photo.w} sizes="(max-width:640px) 92vw, (max-width:980px) 46vw, 30vw" /> : <Diagram id={p.id} />}
          </div>
          {main}
        </>
      )}
    </article>
  );
}

/** Everything else: one line each, opens in place. */
function Row({ p, open, onToggle }: { p: Project; open: boolean; onToggle: () => void }) {
  const demo = demoOf(p);
  return (
    <div id={p.id} className={`item${open ? ' open' : ''}${more.indexOf(p) >= MORE_SHOWN ? ' extra' : ''}`}>
      <h4><button type="button" aria-expanded={open} aria-controls={`${p.id}-detail`} onClick={onToggle}>{p.title}</button></h4>
      <span className="line">{p.line ?? p.what}</span>
      <span className="state">{demo && <span className="live"><i />{demo.signIn ? 'Sign-in' : 'Live'}</span>}</span>
      <span className="chev" aria-hidden="true" />
      <div className="detail" id={`${p.id}-detail`}>
        <div>
          {p.body.map((b, i) => <p key={i}>{b}</p>)}
          <TryThis p={p} />
          <Links p={p} />
        </div>
        {open && demo && <Shot src={demo.shot} sizes="(max-width:760px) 88vw, 340px" />}
        {open && !demo && p.photo && <Shot src={p.photo.src} alt={p.photo.alt} w={p.photo.w} sizes="(max-width:760px) 88vw, 340px" />}
      </div>
    </div>
  );
}

export function Work() {
  const [filter, setFilter] = useState<Filter>('all');
  const [expanded, setExpanded] = useState(false);
  const [openRow, setOpenRow] = useState<string | null>(null);

  useEffect(() => {
    const onReveal = (e: Event) => {
      const p = all.find((x) => x.id === (e as CustomEvent<string>).detail);
      if (!p) return;
      if (!matches(p, filter)) setFilter('all');
      if (more.includes(p)) { setExpanded(true); setOpenRow(p.id); }
    };
    const onFilter = (e: Event) => setFilter((e as CustomEvent<Filter>).detail);
    const showAll = () => setFilter('all');
    window.addEventListener('portfolio:reveal', onReveal);
    window.addEventListener('portfolio:filter', onFilter);
    window.addEventListener('portfolio:print', showAll);
    window.addEventListener('beforeprint', showAll);
    return () => {
      window.removeEventListener('portfolio:reveal', onReveal);
      window.removeEventListener('portfolio:filter', onFilter);
      window.removeEventListener('portfolio:print', showAll);
      window.removeEventListener('beforeprint', showAll);
    };
  }, [filter]);

  // "All" stays short: the featured cards, then a list. A filter goes deep: every match with a picture gets a card.
  const cards = filter === 'all' ? featured : all.filter((p) => matches(p, filter) && (featured.includes(p) || hasVisual(p)));
  const collapsed = filter === 'all' && !expanded;
  const rows = collapsed ? more.slice(0, MORE_SHOWN) : more.filter((p) => matches(p, filter) && !cards.includes(p));

  return (
    <section id="work">
      <div className="wrap">
        <SectionHead n="03" kicker="Selected work" print="Projects" title="Things I’ve built">
          The {featured.length} projects I’d show you first, then everything else in one line each. Pick a field to see more.
        </SectionHead>

        <div className="filters" role="group" aria-label="Filter projects">
          {filters.map((f) => (
            <button key={f.id} className="chip" type="button" aria-pressed={filter === f.id} onClick={() => withTransition(() => flushSync(() => setFilter(f.id)))}>{f.label}</button>
          ))}
        </div>

        <div className="cards">
          {cards.map((p) => <Card key={p.id} p={p} flag={p.id === 'p-tiebreak'} />)}
        </div>

        {rows.length > 0 && (
          <div className="more">
            <h3>{filter === 'all' ? 'More projects' : 'Also in this area'}</h3>
            <div className="rows">
              {rows.map((p) => <Row key={p.id} p={p} open={openRow === p.id} onToggle={() => setOpenRow(openRow === p.id ? null : p.id)} />)}
            </div>
            {collapsed && <button className="btn show-all" type="button" onClick={() => setExpanded(true)}>Show {more.length - MORE_SHOWN} more</button>}
          </div>
        )}
      </div>
    </section>
  );
}
