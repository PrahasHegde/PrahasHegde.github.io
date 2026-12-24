import type { ReactNode } from 'react';
import { Reveal } from './Reveal';

export function SectionHead({ n, kicker, title, print, children }: { n: string; kicker: string; title: string; /** Plain heading for the PDF CV; defaults to the kicker. */ print?: string; children?: ReactNode }) {
  return (
    <Reveal className="sec-head">
      <div>
        <span className="mono"><span className="slash">//</span> {n} · {kicker}</span>
        <h2><span className="no-print">{title}</span><span className="print-only">{print ?? kicker}</span></h2>
      </div>
      {children && <p>{children}</p>}
    </Reveal>
  );
}
