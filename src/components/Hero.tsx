import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { glance, profile } from '../data/content';
import { mailto, prefersReducedMotion, printCV, jump } from '../lib/ui';
import { HeroScenery } from './Scenery';
import { Download, GitHub, LinkedIn, Mail } from './Icons';
import { WorkGraph } from './WorkGraph';
import { AskConsole } from './AskConsole';

/** Staggered entrance (CSS, large screens only, so phones paint straight away). */
const rise = (i: number) => ({ ['--i' as string]: i });

const PHRASES = ['agents that cite their sources.', 'RAG that respects permissions.', 'evals that catch what models get wrong.', 'knowledge graphs for real factories.', 'vision models that run in your browser.'];

/** Its own component, so each change re-renders this line and not the map or the chat. */
function Rotator() {
  const [phrase, setPhrase] = useState(0);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    // one pass through the phrases, then it rests: nothing keeps moving beside the text
    let left = PHRASES.length;
    const t = setInterval(() => {
      if (document.hidden || window.scrollY >= window.innerHeight) return;
      setPhrase((p) => (p + 1) % PHRASES.length);
      if (--left === 0) clearInterval(t);
    }, 2800);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="lk-rot">
      {PHRASES.map((p, i) => (
        <span key={p} className={i === phrase ? 'on' : i === (phrase - 1 + PHRASES.length) % PHRASES.length ? 'out' : ''}>{p}</span>
      ))}
    </span>
  );
}

type Tab = 'map' | 'ask';
const TABS: { id: Tab; label: string; meta: string }[] = [
  { id: 'map', label: 'Map of my work', meta: 'drag the nodes' },
  { id: 'ask', label: 'Ask my portfolio', meta: 'runs in your browser' },
];

export function Hero() {
  const [tab, setTab] = useState<Tab>('map');
  const tabRefs = useRef<Partial<Record<Tab, HTMLButtonElement | null>>>({});
  const onTabKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const next: Tab = tab === 'map' ? 'ask' : 'map';
    setTab(next);
    tabRefs.current[next]?.focus();
  };
  // the command palette can open the Ask tab
  useEffect(() => {
    const onAsk = () => {
      setTab('ask');
      requestAnimationFrame(() => {
        const panel = document.getElementById('panel-ask');
        panel?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
        panel?.querySelector('input')?.focus({ preventScroll: true });
      });
    };
    window.addEventListener('portfolio:ask', onAsk);
    return () => window.removeEventListener('portfolio:ask', onAsk);
  }, []);
  return (
    <div className="horizon">
      <HeroScenery />
      <header className="hero" id="top">
        <div className="wrap">
          <div className="hero-copy">
            <div className="status rise" style={rise(0)}>
              <span className="av"><img src="/assets/avatar.webp" alt="" width={30} height={30} /><i aria-hidden="true" /></span>
              {profile.status}
            </div>
            <p className="kicker mono rise" style={rise(1)}>{profile.role} · {profile.city}</p>
            <h1 className="rise" style={rise(2)}>{profile.name}</h1>
            <p className="lede rise lede-static" style={rise(3)}>
              I build AI systems <em>you can check</em>: agents that cite their sources, RAG that respects permissions, and evals that catch what models get wrong.
            </p>
            <div className="lede-kinetic rise" style={rise(3)} aria-hidden="true">
              <span className="lk-lead">I build AI systems you can check:</span>
              <Rotator />
            </div>
            <p className="sub rise" style={rise(4)}>
              AI Intern at BMW Group, building knowledge graphs and LLM systems for production plants. MSc Artificial Intelligence student at THWS.
            </p>
            <p className="print-only print-contact">
              {profile.status} · {profile.email} · {profile.site} · github.com/PrahasHegde · linkedin.com/in/prahaas-baburai-hegdae-4a2464255 · Munich, Germany
            </p>
            <div className="actions rise" style={rise(5)}>
              <a className="btn primary" href={mailto}><Mail />Email me</a>
              <button className="btn" type="button" onClick={() => jump('demos')}>Try the demos</button>
              <button className="btn" type="button" onClick={printCV}><Download />Save CV</button>
              <a className="btn sq" href={profile.github} aria-label="GitHub"><GitHub /></a>
              <a className="btn sq" href={profile.linkedin} aria-label="LinkedIn"><LinkedIn /></a>
            </div>
          </div>

          <div className="panel-win rise" style={rise(3)}>
            <div className="win-bar">
              <span className="dots" aria-hidden="true"><i /><i /><i /></span>
              <div className="tabs" role="tablist" aria-label="Hero panel">
                {TABS.map((t) => (
                  <button
                    key={t.id}
                    ref={(el) => { tabRefs.current[t.id] = el; }}
                    id={`tab-${t.id}`}
                    role="tab"
                    type="button"
                    aria-selected={tab === t.id}
                    aria-controls={`panel-${t.id}`}
                    tabIndex={tab === t.id ? 0 : -1}
                    onClick={() => setTab(t.id)}
                    onKeyDown={onTabKey}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <span className="mono win-meta">{TABS.find((t) => t.id === tab)!.meta}</span>
            </div>
            {/* both panels stay mounted, so switching tabs keeps the conversation */}
            <div className="win-body" role="tabpanel" id="panel-map" aria-labelledby="tab-map" hidden={tab !== 'map'}><WorkGraph /></div>
            <div className="win-body" role="tabpanel" id="panel-ask" aria-labelledby="tab-ask" hidden={tab !== 'ask'}><AskConsole /></div>
          </div>
        </div>
      </header>

      <div className="glance" aria-label="At a glance">
        <div className="wrap">
          {glance.map((g) => (
            <div className="cell" key={g.k}>
              <div className="k mono">{g.k}</div>
              <div className="v">{g.v}<small>{g.s}</small></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
