import { useEffect, useState } from 'react';
import { profile } from '../data/content';
import { toggleTheme } from '../lib/ui';
import { Moon, Search, Sun } from './Icons';

const sections = [
  { id: 'demos', label: 'Demos' },
  { id: 'experience', label: 'Experience' },
  { id: 'work', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'about', label: 'About' },
];

export function Nav({ onSearch, ready }: { onSearch: () => void; ready: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('');
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false);
    const onDown = (e: PointerEvent) => !(e.target as Element).closest('.nav') && setMenu(false);
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onDown); };
  }, [menu]);
  const isMac = /Mac|iPhone|iPad/.test(navigator.userAgent);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
      if (window.scrollY < window.innerHeight * 0.4) setActive(''); // back in the hero, no section is current
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    [...sections.map((s) => s.id), 'interests'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => {
      window.removeEventListener('scroll', onScroll);
      io.disconnect();
    };
  }, [ready]); // sections mount just after the hero

  return (
    <nav className={`nav${scrolled ? ' scrolled' : ''}`} aria-label="Main">
      <div className="wrap">
        <a className="brand" href="#top">
          <b>{profile.name}</b>
          <span className="mono">/ {profile.role}</span>
        </a>
        <ul id="nav-links" className={menu ? 'open' : ''} onClick={() => setMenu(false)}>
          {sections.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} aria-current={active === s.id ? 'true' : undefined} className={active === s.id || (s.id === 'about' && active === 'interests') ? 'active' : ''}>
                {s.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="nav-tools">
          <button className="icon-btn search-btn" type="button" onClick={onSearch}>
            <Search />
            <span className="lbl">Search</span>
            <kbd aria-hidden="true">{isMac ? '⌘K' : 'Ctrl K'}</kbd>
          </button>
          <button className="icon-btn theme-btn" type="button" aria-label="Switch light or dark theme" onClick={toggleTheme}>
            <Sun className="sun" />
            <Moon className="moon" />
          </button>
          <a className="hire" href="#contact">Hire me</a>
          <button className="icon-btn menu-btn" type="button" aria-label="Menu" aria-expanded={menu} aria-controls="nav-links" onClick={() => setMenu(!menu)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true"><path d={menu ? 'M6 6l12 12M18 6 6 18' : 'M4 7h16M4 12h16M4 17h16'} /></svg>
          </button>
        </div>
      </div>
    </nav>
  );
}
