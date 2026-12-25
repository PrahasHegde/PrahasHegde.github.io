import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useInView } from 'framer-motion';
import { copyProjectLink, projectUrl, withTransition } from '../lib/ui';
import { demos, featured, filters, more, MORE_SHOWN, profile, tiebreakChart, type Filter, type Project } from '../data/content';
import { details } from '../data/details';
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

const dot = (p: Project) => ({ ['--dot' as string]: `var(--c-${p.hue})` });

function Metrics({ p }: { p: Project }) {
  return p.metrics ? <div className="metrics">{p.metrics.map((m) => <div key={m.v}><b>{m.v}</b><span>{m.l}</span></div>)}</div> : null;
}
function Stack({ p }: { p: Project }) {
  return p.stack ? <ul className="stack">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul> : null;
}

/** The project's picture: a screenshot of the live app, a photo or a drawing. */
function Visual({ p, sizes, link }: { p: Project; sizes: string; link?: boolean }) {
  const demo = demoOf(p);
  const shot = demo && <><Shot src={demo.shot} sizes={sizes} /><span className="live"><i />{demo.signIn ? 'Sign-in' : 'Live'}</span></>;
  return (
    <div className={`visual${demo ? ' framed' : ''}`}>
      {demo ? (link ? <a href={demo.href} {...ext} aria-label={`Open ${demo.title} (new tab)`}>{shot}</a> : <div className="frame">{shot}</div>)
        : p.video && link ? (
          <video key={p.id} controls playsInline preload="none" poster={`${p.video.src}.webp`} aria-label={p.video.label}>
            <source src={`${p.video.src}.mp4`} type="video/mp4" />
            {!p.video.silent && <track kind="captions" src={`${p.video.src}.vtt`} srcLang="en" label="English" default />}
          </video>
        )
        : p.photo ? <><Shot src={p.photo.src} alt={p.photo.alt} w={p.photo.w} sizes={sizes} />{p.video && <span className="live film">▶ Video · {p.video.length}</span>}</>
        : <Diagram id={p.id} />}
    </div>
  );
}

/** A project card: one picture, one sentence. A click opens the pop-up; `.detail` is only for the PDF CV. */
function Card({ p, flag, onOpen }: { p: Project; flag?: boolean; onOpen: () => void }) {
  const url = demoOf(p)?.href ?? p.links?.[0]?.href; // printed next to the title in the PDF CV
  const main = (
    <div className="card-body">
      <span className="kick mono">{p.kicker}</span>
      <h3><button type="button" aria-haspopup="dialog" onClick={onOpen}>{p.title}</button>{url && <a className="print-url" href={url}>{url.replace('https://', '')}</a>}</h3>
      <p className="what">{p.what ?? `${p.line}.`}</p>
      <div className="detail">
        {p.body.map((b, i) => <p key={i}>{b}</p>)}
        <Metrics p={p} />
        <Stack p={p} />
      </div>
      <div className="card-foot">
        <Links p={p} />
        <button type="button" className="toggle" aria-haspopup="dialog" aria-label={`How it works: ${p.title}`} onClick={onOpen}>How it works</button>
      </div>
    </div>
  );
  return (
    <article id={p.id} className={`card${flag ? ' flag' : ''}`} style={{ ...dot(p), ['--vt' as string]: p.id }}>
      {flag ? <>{main}<Compare /></> : <><Visual p={p} sizes="(max-width:640px) 92vw, (max-width:980px) 46vw, 30vw" />{main}</>}
    </article>
  );
}

/** Everything else: one line each, opens the same pop-up. */
function Row({ p, onOpen }: { p: Project; onOpen: () => void }) {
  const demo = demoOf(p);
  return (
    <div id={p.id} className={`item${more.indexOf(p) >= MORE_SHOWN ? ' extra' : ''}`}>
      <h4><button type="button" aria-haspopup="dialog" onClick={onOpen}>{p.title}</button></h4>
      <span className="line">{p.line ?? p.what}</span>
      <span className="state">{demo && <span className="live"><i />{demo.signIn ? 'Sign-in' : 'Live'}</span>}</span>
      <span className="chev" aria-hidden="true" />
      <div className="detail"><div>{p.body.map((b, i) => <p key={i}>{b}</p>)}</div></div>
    </div>
  );
}

/** The whole project in a pop-up: picture, text, numbers, stack and links. Esc, the backdrop and the button close it. */
/** Says so itself: the site's toast would sit behind the pop-up. */
function CopyLink({ p }: { p: Project }) {
  const [msg, setMsg] = useState('Copy link');
  return <button type="button" className="pj-share" onClick={async () => { setMsg((await copyProjectLink(p.id)) ? 'Link copied' : projectUrl(p.id)); setTimeout(() => setMsg('Copy link'), 4000); }}><span role="status">{msg}</span></button>;
}

function ProjectDialog({ p, onClose }: { p: Project; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    if (!ref.current?.open) {
      root.style.setProperty('--sbw', `${window.innerWidth - root.clientWidth}px`);
      ref.current?.showModal();
    }
    ref.current?.scrollTo(0, 0);
  }, [p]);
  // On a low window the content scales down a little, so the whole project shows without scrolling. Phones scroll as usual.
  useEffect(() => {
    const fit = () => {
      const d = ref.current, box = d?.firstElementChild as HTMLElement | null;
      if (!d || !box) return;
      let z = 1;
      box.style.zoom = '1';
      if (!window.matchMedia('(min-width:861px)').matches) return;
      while (d.scrollHeight > d.clientHeight && z > 0.68) box.style.zoom = String(z -= 0.02);
    };
    fit();
    let live = true;
    void document.fonts?.ready.then(() => live && fit());
    window.addEventListener('resize', fit);
    return () => { live = false; window.removeEventListener('resize', fit); };
  }, [p]);
  const close = () => ref.current?.close();
  const more = details[p.id];
  const full = { ...p, stack: p.stack ?? more?.stack, metrics: p.metrics ?? more?.metrics };
  return (
    <dialog ref={ref} className="pj" style={dot(p)} aria-labelledby="pj-title" onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && close()}
      onKeyDown={(e) => e.stopPropagation() /* the site search would open behind the pop-up */}>
      <div className="pj-in">
        <button type="button" className="pj-x" aria-label="Close" onClick={close}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
        <div className="pj-media">
          {p.id === 'p-tiebreak' ? <Compare /> : <Visual p={p} link sizes="(max-width:860px) 94vw, 540px" />}
          {full.stack && <><h4>Built with</h4><Stack p={full} /></>}
        </div>
        <div className="pj-text">
          <span className="kick mono">{p.kicker} · {p.when}</span>
          <h3 id="pj-title">{p.title}</h3>
          <p className="pj-what">{p.what ?? `${p.line}.`}</p>
          {p.body.map((b, i) => <p key={i}>{b}</p>)}
          <Metrics p={full} />
          <TryThis p={p} />
          <Links p={p} />
        </div>
        {more && <div className="pj-more"><h4>Highlights</h4><CopyLink key={p.id} p={p} /><ul className="pj-points">{more.points.map((x) => <li key={x}>{x}</li>)}</ul></div>}
      </div>
    </dialog>
  );
}

export function Work() {
  const [filter, setFilter] = useState<Filter>('all');
  const [expanded, setExpanded] = useState(false);
  // ?project=garmi opens that project, so it can be linked from an application
  const [shown, setShown] = useState<Project | null>(() => all.find((p) => p.id === `p-${new URLSearchParams(location.search).get('project')}`) ?? null);
  useEffect(() => {
    const u = new URL(location.href);
    if (shown) u.searchParams.set('project', shown.id.slice(2)); else u.searchParams.delete('project');
    if (u.href !== location.href) history.replaceState(null, '', u);
  }, [shown]);

  useEffect(() => {
    const onReveal = (e: Event) => {
      const p = all.find((x) => x.id === (e as CustomEvent<string>).detail);
      if (!p) return;
      if (!matches(p, filter)) setFilter('all');
      if (more.includes(p)) setExpanded(true);
      setShown(p);
    };
    const onFilter = (e: Event) => setFilter((e as CustomEvent<Filter>).detail);
    const showAll = () => { setFilter('all'); setShown(null); };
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
          {cards.map((p) => <Card key={p.id} p={p} flag={p.id === 'p-tiebreak'} onOpen={() => setShown(p)} />)}
        </div>

        {rows.length > 0 && (
          <div className="more">
            <h3>{filter === 'all' ? 'More projects' : 'Also in this area'}</h3>
            <div className="rows">
              {rows.map((p) => <Row key={p.id} p={p} onOpen={() => setShown(p)} />)}
            </div>
            {collapsed && <button className="btn show-all" type="button" onClick={() => setExpanded(true)}>Show {more.length - MORE_SHOWN} more</button>}
          </div>
        )}
      </div>
      {shown && <ProjectDialog p={shown} onClose={() => setShown(null)} />}
    </section>
  );
}
