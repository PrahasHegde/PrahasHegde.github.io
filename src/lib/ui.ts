import { educationText, glance, languagesText, profile, type Filter, type Hue } from '../data/content';

/** For links that open in a new tab. */
export const ext = { target: '_blank', rel: 'noopener' } as const;

/** Sets the colour an element picks up from its focus area. */
export const dot = (hue: Hue) => ({ ['--dot' as string]: `var(--c-${hue})` });

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const mailtoAbout = (subject: string) => `mailto:${profile.email}?subject=${encodeURIComponent(subject)}`;
export const mailto = mailtoAbout('Hi Prahas');

/** Scroll to an element by id. Lets the project grid clear its filter first if the target is hidden. */
export function jump(id: string) {
  window.dispatchEvent(new CustomEvent('portfolio:reveal', { detail: id }));
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const el = document.getElementById(id);
      if (!el) return;
      const reduce = prefersReducedMotion();
      el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      if (!reduce && id.startsWith('p-') && el.animate) {
        el.animate(
          [
            { outline: '2px solid var(--accent)', outlineOffset: '6px' },
            { outline: '2px solid transparent', outlineOffset: '6px' },
          ],
          { duration: 1600, easing: 'ease-out' },
        );
      }
    }),
  );
}

/** Scroll to the project list, filtered to one focus area. */
export function showWork(tag: Filter) {
  window.dispatchEvent(new CustomEvent('portfolio:filter', { detail: tag }));
  jump('work');
}

/** Open the pop-up with every project of one focus card. */
export const showArea = (tag: Hue) => window.dispatchEvent(new CustomEvent('portfolio:area', { detail: tag }));

export function toast(message: string) {
  window.dispatchEvent(new CustomEvent('portfolio:toast', { detail: message }));
}

export async function copyEmail(): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(profile.email);
    toast('Email copied');
    return true;
  } catch {
    toast(profile.email);
    return false;
  }
}

/** A plain-text candidate summary to paste into an ATS, an email or a chat with the hiring manager. */
export async function copySummary() {
  const text = [
    `${profile.name}, ${profile.role} (${profile.city})`,
    profile.status,
    '',
    ...glance.map((g) => `${g.k}: ${g.v} (${g.s})`),
    `Education: ${educationText}`,
    `Languages: ${languagesText}`,
    '',
    `Portfolio and live demos: https://${profile.site}`,
    `GitHub: ${profile.github}`,
    `LinkedIn: ${profile.linkedin}`,
    `Email: ${profile.email}`,
  ].join('\n');
  try {
    await navigator.clipboard.writeText(text);
    toast('Candidate summary copied');
  } catch {
    toast('Your browser blocked copying');
  }
}

/** Every project has its own address, ?project=garmi, which opens its pop-up. */
export const projectUrl = (id: string) => `https://${profile.site}/?project=${id.replace(/^p-/, '')}`;

export async function copyProjectLink(id: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(projectUrl(id));
    return true;
  } catch {
    return false;
  }
}

/** Made by `npm run cv` from the print layout in Cv.tsx. */
export const CV_FILE = '/Prahas-Hegde-CV.pdf';

export function downloadCV() {
  const a = document.createElement('a');
  a.href = CV_FILE;
  a.download = '';
  a.click();
}

export function currentTheme(): 'light' | 'dark' {
  const t = document.documentElement.getAttribute('data-theme');
  if (t === 'light' || t === 'dark') return t;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** Animates a visual change where the browser can, and just makes it where it can't or motion is reduced. `kind` picks the CSS. */
export function withTransition(change: () => void, kind = 'filter') {
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };
  if (!doc.startViewTransition || prefersReducedMotion()) { change(); return; }
  const root = document.documentElement;
  root.dataset.vt = kind;
  const clear = () => { if (root.dataset.vt === kind) delete root.dataset.vt; };
  doc.startViewTransition(change).finished.then(clear, clear);
}

/** The new theme spreads out from the button in the top right corner. */
export function toggleTheme() {
  const from = document.querySelector('.theme-btn')?.getBoundingClientRect();
  if (from) {
    document.documentElement.style.setProperty('--fx', `${from.left + from.width / 2}px`);
    document.documentElement.style.setProperty('--fy', `${from.top + from.height / 2}px`);
  }
  const next = currentTheme() === 'dark' ? 'light' : 'dark';
  withTransition(() => document.documentElement.setAttribute('data-theme', next), 'theme');
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', next === 'dark' ? '#35091A' : '#6A162D'));
  try {
    localStorage.setItem('theme', next);
  } catch {
    /* storage unavailable: theme still applies for this visit */
  }
}
