import type { ReactNode } from 'react';
import { Reveal } from './Reveal';

export function SectionHead({ kicker, title, print, children }: { kicker: string; title: string; /** Plain heading for the PDF CV; defaults to the kicker. */ print?: string; children?: ReactNode }) {
  return (
    <Reveal className="sec-head">
      <div>
        <span className="kick-label">{kicker}</span>
        <h2><span className="no-print">{title}</span><span className="print-only">{print ?? kicker}</span></h2>
      </div>
      {children && <p>{children}</p>}
    </Reveal>
  );
}
