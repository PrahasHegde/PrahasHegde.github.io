import { useEffect, useRef, useState, type RefObject } from 'react';
import { allProjects, demos } from '../data/content';
import { useSeen } from '../lib/motion';
import { dot, ext, jump, prefersReducedMotion } from '../lib/ui';
import { Arrow } from './Icons';
import { Reveal } from './Reveal';
import { SectionHead } from './SectionHead';
import { TryThis } from './TryThis';

const TIMEOUT = 15000;
type Ping = boolean | undefined; // answered, no answer, still waiting

/** Contacts every app once, from the visitor's browser. It also wakes apps that have gone to sleep. */
function usePings(start: boolean) {
  const [pings, setPings] = useState<Record<string, Ping>>({});
  useEffect(() => {
    if (!start) return;
    let gone = false;
    demos.forEach(async (d) => {
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), TIMEOUT);
      let r = false;
      // no-cors: we learn that the server answered, nothing else
      try { await fetch(d.href, { mode: 'no-cors', credentials: 'omit', cache: 'no-store', signal: ctl.signal }); r = true; } catch { /* no answer */ }
      clearTimeout(timer);
      if (!gone) setPings((p) => ({ ...p, [d.id]: r }));
    });
    return () => { gone = true; };
  }, [start]);
  return pings;
}

const n = demos.length;
const projectOf = (id: string) => allProjects.find((p) => p.id === id)!;

/** Whether the element is on screen right now. */
function useOnScreen(ref: RefObject<Element>) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver((es) => setOn(es[es.length - 1].isIntersecting), { threshold: 0.4 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref]);
  return on;
}

/**
 * Every deployed app in one window. The ones that allow it run right here.
 * Until the visitor picks one, a tour moves through them: the bar on the current app is a CSS animation,
 * and its end is the cue for the next one. So the button, focus or leaving the screen can pause it in CSS and it carries on from there,
 * and with reduced motion or on small screens (no bar) it never starts.
 */
export function Stage() {
  const win = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const pings = usePings(useSeen(win, '200px'));
  const visible = useOnScreen(win);
  const [{ sel, prev }, setShown] = useState({ sel: 0, prev: 0 });
  const [tour, setTour] = useState(true);
  const [running, setRunning] = useState(false);
  const [ready, setReady] = useState(false);
  const d = demos[sel], p = projectOf(d.id);
  const answers = demos.map((x) => pings[x.id]);
  const up = answers.filter(Boolean).length;

  const show = (i: number) => setShown((s) => (s.sel === i ? s : { sel: i, prev: s.sel }));
  const stop = () => { setRunning(false); setReady(false); };
  const pick = (i: number) => { show(i); setTour(false); stop(); };
  const run = () => { setTour(false); setRunning(true); };
  // where the tabs don't all fit, the current one slides into view
  useEffect(() => {
    const el = list.current, tab = el?.children[sel] as HTMLElement | undefined;
    if (el && tab) el.scrollTo({ left: tab.offsetLeft - (el.clientWidth - tab.offsetWidth) / 2, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  }, [sel]);
  // the last picture stays underneath while the new one fades in, and the next one loads ahead
  const shots = [...new Set([prev, sel, (sel + 1) % n])];

  return (
    <section id="demos">
      <div className="wrap">
        <SectionHead n="01" kicker="Live demos" title="Don’t take my word for it">
          I built and deployed these {n} apps. Pick one and put it to the test.
        </SectionHead>
        <div className="stage-wrap" style={dot(p.hue)}>
        <div className="stage-status">
          <p role="status">{answers.includes(undefined) ? 'Checking the apps…' : <><i aria-hidden="true" /><b>{up} of {n}</b> online just now</>}</p>
          {!running && <button type="button" className="stage-link stage-tour" onClick={() => setTour(!tour)}>{tour ? 'Pause tour' : 'Play tour'}</button>}
        </div>
        <Reveal className={`stage${tour && visible ? ' touring' : ''}`}>
          <div className="stage-list" role="group" aria-label="Choose an app" ref={list}>
            {demos.map((x, i) => (
              <button key={x.id} type="button" aria-pressed={i === sel} onClick={() => pick(i)}>
                <span>{x.title}<em>{projectOf(x.id).kicker}</em></span>
                {pings[x.id] === false && <small>offline</small>}
                {!running && i === sel && <b className="stage-time" aria-hidden="true" onAnimationEnd={() => show((sel + 1) % n)} />}
              </button>
            ))}
          </div>
          <div className="stage-win" ref={win}>
            <div className="stage-frame">
            <div className="stage-bar" aria-hidden="true"><i /><i /><i /><span>{new URL(d.href).host}</span></div>
            <div className="stage-screen" ref={screen}>
              {shots.map((i) => (
                <img key={demos[i].shot} src={demos[i].shot} srcSet={`${demos[i].shot.replace('.webp', '-720.webp')} 720w, ${demos[i].shot} 1200w${demos[i].small ? '' : `, ${demos[i].shot.replace('.webp', '-2400.webp')} 2400w`}`} sizes="(max-width:980px) 88vw, (max-width:1480px) 64vw, 960px"
                  className={i === sel ? 'now' : i === prev ? 'was' : 'next'} alt={i === sel ? `Screenshot of ${d.title}` : ''} width={1200} height={750} loading="lazy" decoding="async" />
              ))}
              {running && <>
                {!ready && <p className="stage-load" role="status">Starting {d.title}…</p>}
                <iframe key={d.id} src={d.href} title={`${d.title}, running live`} allow="camera; clipboard-write; fullscreen" className={ready ? 'ready' : ''} onLoad={() => setReady(true)} />
              </>}
            </div>
            </div>
          </div>
            <div className="stage-foot">
              <div className="stage-what">
                <span className="kick mono">{p.kicker}</span>
                <p>{p.what ?? `${p.line}.`}</p>
              </div>
              <p className="stage-try"><TryThis d={d} /></p>
              <div className="stage-go">
                {running ? <>
                  <button type="button" className="btn" onClick={stop}>Stop</button>
                  <button type="button" className="stage-link" onClick={() => void screen.current?.requestFullscreen?.()}>Full screen</button>
                </> : <>
                  {d.embed && <button type="button" className="btn primary in-page" onClick={run}>Run it here</button>}
                  <a className={`btn primary${d.embed ? ' in-tab' : ''}`} href={d.href} {...ext}>Open the app<Arrow /></a>
                  <button type="button" className="stage-link" onClick={() => jump(d.id)}>How it works</button>
                </>}
              </div>
            </div>
        </Reveal>
        </div>
      </div>
    </section>
  );
}
