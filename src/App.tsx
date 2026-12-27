import { startTransition, useCallback, useEffect, useRef, useState } from 'react';
import { useOnScroll } from './lib/motion';
import { Nav } from './components/Nav';
import { Hero } from './components/Hero';
import { Work } from './components/Work';
import { About, Contact, Experience, Interests, Skills } from './components/Sections';
import { CommandPalette } from './components/CommandPalette';
import { Manifesto } from './components/Showcase';
import { Stage } from './components/Stage';
import { Numbers } from './components/Numbers';
import { Cv } from './components/Cv';
import { RoleFit } from './components/Recruiter';

function Toast() {
  const [msg, setMsg] = useState('');
  const [show, setShow] = useState(false);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const on = (e: Event) => {
      setMsg((e as CustomEvent<string>).detail);
      setShow(true);
      clearTimeout(t);
      t = setTimeout(() => setShow(false), 2000);
    };
    window.addEventListener('portfolio:toast', on);
    return () => window.removeEventListener('portfolio:toast', on);
  }, []);
  return <div className={`toast${show ? ' show' : ''}`} role="status" aria-live="polite">{msg}</div>;
}

function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);
  useOnScroll(useCallback(() => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (ref.current) ref.current.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
  }, []));
  return <div ref={ref} className="progress" aria-hidden="true" />;
}

/** One pointer listener drives the cursor spotlight on every card. */
function useSpotlight() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover)').matches) return;
    const SEL = '.card, .skill, .interest, .panel-win, .glance .cell';
    const on = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.(SEL) as HTMLElement | null;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    };
    document.addEventListener('pointermove', on, { passive: true });
    return () => document.removeEventListener('pointermove', on);
  }, []);
}

/** Section links scroll without adding #section to the URL, so the browser never remembers (and reopens) a mid-page address. */
function useSectionLinks() {
  useEffect(() => {
    const on = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      const href = (e.target as Element | null)?.closest?.('a[href^="#"]')?.getAttribute('href');
      const el = href && document.getElementById(href.slice(1));
      if (!el) return;
      e.preventDefault();
      el.scrollIntoView();
      // Move keyboard focus along with the scroll, as a native anchor would.
      el.tabIndex = -1;
      el.style.outline = 'none';
      el.focus({ preventScroll: true });
    };
    document.addEventListener('click', on);
    return () => document.removeEventListener('click', on);
  }, []);
}

export default function App() {
  const [cmdOpen, setCmdOpen] = useState(false);
  // Paint the hero first, then mount the rest in interruptible slices: a big win on phones.
  const [rest, setRest] = useState(false);
  useEffect(() => { startTransition(() => setRest(true)); }, []);
  useSectionLinks();
  useSpotlight();
  return (
    <>
      <a className="skip" href="#work">Skip to work</a>
      <ScrollProgress />
      <Nav ready={rest} onSearch={() => setCmdOpen(true)} />
      <main>
        <Hero />
        {rest && <>
        <Stage />
        <Experience />
        <Work />
        <RoleFit />
        <Numbers />
        <Skills />
        <Manifesto />
        <About />
        <Interests />
        </>}
      </main>
      {rest && <Contact />}
      <CommandPalette open={cmdOpen} setOpen={setCmdOpen} />
      <Toast />
      {rest && <Cv />}
    </>
  );
}
