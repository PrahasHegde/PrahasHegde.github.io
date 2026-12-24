import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { demos, profile, featured, more } from '../data/content';
import { jump } from '../lib/ui';
import { Arrow } from './Icons';
import { Reveal } from './Reveal';
import { SectionHead } from './SectionHead';

const ext = { target: '_blank', rel: 'noopener' } as const;
const TIMEOUT = 15000;
type Ping = number | 'none' | undefined; // ms, no answer, still waiting

/** Contacts every app once, from the visitor's browser. It also wakes apps that have gone to sleep. */
function usePings(start: boolean) {
  const [pings, setPings] = useState<Record<string, Ping>>({});
  useEffect(() => {
    if (!start) return;
    let gone = false;
    demos.forEach(async (d) => {
      const t0 = performance.now();
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), TIMEOUT);
      let r: Ping = 'none';
      // no-cors: we learn that the server answered and how fast, nothing else
      try { await fetch(d.href, { mode: 'no-cors', credentials: 'omit', cache: 'no-store', signal: ctl.signal }); r = Math.round(performance.now() - t0); } catch { /* no answer */ }
      clearTimeout(timer);
      if (!gone) setPings((p) => ({ ...p, [d.id]: r }));
    });
    return () => { gone = true; };
  }, [start]);
  return pings;
}

const speed = (p: Ping) => (p === undefined ? '…' : p === 'none' ? 'no answer' : p < 1000 ? `${p} ms` : `${(p / 1000).toFixed(1)} s`);

/** The colour of the project an app belongs to; the window glows in it. */
const hueOf = (id: string) => [...featured, ...more].find((p) => p.id === id)?.hue ?? 'rag';

/** Every deployed app in one window. The ones that allow it run right here. */
export function Stage() {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: '0px 0px 200px 0px' });
  const pings = usePings(seen);
  const [sel, setSel] = useState(0);
  const [running, setRunning] = useState(false);
  const [ready, setReady] = useState(false);
  const d = demos[sel];
  const done = demos.filter((x) => pings[x.id] !== undefined).length;
  const up = demos.filter((x) => typeof pings[x.id] === 'number').length;

  const pick = (i: number) => { setSel(i); setRunning(false); setReady(false); };
  const stop = () => { setRunning(false); setReady(false); };

  return (
    <section id="demos">
      <div className="wrap">
        <SectionHead n="01" kicker="Live demos" title="Don’t take my word for it">
          {demos.length} apps I built and deployed. Pick one and use it: the real thing, not a recording.
        </SectionHead>
        <div className="stage-wrap" style={{ ['--dot' as string]: `var(--c-${hueOf(d.id)})` }}>
        <Reveal className="stage">
          <div className="stage-side" ref={ref}>
            <p className="stage-status" role="status">
              {done < demos.length ? 'Contacting my apps from your browser…' : <><b>{up} of {demos.length}</b> answered your browser just now</>}
            </p>
            <div className="stage-list" role="group" aria-label="Choose an app">
              {demos.map((x, i) => {
                const p = pings[x.id];
                return (
                  <button key={x.id} type="button" aria-pressed={i === sel} onClick={() => pick(i)}>
                    <i className={p === undefined ? 'wait' : p === 'none' ? 'off' : 'on'} aria-hidden="true" />
                    <span>{x.title}</span>
                    <small>{speed(p)}</small>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="stage-win">
            <div className="stage-bar">
              <span className="stage-url mono">{d.href.replace('https://', '')}</span>
              {running && <button type="button" onClick={stop}>Stop</button>}
              <a href={d.href} {...ext}>New tab<Arrow /></a>
            </div>
            <div className="stage-screen">
              <img key={d.shot} src={d.shot} alt={`Screenshot of ${d.title}`} width={1200} height={750} loading="lazy" decoding="async" />
              {running
                ? <>
                    {!ready && <p className="stage-load" role="status">Starting {d.title}…</p>}
                    <iframe key={d.id} src={d.href} title={`${d.title}, running live`} allow="camera; clipboard-write; fullscreen" className={ready ? 'ready' : ''} onLoad={() => setReady(true)} />
                  </>
                : (
                  <div className="stage-go">
                    {d.embed && <button type="button" className="btn primary in-page" onClick={() => setRunning(true)}>Run it here</button>}
                    <a className={`btn primary${d.embed ? ' in-tab' : ''}`} href={d.href} {...ext}>Open {d.title}<Arrow /></a>
                  </div>
                )}
            </div>
            <div className="stage-foot">
              <p>
                {d.signIn
                  ? <><b>Private workspace:</b> <a href={`mailto:${profile.email}?subject=${encodeURIComponent(`Access to ${d.title}`)}`}>email me for access</a>, then {d.tryThis}.</>
                  : <><b>Try this:</b> {d.tryThis}.</>}
                {!d.embed && <span className="why"> It refuses to run inside other sites, for security, so it opens in its own tab.</span>}
              </p>
              <button type="button" onClick={() => jump(d.id)}>How it works</button>
            </div>
          </div>
        </Reveal>
        </div>
      </div>
    </section>
  );
}
