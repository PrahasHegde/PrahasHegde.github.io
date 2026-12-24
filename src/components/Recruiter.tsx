import { useState, type KeyboardEvent } from 'react';
import { demos, DEMOS_LARGE, fits, profile } from '../data/content';
import { jump, mailtoAbout } from '../lib/ui';
import { Arrow, Mail } from './Icons';
import { Reveal } from './Reveal';
import { SectionHead } from './SectionHead';

const dot = (hue: string) => ({ ['--dot' as string]: `var(--c-${hue})` });
const ext = { target: '_blank', rel: 'noopener' } as const;

/** Deployed apps, first thing after the hero. */
export function Demos() {
  return (
    <section id="demos">
      <div className="wrap">
        <SectionHead n="01" kicker="Live demos" title="Don’t take my word for it">
          {demos.length} apps, deployed and running. Nothing to install: open one and try to break it.
        </SectionHead>
        <div className="demos">
          {demos.map((d, i) => (
            <Reveal key={d.id} className={`demo${i >= DEMOS_LARGE ? ' mini' : ''}`} style={dot(d.hue)} delay={(i % 3) * 0.06}>
              <a className="demo-shot" href={d.href} {...ext} tabIndex={-1} aria-hidden="true">
                <img src={d.shot} srcSet={`${d.shot.replace('.webp', '-720.webp')} 720w, ${d.shot} 1200w`} sizes="(max-width:640px) 86vw, (max-width:980px) 48vw, 32vw" alt="" decoding="async" width={1200} height={750} loading="lazy" />
                <span className="demo-live"><i />{d.signIn ? 'Live · sign-in' : 'Live'}</span>
              </a>
              <div className="demo-body">
                <h3>{d.title}</h3>
                <p>{d.line}</p>
                {d.signIn
                  ? <p className="demo-try"><b>Private workspace:</b> <a href={`mailto:${profile.email}?subject=${encodeURIComponent(`Access to ${d.title}`)}`}>email me for access</a>, then {d.tryThis}</p>
                  : <p className="demo-try"><b>Try this:</b> {d.tryThis}</p>}
                <div className="demo-links">
                  <a className="btn primary" href={d.href} {...ext} aria-label={`Open demo: ${d.title} (new tab)`}>Open demo<Arrow /></a>
                  <a href={d.code} {...ext} aria-label={`Code: ${d.title} (new tab)`}>Code</a>
                  <button type="button" onClick={() => jump(d.id)} aria-label={`How it works: ${d.title}`}>How it works</button>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Pick the role you're hiring for, get the matching evidence. */
export function RoleFit() {
  const [sel, setSel] = useState(0);
  const f = fits[sel];
  const onKey = (e: KeyboardEvent) => {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (sel + step + fits.length) % fits.length;
    setSel(next);
    document.getElementById(`fit-${fits[next].id}`)?.focus();
  };
  return (
    <section id="fit" aria-labelledby="fit-title">
      <div className="wrap">
        <Reveal className="fit">
          <div className="fit-pick">
            <h2 id="fit-title">What are you hiring for?</h2>
            <p>Pick a role and skip to the relevant proof.</p>
            <div role="tablist" aria-labelledby="fit-title" aria-orientation="vertical" onKeyDown={onKey}>
              {fits.map((x, i) => (
                <button key={x.id} id={`fit-${x.id}`} type="button" role="tab" aria-selected={i === sel} aria-controls="fit-panel" tabIndex={i === sel ? 0 : -1} style={dot(x.hue)} onClick={() => setSel(i)}>
                  {x.role}
                </button>
              ))}
            </div>
          </div>
          <div className="fit-panel" id="fit-panel" role="tabpanel" aria-labelledby={`fit-${f.id}`}>
            <p className="fit-pitch">{f.pitch}</p>
            <ul className="fit-proof">
              {f.proof.map((p) => (
                <li key={p.id}>
                  <button type="button" onClick={() => jump(p.id)}><b>{p.label}</b><span>{p.text}</span></button>
                </li>
              ))}
            </ul>
            <ul className="stack">{f.stack.map((t) => <li key={t}>{t}</li>)}</ul>
            <a className="btn primary" href={mailtoAbout(f.role)}><Mail />Email me about this role</a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
