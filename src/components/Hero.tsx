import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { motion } from 'framer-motion';
import { glance, profile } from '../data/content';
import { mailto, prefersReducedMotion, printCV } from '../lib/ui';
import { EmbeddingField } from './EmbeddingField';
import { Download, GitHub, LinkedIn, Mail } from './Icons';
import { WorkGraph } from './WorkGraph';
import { AskConsole } from './AskConsole';

const rise = (i: number) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, ease: [0.2, 0.8, 0.2, 1], delay: 0.06 * i },
});

const STACK = ['PyTorch', 'Hugging Face', 'LoRA', 'GRPO', 'RAG', 'Qdrant', 'FAISS', 'LangChain', 'Claude', 'Gemini', 'Qwen', 'Llama', 'Nemotron', 'Ollama', 'FastAPI', 'React', 'TypeScript', 'Docker', 'AWS', 'Palantir Foundry', 'OpenCV', 'Knowledge graphs'];

const PHRASES = ['agents that cite their sources.', 'RAG that respects permissions.', 'evals that catch what models get wrong.', 'knowledge graphs for real factories.'];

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
  const [phrase, setPhrase] = useState(0);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const t = setInterval(() => setPhrase((p) => (p + 1) % PHRASES.length), 2800);
    return () => clearInterval(t);
  }, []);
  return (
    <>
      <header className="hero" id="top">
        <EmbeddingField />
        <div className="wrap">
          <div className="hero-copy">
            <motion.div className="status reveal" {...rise(0)}>
              <span className="av"><img src="/assets/prahas.jpg" alt="" width={30} height={30} /><i aria-hidden="true" /></span>
              {profile.status}
            </motion.div>
            <motion.p className="kicker mono reveal" {...rise(1)}>{profile.role} · {profile.city}</motion.p>
            <motion.h1 className="reveal" {...rise(2)}>{profile.name}</motion.h1>
            <motion.p className="lede reveal lede-static" {...rise(3)}>
              I build AI systems <em>you can check</em>: agents that cite their sources, RAG that respects permissions, and evals that catch what models get wrong.
            </motion.p>
            <motion.div className="lede-kinetic reveal" {...rise(3)} aria-hidden="true">
              <span className="lk-lead">I build AI systems you can check:</span>
              <span className="lk-rot">
                {PHRASES.map((p, i) => (
                  <span key={p} className={i === phrase ? 'on' : i === (phrase - 1 + PHRASES.length) % PHRASES.length ? 'out' : ''}>{p}</span>
                ))}
              </span>
            </motion.div>
            <motion.p className="sub reveal" {...rise(4)}>
              AI Intern at BMW Group, building knowledge graphs and LLM systems for production plants. MSc Artificial Intelligence student at THWS.
            </motion.p>
            <p className="print-only print-contact">
              {profile.status} · {profile.email} · {profile.site} · github.com/PrahasHegde · linkedin.com/in/prahaas-baburai-hegdae-4a2464255 · Munich, Germany
            </p>
            <motion.div className="actions reveal" {...rise(5)}>
              <a className="btn primary" href={mailto}><Mail />Email me</a>
              <button className="btn" type="button" onClick={printCV}><Download />Save CV as PDF</button>
              <a className="btn sq" href={profile.github} aria-label="GitHub"><GitHub /></a>
              <a className="btn sq" href={profile.linkedin} aria-label="LinkedIn"><LinkedIn /></a>
            </motion.div>
          </div>

          <motion.div
            className="panel-win"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1], delay: 0.25 }}
          >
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
          </motion.div>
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

      <div className="marquee" aria-hidden="true">
        <div className="track">
          {[...STACK, ...STACK].map((s, i) => <span key={i}>{s}</span>)}
        </div>
      </div>
    </>
  );
}
