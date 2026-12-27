import type { ReactNode } from 'react';
import { about, cv, experience, profile, skills } from '../data/content';

const plain = (url: string) => url.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '');

function Block({ title, className, children }: { title: string; className?: string; children: ReactNode }) {
  return <section className={className}><h2>{title}</h2>{children}</section>;
}

/** Title and date on one line, with the organisation below. */
function Entry({ title, when, sub, children }: { title: ReactNode; when: string; sub?: ReactNode; children?: ReactNode }) {
  return (
    <div className="cv-entry">
      <div className="cv-row"><h3>{title}</h3><span className="cv-when">{when}</span></div>
      {sub && <p className="cv-sub">{sub}</p>}
      {children}
    </div>
  );
}

const Points = ({ items }: { items: string[] }) => <ul>{items.map((x) => <li key={x}>{x}</li>)}</ul>;

/** The two-page CV. Only visible in print; `npm run cv` saves it as the PDF that "Save CV" downloads. */
export function Cv() {
  return (
    <article className="cv">
      <header>
        <h1>{profile.name}</h1>
        <p className="cv-role">{cv.headline}</p>
        <p className="cv-contact">
          <span>Munich, Germany</span>
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <a href={`https://${profile.site}`}>{profile.site}</a>
          <a href={profile.github}>{plain(profile.github)}</a>
          <a href={profile.linkedin}>LinkedIn</a>
        </p>
      </header>

      <Block title="Profile"><p>{cv.profile}</p></Block>

      <Block title="Experience">
        {experience.map((r) => (
          <Entry key={r.id} title={r.title} when={r.when} sub={<><b>{r.org}</b>, {r.place}</>}><Points items={r.points} /></Entry>
        ))}
      </Block>

      <Block title="Education">
        {about.education.map((e) => <Entry key={e.degree} title={e.degree} when={e.year} sub={e.school} />)}
      </Block>

      <Block title="Skills">
        <dl>
          {skills.map((s) => <div key={s.title}><dt>{s.title}</dt><dd>{s.items.join(' · ')}</dd></div>)}
          <div><dt>Languages</dt><dd>{about.languages.map((l) => `${l.name} (${l.level})`).join(' · ')}</dd></div>
        </dl>
      </Block>

      <Block title="Selected projects" className="cv-page">
        {cv.projects.map((p) => (
          <Entry key={p.title} title={p.title} when={p.when} sub={p.what}>
            <Points items={p.points} />
            <p className="cv-meta">{p.tech}{p.link && <> <a href={p.link}>{plain(p.link)}</a></>}</p>
          </Entry>
        ))}
        <p className="cv-end">More projects and live demos: <a href={`https://${profile.site}`}>{profile.site}</a></p>
      </Block>
    </article>
  );
}
