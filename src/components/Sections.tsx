import { about, demos, educationText, experience, glance, interests, languagesText, profile, skills } from '../data/content';
import { copyEmail, copySummary, mailto, printCV, showWork } from '../lib/ui';
import { Arrow, GitHub, interestIcon, LinkedIn } from './Icons';
import { Reveal } from './Reveal';
import { SectionHead } from './SectionHead';
import { Contours } from './Contours';
import { Landscape } from './Landscape';
import { useState } from 'react';

const dot = (hue: string) => ({ ['--dot' as string]: `var(--c-${hue})` });

export function Experience() {
  return (
    <section id="experience">
      <div className="wrap">
        <SectionHead kicker="Experience" title="Where I’ve worked">
          Hands-on in industry since 2023: LLM systems in BMW plants, real-time ML pipelines, lane detection and customer-support AI.
        </SectionHead>
        <ol className="timeline">
          {experience.map((r) => (
            <Reveal as="li" key={r.id} id={r.id} className={r.current ? 'current' : ''}>
              {r.current && <Contours />}
              <div className="when"><span className="mono">{r.when}</span><span className="place">{r.place}</span></div>
              <div className="body">
                <h3>{r.title}</h3>
                <div className="org">{r.org}</div>
                <ul>{r.points.map((pt) => <li key={pt}>{pt}</li>)}</ul>
                {r.stack && <ul className="stack">{r.stack.map((s) => <li key={s}>{s}</li>)}</ul>}
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Skills() {
  return (
    <section id="skills">
      <div className="wrap">
        <SectionHead kicker="Skills" title="What I work with">
          The tools I work with, grouped by what they’re for.
        </SectionHead>
        <div className="skills">
          {skills.map((s, i) => (
            <Reveal key={s.title} className="skill" style={dot(s.hue)} delay={i * 0.06}>
              <h3>{s.title}</h3>
              <ul>{s.items.map((it) => <li key={it}>{it}</li>)}</ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Small illustrations for the three focus cards: a graph, a claim being checked, a detection box. */
function FocusArt({ tag }: { tag: 'data' | 'agents' | 'cv' }) {
  return (
    <svg className="focus-art" viewBox="0 0 320 120" aria-hidden="true">
      {tag === 'data' && (
        <>
          <path className="ln" d="M60 78 122 36 188 70 258 34M122 36l20 58 46-24 62 26M60 78l82 16" />
          <path className="ln loose" d="M258 34l-8 62" />
          {[[60, 78], [122, 36], [142, 94], [258, 34], [250, 96]].map(([x, y]) => <circle key={x} className="nd" cx={x} cy={y} r={7} />)}
          <circle className="fill" cx={188} cy={70} r={11} />
        </>
      )}
      {tag === 'agents' && (
        <>
          <rect className="bx" x={32} y={18} width={186} height={38} rx={12} />
          <text x={48} y={42}>“Trust me, it’s true.”</text>
          <rect className="fill" x={178} y={66} width={110} height={38} rx={12} />
          <text className="inv" x={233} y={90} textAnchor="middle">Says who?</text>
        </>
      )}
      {tag === 'cv' && (
        <>
          {[{ x: 62, l: 'photo', ok: false }, { x: 188, l: 'person', ok: true }].map(({ x, l, ok }) => (
            <g key={l} className={ok ? 'ok' : 'no'}>
              <path className="cr" d={`M${x} 26v-12h12M${x + 58} 14h12v12M${x + 70} 70v12h-12M${x + 12} 82h-12v-12`} />
              <circle className="nd" cx={x + 35} cy={38} r={11} />
              <path className="nd" d={`M${x + 15} 73c2-14 10-19 20-19s18 5 20 19`} />
              <text x={x + 35} y={104} textAnchor="middle">{l} {ok ? '✓' : '✗'}</text>
            </g>
          ))}
        </>
      )}
    </svg>
  );
}

export function About() {
  return (
    <section id="about">
      <div className="wrap">
        <SectionHead kicker="About" print="Education and languages" title="Human, in the loop" />
        <div className="about">
          <Reveal as="figure" className="portrait">
            <div className="shot">
              <img src="/assets/prahas.webp" alt="Portrait of Prahas Hegde in front of the BMW headquarters in Munich" width={800} height={800} loading="lazy" />
              <span className="detect mono" aria-hidden="true"><b>human 0.99</b></span>
            </div>
            <figcaption>Outside BMW headquarters, Munich. Detection verified manually.</figcaption>
          </Reveal>
          <Reveal className="text">
            <p className="big no-print">{about.lead}</p>
            {about.paragraphs.map((p) => <p key={p} className="no-print">{p}</p>)}
            <p className="print-only">
              <b>Education:</b> {educationText}.{' '}
              <b>Languages:</b> {languagesText}. <b>Interests:</b> {interests.map((i) => i.title.toLowerCase()).join(', ')}.
            </p>
          </Reveal>
        </div>
        <dl className="facts">
          <div>
            <dt className="mono">Education</dt>
            <dd>
              {about.education.map((e) => (
                <div className="edu" key={e.degree}>
                  <b>{e.degree}</b><span className="year">{e.year}</span><span>{e.school}</span>
                </div>
              ))}
            </dd>
          </div>
          <div>
            <dt className="mono">Languages</dt>
            <dd className="langs">
              {about.languages.map((l) => <span key={l.name}><b>{l.name}</b>{l.level && ` ${l.level}`}</span>)}
            </dd>
          </div>
          <div>
            <dt className="mono">Elsewhere</dt>
            <dd className="elsewhere">
              <a href={profile.github}><GitHub />GitHub</a>
              <a href={profile.linkedin}><LinkedIn />LinkedIn</a>
              <a href={profile.kaggle}>Kaggle<Arrow /></a>
            </dd>
          </div>
        </dl>
        <Reveal className="about-stats">
          {about.stats.map((x) => (
            <div key={x.l}><b>{x.v}</b><span>{x.l}</span><small>{x.s}</small></div>
          ))}
        </Reveal>
        <div className="focus">
          <h3>{about.focusTitle}</h3>
          <div className="focus-grid">
            {about.focus.map((f, i) => (
              <Reveal key={f.tag} className="focus-card" style={dot(f.tag)} delay={i * 0.07}>
                <FocusArt tag={f.tag} />
                <h4>{f.title}</h4>
                <p>{f.text}</p>
                <button type="button" onClick={() => showWork(f.tag)}>{f.link}<Arrow /></button>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Interests() {
  return (
    <section id="interests">
      <div className="wrap">
        <SectionHead kicker="Beyond work" title="Off the clock">
          The things that keep me curious, patient and moving, on and off the trail.
        </SectionHead>
        <div className="interests">
          {interests.map((it, i) => {
            const Icon = interestIcon[it.icon];
            return (
              <Reveal key={it.id} className={`interest${it.photo ? ' has-photo' : ''}`} style={{ ...dot(it.hue), gridArea: it.id }} delay={i * 0.07}>
                {it.photo && <img src={it.photo} alt={it.alt ?? ''} loading="lazy" decoding="async" style={{ objectPosition: it.pos }} />}
                {it.credit && <a className="credit" href={it.credit.href}>{it.credit.text}</a>}
                <div className="art" aria-hidden="true"><Icon /></div>
                <div className="body">
                  <span className="chip-ic"><Icon /></span>
                  <h3>{it.title}</h3>
                  <p>{it.line}</p>
                  {it.link && <div className="links"><a href={it.link.href}>{it.link.label}</a></div>}
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function Contact() {
  const [copied, setCopied] = useState(false);
  return (
    <footer className="contact" id="contact">
      <Landscape />
      <div className="wrap">
        <div className="contact-grid">
        <div>
        <span className="kick-label">Contact</span>
        <Reveal>
          <h2>Let’s build something you can trust.</h2>
        </Reveal>
        <p>I'm looking for a full-time role in AI and ML, especially LLM systems, agents, evals and knowledge graphs. Email is the fastest way to reach me.</p>
        <div className="row">
          <a className="email" href={mailto}>{profile.email}</a>
          <button className="copy" type="button" onClick={async () => { if (await copyEmail()) { setCopied(true); setTimeout(() => setCopied(false), 2000); } }}>
            {copied ? 'Copied' : 'Copy email'}
          </button>
        </div>
        <div className="cta-row">
          <a className="btn primary" href={profile.linkedin}>Connect on LinkedIn</a>
          <button className="btn" type="button" onClick={printCV}>Save CV as PDF</button>
          <button className="btn" type="button" onClick={() => void copySummary()}>Copy summary for a colleague</button>
        </div>
        </div>
        <dl className="brief">
          {glance.map((g) => <div key={g.k}><dt>{g.k}</dt><dd>{g.v}</dd></div>)}
          <div><dt>Languages</dt><dd>{languagesText}</dd></div>
          <div><dt>See it working</dt><dd><a href="#demos">{demos.length} live demos</a></dd></div>
        </dl>
        </div>
        <div className="foot">
          <div style={{ display: 'flex', gap: 22, flexWrap: 'wrap' }}>
            <a href={profile.github}>GitHub</a>
            <a href={profile.linkedin}>LinkedIn</a>
            <a href={profile.kaggle}>Kaggle</a>
          </div>
          <div>© {new Date().getFullYear()} Prahas Hegde · Built with React, TypeScript, Framer Motion and D3</div>
        </div>
      </div>
    </footer>
  );
}
