import { startTransition, useEffect, useState } from 'react';
import { MotionConfig, motion, useScroll, useSpring } from 'framer-motion';
import { Nav } from './components/Nav';
import { Hero } from './components/Hero';
import { Work } from './components/Work';
import { About, Contact, Experience, Interests, Skills } from './components/Sections';
import { CommandPalette } from './components/CommandPalette';
import { Manifesto, Numbers } from './components/Showcase';
import { Demos, RoleFit } from './components/Recruiter';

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
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });
  return <motion.div className="progress" style={{ scaleX }} aria-hidden="true" />;
}

/** One pointer listener drives the cursor spotlight on every card. */
function useSpotlight() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover)').matches) return;
    const SEL = '.card, .skill, .interest, .panel-win, .glance .cell, .tile';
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

export default function App() {
  const [cmdOpen, setCmdOpen] = useState(false);
  // Paint the hero first, then mount the rest in interruptible slices: a big win on phones.
  const [rest, setRest] = useState(false);
  useEffect(() => { startTransition(() => setRest(true)); }, []);
  useEffect(() => {
    if (rest && window.location.hash.length > 1) document.getElementById(decodeURIComponent(window.location.hash.slice(1)))?.scrollIntoView({ behavior: 'instant' });
  }, [rest]);
  useSpotlight();
  return (
    <MotionConfig reducedMotion="user">
      <div className="aurora" aria-hidden="true"><i /><i /><i /></div>
      <a className="skip" href="#work">Skip to work</a>
      <ScrollProgress />
      <Nav ready={rest} onSearch={() => setCmdOpen(true)} />
      <main>
        <Hero />
        {rest && <>
        <Demos />
        <RoleFit />
        <Experience />
        <Numbers />
        <Work />
        <Skills />
        <Manifesto />
        <About />
        <Interests />
        </>}
      </main>
      {rest && <Contact />}
      <CommandPalette open={cmdOpen} setOpen={setCmdOpen} />
      <Toast />
    </MotionConfig>
  );
}
