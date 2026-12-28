/** The site's motif: a rounded square and nested arches. Colours are the --shape tokens in palette.css. */
function Motif({ id }: { id: string }) {
  const u = (n: string) => `url(#${id}-${n})`;
  const stops = (a: string, b: string, end = 1) => <><stop offset="0" style={{ stopColor: a }} /><stop offset="1" style={{ stopColor: b }} stopOpacity={end} /></>;
  return (
    <svg className="motif" viewBox="0 0 570 520" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-sq`} x1="0" y1="0" x2="1" y2="1">{stops('var(--shape-2)', 'var(--shape-1)', 0.15)}</linearGradient>
        <linearGradient id={`${id}-top`} x1=".1" y1="0.1" x2="1" y2="1">{stops('var(--shape-2)', 'var(--shape-1)')}</linearGradient>
        <linearGradient id={`${id}-low`} x1="0" y1="0" x2="1" y2="0">{stops('var(--shape-2)', 'var(--shape-1)', 0.1)}</linearGradient>
      </defs>
      <rect x="0" y="130" width="245" height="262" rx="26" fill={u('sq')} opacity=".7" />
      <path d="M22 392A380 380 0 0 1 245 165V392Z" fill={u('top')} />
      <path d="M0 520A380 380 0 0 1 22 392H245V520Z" fill={u('low')} />
      <path d="M190 520A190 190 0 0 1 570 520Z" style={{ fill: 'var(--deep)' }} />
      <path d="M265 520A115 115 0 0 1 495 520Z" fill={u('low')} />
    </svg>
  );
}

/** The opening scene behind the hero. See theme.css. */
export function HeroScenery() {
  return (
    <div className="scenery" aria-hidden="true">
      <Motif id="mh" />
      <i className="pill" />
    </div>
  );
}

/** The same motif closes the page. */
export function FooterScenery() {
  return <Motif id="mf" />;
}
