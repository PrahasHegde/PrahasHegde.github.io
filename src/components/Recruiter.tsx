import { useState, type KeyboardEvent } from 'react';
import { fits } from '../data/content';
import { jump, mailtoAbout } from '../lib/ui';
import { Mail } from './Icons';
import { Reveal } from './Reveal';

const dot = (hue: string) => ({ ['--dot' as string]: `var(--c-${hue})` });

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
        <Reveal className="fit" style={dot(f.hue)}>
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
