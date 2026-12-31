import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useSeen } from '../lib/motion';
import { copyProjectLink, dot, ext, projectUrl, withTransition } from '../lib/ui';
import { about, allProjects, demos, featured, filters, more, gptChart, tiebreakChart, type Filter, type Focus, type Project } from '../data/content';
import { details } from '../data/details';
import { Arrow } from './Icons';
import { Diagram } from './Diagrams';
import { Rail } from './Rail';
import { takeTurns } from '../lib/order';
import { SectionHead } from './SectionHead';
import { FocusArt } from './Sections';
import { TryThis } from './TryThis';

const demoOf = (p: Project) => demos.find((d) => d.id === p.id);
const matches = (p: Project, f: Filter) => f === 'all' || p.tags.includes(f);

function Links({ p }: { p: Project }) {
  if (!p.links?.length) return p.note ? <div className="note">{p.note}</div> : null;
  return (
    <div className="links">
      {p.links.map((l) => <a key={l.href} href={l.href} {...ext} aria-label={`${l.label}: ${p.title} (new tab)`}>{l.label}<Arrow /></a>)}
    </div>
  );
}

function Shot({ src, sizes, alt = '', w = 1200 }: { src: string; sizes: string; alt?: string; w?: number }) {
  return <img src={src} srcSet={`${src.replace('.webp', '-720.webp')} 720w, ${src} ${w}w`} sizes={sizes} alt={alt} decoding="async" width={w} height={Math.round(w * 0.625)} loading="lazy" />;
}

function Compare() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useSeen(ref, '-10%');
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

/** The GPT's benchmark score during training, between random guessing and GPT-2. */
function Climb() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useSeen(ref, '-10%');
  const { scores, gpt2, chance } = gptChart;
  const y = (v: number) => ((30.5 - v) / 6.7) * 100; // the chart runs from 23.8% to 30.5%
  const line = scores.map((v, i) => `${(i / (scores.length - 1)) * 100} ${y(v)}`).join('L');
  const end = scores[scores.length - 1];
  return (
    <div ref={ref} className={`compare climb${inView ? ' in' : ''}`}>
      <h4>{gptChart.title}</h4>
      <p className="note">{gptChart.note}</p>
      <div className="climb-plot" role="img" aria-label={`HellaSwag score rising from ${scores[0]}% to ${end}% during training. GPT-2 124M scores ${gpt2}%, random guessing ${chance}%.`}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path className="ref" d={`M0 ${y(gpt2)}H100M0 ${y(chance)}H100`} />
          <path className="area" d={`M${line}L100 100L0 100Z`} />
          <path className="run" d={`M${line}`} />
        </svg>
        <span className="ref-l" style={{ top: `${y(gpt2)}%` }}>GPT-2 124M · {gpt2}%</span>
        <span className="ref-l under" style={{ top: `${y(chance)}%` }}>Random guessing · {chance}%</span>
        <i className="tip" style={{ top: `${y(end)}%` }} />
        <b style={{ top: `${y(end)}%` }}>{end}%</b>
      </div>
    </div>
  );
}

/** The two lead projects share the top row; each opens with its own result. */
const LEADS: Record<string, (() => JSX.Element) | undefined> = { 'p-tiebreak': Compare, 'p-gpt': Climb };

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

/** A project card: one picture, one sentence. A click opens the pop-up; */
function Card({ p, onOpen }: { p: Project; onOpen: () => void }) {
  const Lead = LEADS[p.id];
  const main = (
    <div className="card-body">
      <span className="kick mono">{p.kicker}</span>
      <h3><button type="button" aria-haspopup="dialog" onClick={onOpen}>{p.title}</button></h3>
      <p className="what">{p.what ?? `${p.line}.`}</p>
      <div className="card-foot">
        <Links p={p} />
        <button type="button" className="toggle" aria-haspopup="dialog" aria-label={`How it works: ${p.title}`} onClick={onOpen}>How it works</button>
      </div>
    </div>
  );
  return (
    <article id={p.id} className={`card${Lead ? ' flag' : ''}`} style={{ ...dot(p.hue), ['--vt' as string]: p.id }}>
      {Lead ? <><Lead />{main}</> : <><Visual p={p} sizes="(max-width:640px) 92vw, (max-width:980px) 46vw, 30vw" />{main}</>}
    </article>
  );
}

/** Everything else: a small picture in a sliding row, opens the same pop-up. */
function Tile({ p, onOpen, copy }: { p: Project; onOpen: () => void; /** Shown a second time, in a pop-up: no id. */ copy?: boolean }) {
  return (
    <li id={copy ? undefined : p.id} className="tile-p" style={dot(p.hue)}>
      <Visual p={p} sizes="300px" />
      <div className="tile-t">
        <span className="kick mono">{p.kicker}</span>
        <h4><button type="button" aria-haspopup="dialog" onClick={onOpen}>{p.title}</button></h4>
        <p>{p.line ?? p.what}</p>
      </div>
    </li>
  );
}

const vision = (p: Project) => p.hue === 'cv' || p.hue === 'robotics';
const RAILS = [
  { title: 'Language models, data and machine learning', items: takeTurns(more.filter((p) => !vision(p)), 'language') },
  { title: 'Computer vision and robotics', items: takeTurns(more.filter(vision), 'vision') },
];

/** Opens the dialog. The scrollbar's width is only measured when no other pop-up has hidden it already. */
function openModal(d: HTMLDialogElement | null) {
  if (!d || d.open) return;
  const root = document.documentElement;
  if (!document.querySelector('.pj[open]')) root.style.setProperty('--sbw', `${window.innerWidth - root.clientWidth}px`);
  d.showModal();
}
const Close = ({ onClick }: { onClick: () => void }) => (
  <button type="button" className="pj-x" aria-label="Close" onClick={onClick}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
);

/** Every project of one focus card. A project opens on top, so closing it leads back here. */
function AreaDialog({ f, onOpen, onClose }: { f: Focus; onOpen: (p: Project) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => openModal(ref.current), []);
  const close = () => ref.current?.close();
  const groups = f.groups.map((g, i) => ({
    ...g, items: allProjects.filter((p) => p.tags.includes(g.tag) && !f.groups.slice(0, i).some((x) => p.tags.includes(x.tag))),
  }));
  const all = groups.flatMap((g) => g.items);
  const live = all.filter(demoOf).length;
  return (
    <dialog ref={ref} className="pj area" style={dot(f.tag)} aria-labelledby="area-title" onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && close()} onKeyDown={(e) => e.stopPropagation()}>
      <Close onClick={close} />
      <header className="area-head">
        <div>
          <h3 id="area-title">{f.area}</h3>
          <p>{f.text}</p>
          <span className="area-n">{all.length} projects{live > 0 && <><i />{live} live</>}</span>
        </div>
        <FocusArt tag={f.tag} />
      </header>
      <div className="area-body">
        {groups.map((g) => (
          <div key={g.tag} role="group" aria-label={g.title ?? f.area}>
            {g.title && <h4 className="area-t">{g.title}<span>{g.items.length}</span></h4>}
            <ul role="list">{g.items.map((p) => <Tile key={p.id} p={p} copy onOpen={() => onOpen(p)} />)}</ul>
          </div>
        ))}
      </div>
    </dialog>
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
    openModal(ref.current);
    ref.current?.scrollTo(0, 0);
  }, [p]);
  // On a low window the content scales down a little, so the whole project shows without scrolling. Phones, also held sideways, scroll as usual.
  useEffect(() => {
    const fit = () => {
      const d = ref.current, box = d?.firstElementChild as HTMLElement | null;
      if (!d || !box) return;
      let z = 1;
      box.style.zoom = '1';
      if (!window.matchMedia('(min-width:861px) and (min-height:521px)').matches) return;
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
  const demo = demoOf(p);
  const full = { ...p, stack: p.stack ?? more?.stack, metrics: p.metrics ?? more?.metrics };
  return (
    <dialog ref={ref} className="pj" style={dot(p.hue)} aria-labelledby="pj-title" onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && close()}
      onKeyDown={(e) => e.stopPropagation() /* the site search would open behind the pop-up */}>
      <div className="pj-in">
        <Close onClick={close} />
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
          {demo && <p className="try"><TryThis d={demo} /></p>}
          <Links p={p} />
        </div>
        {more && <div className="pj-more"><h4>Highlights</h4><CopyLink key={p.id} p={p} /><ul className="pj-points">{more.points.map((x) => <li key={x}>{x}</li>)}</ul></div>}
      </div>
    </dialog>
  );
}

export function Work() {
  const [filter, setFilter] = useState<Filter>('all');
  // ?project=garmi opens that project, so it can be linked from an application
  const [shown, setShown] = useState<Project | null>(() => allProjects.find((p) => p.id === `p-${new URLSearchParams(location.search).get('project')}`) ?? null);
  const [area, setArea] = useState<Focus | null>(null);
  useEffect(() => {
    const on = (e: Event) => setArea(about.focus.find((f) => f.tag === (e as CustomEvent<string>).detail) ?? null);
    window.addEventListener('portfolio:area', on);
    return () => window.removeEventListener('portfolio:area', on);
  }, []);
  useEffect(() => {
    const u = new URL(location.href);
    if (shown) u.searchParams.set('project', shown.id.slice(2)); else u.searchParams.delete('project');
    if (u.href !== location.href) history.replaceState(null, '', u);
  }, [shown]);

  useEffect(() => {
    const onReveal = (e: Event) => {
      const p = allProjects.find((x) => x.id === (e as CustomEvent<string>).detail);
      if (!p) return;
      if (!matches(p, filter)) setFilter('all');
      setShown(p);
    };
    const onFilter = (e: Event) => setFilter((e as CustomEvent<Filter>).detail);
    window.addEventListener('portfolio:reveal', onReveal);
    window.addEventListener('portfolio:filter', onFilter);
    return () => {
      window.removeEventListener('portfolio:reveal', onReveal);
      window.removeEventListener('portfolio:filter', onFilter);
    };
  }, [filter]);

  // "All" stays short: the featured cards, then the sliding rows. A filter goes deep: every match gets a card.
  const cards = filter === 'all' ? featured : allProjects.filter((p) => matches(p, filter));

  const card = (p: Project) => <Card key={p.id} p={p} onOpen={() => setShown(p)} />;
  const leads = cards.filter((p) => LEADS[p.id]);

  return (
    <section id="work">
      <div className="wrap">
        <SectionHead n="03" kicker="Selected work" title="Things I’ve built">
          My top {featured.length} first, then {more.length} more to slide through. Click any picture for the full story.
        </SectionHead>

        <div className="filters" role="group" aria-label="Filter projects">
          {filters.map((f) => (
            <button key={f.id} className="chip" type="button" aria-pressed={filter === f.id} onClick={() => withTransition(() => flushSync(() => setFilter(f.id)))}>{f.label}</button>
          ))}
        </div>

        <div className="cards">
          {leads.length > 0 && <div className="duo">{leads.map(card)}</div>}
          {cards.filter((p) => !LEADS[p.id]).map(card)}
        </div>
      </div>
      {filter === 'all' && (
        <div className="rails">
          {RAILS.map((r) => <Rail key={r.title} title={r.title} count={r.items.length}>{r.items.map((p) => <Tile key={p.id} p={p} onOpen={() => setShown(p)} />)}</Rail>)}
        </div>
      )}
      {area && <AreaDialog f={area} onOpen={setShown} onClose={() => setArea(null)} />}
      {shown && <ProjectDialog p={shown} onClose={() => setShown(null)} />}
    </section>
  );
}
