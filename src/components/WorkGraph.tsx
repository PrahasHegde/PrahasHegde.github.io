import { useEffect, useMemo, useRef, useState } from 'react';
import { forceCollide, forceSimulation, forceX, forceY, type Simulation, type SimulationNodeDatum } from 'd3-force';
import { jump, prefersReducedMotion, showWork } from '../lib/ui';
import type { Hue, Tag } from '../data/content';

type Kind = 'me' | 'hub' | 'leaf';
type GNode = SimulationNodeDatum & {
  id: string; label: string; lines?: string[]; kind: Kind; g?: Hue; g2?: Hue; target?: string; desc?: string;
  ang: number; tx: number; ty: number;
};

const W = 760, H = 640, CX = W / 2, CY = H / 2;
// Two orbits: focus areas on the inner one, projects evenly spaced on the outer one. Phones get bigger spheres.
const orbits = (narrow: boolean) => (narrow
  ? { hub: [150, 148], leaf: [254, 244], rHub: 55, rMe: 46 }
  : { hub: [152, 136], leaf: [246, 224], rHub: 47, rMe: 45 }) as { hub: [number, number]; leaf: [number, number]; rHub: number; rMe: number };

// Focus areas in the order they sit around the circle. The name is set in one to three lines inside the sphere.
const HUBS: { id: Hue; lines: string[] }[] = [
  { id: 'data', lines: ['Graphs', '& data'] },
  { id: 'rag', lines: ['RAG &', 'retrieval'] },
  { id: 'agents', lines: ['Agents &', 'tool use'] },
  { id: 'eval', lines: ['Evals &', 'post-', 'training'] },
  { id: 'robotics', lines: ['Robotics'] },
  { id: 'cv', lines: ['Computer', 'vision'] },
];

// The main projects and roles (not all of them): which focus areas they connect to, main one first. Listed in the order they sit around the circle.
const LEAVES: { id: string; label: string; hubs: Hue[]; target: string; desc: string }[] = [
  { id: 'footballkg', label: 'Football graph', hubs: ['data', 'agents'], target: 'p-footballkg', desc: 'Live: 120,496 nodes of football history, with an AI agent' },
  { id: 'bmw', label: 'BMW Group', hubs: ['data', 'rag'], target: 'x-bmw', desc: 'AI Intern: knowledge graphs, LLM and RAG for plants' },
  { id: 'wiki', label: 'WikiPilot', hubs: ['rag', 'data'], target: 'p-wikipilot', desc: 'Time-travel RAG over 862,076 Wikipedia versions' },
  { id: 'prag', label: 'Permission RAG', hubs: ['rag'], target: 'p-permrag', desc: 'Live: retrieval filtered by identity, with a tamper-evident audit log' },
  { id: 'router', label: 'Cost Router', hubs: ['rag'], target: 'p-costrouter', desc: 'Half the cost of the large model, with the trade-off measured' },
  { id: 'push', label: 'Pushback', hubs: ['agents', 'rag'], target: 'p-pushback', desc: 'Checks unfair letters claim by claim against current law' },
  { id: 'money', label: 'MoneyWise', hubs: ['agents'], target: 'p-moneywise', desc: 'Tool-calling agent over your own transactions' },
  { id: 'patch', label: 'PatchPilot', hubs: ['agents', 'eval'], target: 'p-patchpilot', desc: 'Planner + coder agents, verified by independent pytest runs' },
  { id: 'grpo', label: 'Gemma GRPO', hubs: ['eval'], target: 'p-grpo', desc: 'Post-training a 2B model to reason: 55% vs 25% baseline' },
  { id: 'tiebreak', label: 'Tiebreak eval', hubs: ['eval'], target: 'p-tiebreak', desc: '8 models, 684 graded answers: 43% from memory, 91% with the rules' },
  { id: 'pulse', label: 'Social Pulse', hubs: ['eval'], target: 'p-pulse', desc: 'Transformer ensemble, benchmarked on 12,284 tweets' },
  { id: 'garmi', label: 'GARMI robot', hubs: ['robotics', 'cv'], target: 'p-garmi', desc: 'Vision for a care robot: recognises people, follows them and acts on hand signs' },
  { id: 'hexapod', label: 'Hexapod', hubs: ['robotics', 'cv'], target: 'p-hexapod', desc: 'Six-legged rescue robot: object detection, plus movement with ROS' },
  { id: 'air', label: 'AirTouchpad', hubs: ['cv'], target: 'p-airtouchpad', desc: 'Live: handwriting in the air, read by CNNs in your browser' },
  { id: 'secure', label: 'Secure AI lock', hubs: ['cv'], target: 'p-secure', desc: 'Stereo-vision anti-spoofing smart lock' },
  { id: 'drowsy', label: 'DrowsyGuard', hubs: ['cv'], target: 'p-drowsy', desc: 'Live: driver fatigue detection in the browser' },
  { id: 'football', label: 'Football vision', hubs: ['cv'], target: 'p-football', desc: 'Player tracking and tactical analysis from match video' },
];

const STEP = 360 / LEAVES.length;
const leafAngle = (i: number) => 270 + (i - LEAVES.findIndex((l) => l.id === 'prag')) * STEP; // Permission RAG at the top
/** A focus area sits in the middle of its own projects, so its links open like a fan. */
const hubAngle = (h: Hue) => {
  const own = LEAVES.flatMap((l, i) => (l.hubs[0] === h ? [leafAngle(i)] : []));
  return own.reduce((x, y) => x + y, 0) / own.length;
};

// Links that would run into a sphere bend around it (control points as a share of the hub orbit, from the centre).
const BENDS: Record<string, [number, number][]> = {
  'agents-footballkg': [[-0.26, -0.62], [-1.15, 0.33]],
  'cv-garmi': [[-0.4, 1.54]],
};

const rad = (a: number) => (a * Math.PI) / 180;
const at = (a: number, r: [number, number]) => [CX + Math.cos(rad(a)) * r[0], CY + Math.sin(rad(a)) * r[1]] as const;

function build(narrow: boolean) {
  const still = prefersReducedMotion() || window.innerWidth < 760;
  const o = orbits(narrow);
  const nodes: GNode[] = [{ id: 'me', label: 'Prahas', kind: 'me', ang: 0, tx: CX, ty: CY, x: CX, y: CY, fx: CX, fy: CY }];
  HUBS.forEach((h) => {
    const ang = hubAngle(h.id), [x, y] = at(ang, o.hub);
    nodes.push({ id: h.id, label: h.lines.join(' ').replace('- ', '-'), lines: h.lines, kind: 'hub', g: h.id, ang, tx: x, ty: y, x, y, fx: x, fy: y });
  });
  LEAVES.forEach((l, i) => {
    const ang = leafAngle(i), [tx, ty] = at(ang, o.leaf);
    const from = still ? 1 : 0.8; // drift outward onto the orbit
    nodes.push({ id: l.id, label: l.label, kind: 'leaf', g: l.hubs[0], g2: l.hubs[1], ang, tx, ty, x: CX + (tx - CX) * from, y: CY + (ty - CY) * from, target: l.target, desc: l.desc });
  });
  const links: [string, string][] = [
    ...HUBS.map((h) => ['me', h.id] as [string, string]),
    ...LEAVES.flatMap((l) => l.hubs.map((h) => [h, l.id] as [string, string])),
  ];
  const nb: Record<string, Set<string>> = {};
  nodes.forEach((n) => (nb[n.id] = new Set([n.id])));
  links.forEach(([a, b]) => { nb[a].add(b); nb[b].add(a); });
  return { nodes, links, nb, o };
}

/** Project names point away from the circle. */
function labelProps(n: GNode) {
  const c = Math.cos(rad(n.ang)), s = Math.sin(rad(n.ang));
  if (Math.abs(c) < 0.1) return { dy: s > 0 ? 29 : -18, textAnchor: 'middle' as const };
  return { dx: c > 0 ? 17 : -17, dy: 5.5, textAnchor: c > 0 ? 'start' as const : 'end' as const };
}

const DEFAULT_NOTE = 'A live map of my work. Hover a dot to see how it connects, click to open it.';
const TOUCH_NOTE = 'A live map of my work. Tap a dot to see how it connects, tap again to open it.';

const hue = (id: Hue) => ({ ['--hue' as string]: `var(--c-${id})` });

/** Projects and roles open their entry; focus areas open the project list filtered to that area. */
const activate = (n: GNode) => {
  if (n.target) jump(n.target);
  else if (n.kind === 'hub') showWork(n.id as Tag);
};

export function WorkGraph() {
  const [narrow, setNarrow] = useState(() => window.innerWidth < 560);
  const { nodes, links, nb, o } = useMemo(() => build(narrow), [narrow]);
  const byId = useMemo(() => Object.fromEntries(nodes.map((n) => [n.id, n])), [nodes]);
  const [, setFrame] = useState(0);
  const [focus, setFocus] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const simRef = useRef<Simulation<GNode, undefined>>();
  const drag = useRef<{ id: string; moved: boolean; sx: number; sy: number } | null>(null);
  const lastTap = useRef<string | null>(null);
  const touch = useMemo(() => window.matchMedia('(hover: none)').matches, []);

  useEffect(() => {
    const sim = forceSimulation<GNode>(nodes)
      .force('x', forceX<GNode>((d) => d.tx).strength(0.5))
      .force('y', forceY<GNode>((d) => d.ty).strength(0.5))
      .force('collide', forceCollide<GNode>((d) => (d.kind === 'me' ? o.rMe + 8 : d.kind === 'hub' ? o.rHub + 4 : 15)))
      .alpha(0.6);
    simRef.current = sim;
    sim.on('tick', () => setFrame((f) => f + 1));
    if (prefersReducedMotion() || window.innerWidth < 760) {
      sim.stop();
      sim.tick(120);
      setFrame((f) => f + 1);
    }
    const onResize = () => setNarrow(window.innerWidth < 560);
    window.addEventListener('resize', onResize);
    return () => { sim.stop(); window.removeEventListener('resize', onResize); };
  }, [nodes, o]);

  const toSvg = (e: React.PointerEvent) => {
    const svg = svgRef.current!;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    return pt.matrixTransform(svg.getScreenCTM()!.inverse());
  };

  const onDown = (e: React.PointerEvent, n: GNode) => {
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    drag.current = { id: n.id, moved: false, sx: e.clientX, sy: e.clientY };
  };
  const onMove = (e: React.PointerEvent, n: GNode) => {
    const d = drag.current;
    if (!d || d.id !== n.id) return;
    if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 5) return;
    d.moved = true;
    const p = toSvg(e);
    n.fx = p.x; n.fy = p.y;
    const sim = simRef.current!;
    if (prefersReducedMotion()) { n.x = p.x; n.y = p.y; setFrame((f) => f + 1); }
    else sim.alphaTarget(0.25).restart();
  };
  const onUp = (e: React.PointerEvent, n: GNode) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    simRef.current?.alphaTarget(0);
    if (n.kind === 'leaf') { n.fx = null; n.fy = null; } else { n.fx = n.tx; n.fy = n.ty; }
    if (d.moved) { simRef.current?.alpha(0.5).restart(); return; }
    // a click / tap
    if ((touch || e.pointerType === 'touch') && lastTap.current !== n.id) { lastTap.current = n.id; setFocus(n.id); return; }
    lastTap.current = null;
    activate(n);
  };
  // the browser took the gesture over (page scroll): drop the drag without treating it as a tap
  const onCancel = (n: GNode) => {
    if (!drag.current) return;
    drag.current = null;
    if (n.kind === 'leaf') { n.fx = null; n.fy = null; } else { n.fx = n.tx; n.fy = n.ty; }
    simRef.current?.alphaTarget(0);
  };

  const path = (a: string, b: string) => {
    const s = byId[a], t = byId[b];
    const via = (BENDS[`${a}-${b}`] ?? []).map(([x, y]) => `${CX + x * o.hub[0]},${CY + y * o.hub[1]}`);
    return `M${s.x},${s.y}${['L', 'Q', 'C'][via.length]}${[...via, `${t.x},${t.y}`].join(' ')}`;
  };

  const set = focus ? nb[focus] : null;
  const f = focus ? byId[focus] : null;
  const note = f
    ? f.desc ? <><b>{f.label}</b>: {f.desc}</>
      : f.kind === 'hub' ? <><b>{f.label}</b>: {touch ? 'tap again' : 'click'} to see every project in this area.</>
      : touch ? TOUCH_NOTE : DEFAULT_NOTE
    : touch ? TOUCH_NOTE : DEFAULT_NOTE;

  return (
    <div className="graph-wrap">
      <svg
        ref={svgRef}
        id="graph"
        viewBox={narrow ? "105 55 550 530" : `0 62 ${W} 516`} // no empty margins, so the labels stay readable
        className={`${focus ? 'focused' : ''} ${narrow ? 'narrow' : ''}`}
        role="group"
        aria-label="A map of Prahas's work: six focus areas (agents, retrieval, evals and post-training, robotics, computer vision, knowledge graphs and data) connected to the projects and roles behind them."
      >
        <defs>
          {HUBS.map(({ id }) => (
            <g key={id} style={hue(id)}>
              <radialGradient id={`kg-orb-${id}`} cx="50%" cy="50%" r="50%" fx="36%" fy="16%"><stop className="o1" /><stop className="o2" offset=".5" /><stop className="o3" offset="1" /></radialGradient>
              <radialGradient id={`kg-glow-${id}`}><stop className="g1" /><stop className="g2" offset="1" /></radialGradient>
            </g>
          ))}
          <radialGradient id="kg-orb-me" cx="50%" cy="50%" r="50%" fx="36%" fy="16%"><stop className="m1" /><stop className="m2" offset=".6" /><stop className="m3" offset="1" /></radialGradient>
          <radialGradient id="kg-glow-me"><stop className="c1" offset=".4" /><stop className="c2" offset=".58" /><stop className="c3" offset="1" /></radialGradient>
          <linearGradient id="kg-rim" x1="0" y1="0" x2="1" y2="1"><stop className="r1" /><stop className="r2" offset=".5" /><stop className="r3" offset="1" /></linearGradient>
        </defs>
        <g className="sky" aria-hidden="true">
          <ellipse className="orbit" cx={CX} cy={CY} rx={o.hub[0]} ry={o.hub[1]} />
          <ellipse className="orbit outer" cx={CX} cy={CY} rx={o.leaf[0]} ry={o.leaf[1]} />
          <circle cx={CX} cy={CY} r={o.rMe * 2.3} fill="url(#kg-glow-me)" />
          {nodes.filter((n) => n.kind === 'hub').map((n) => (
            <circle key={n.id} className={`glow${set && !set.has(n.id) ? ' off' : ''}`} cx={n.x} cy={n.y! + o.rHub * 0.16} r={o.rHub * 1.6} fill={`url(#kg-glow-${n.id})`} />
          ))}
        </g>
        <g>
          {links.map(([a, b]) => {
            const on = focus === a || focus === b;
            const d = path(a, b);
            return (
              <g key={a + b} style={hue(byId[a].g ?? byId[b].g!)}>
                <path className={`link${on ? ' on' : ''}`} d={d} />
                {on && <path className="flow" d={d} pathLength={100} />}
              </g>
            );
          })}
        </g>
        <g>
          {nodes.map((n) => {
            const r = n.kind === 'me' ? o.rMe : n.kind === 'hub' ? o.rHub : 7;
            return (
              <g
                key={n.id}
                className={`node ${n.kind}${set?.has(n.id) ? ' on' : ''}${focus === n.id ? ' now' : ''}`}
                style={n.g && { ...hue(n.g), ['--hue2' as string]: `var(--c-${n.g2 ?? n.g})` }}
                transform={`translate(${n.x},${n.y})`}
                tabIndex={n.kind === 'me' ? undefined : 0}
                role={n.kind === 'me' ? undefined : 'link'}
                aria-label={n.target ? `${n.label}: ${n.desc}` : n.kind === 'hub' ? `${n.label}: show projects` : undefined}
                onPointerEnter={() => !touch && setFocus(n.id)}
                onPointerLeave={() => !touch && !drag.current && setFocus(null)}
                onFocus={() => setFocus(n.id)}
                onBlur={() => setFocus(null)}
                onPointerDown={(e) => onDown(e, n)}
                onPointerMove={(e) => onMove(e, n)}
                onPointerUp={(e) => onUp(e, n)}
                onPointerCancel={() => onCancel(n)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(n); } }}
              >
                {n.kind === 'leaf' ? <>
                  <circle className="hit" r={narrow ? 23 : 16} />
                  <circle className="back" r={12} />
                  <circle className="ring" r={12} />
                  {/* a project in two areas wears both colours */}
                  <circle className="dot" r={r} />
                  {n.g2 && <path className="half" d={`M0,${-r}A${r},${r} 0 0 1 0,${r}Z`} />}
                  <text {...labelProps(n)}>{n.label}</text>
                </> : <>
                  {n.kind === 'me' && <circle className="pulse" r={r} />}
                  <circle className="back" r={r} />
                  <g className="orb">
                    <circle className="dot" r={r} fill={`url(#kg-orb-${n.id})`} />
                    <circle className="rim" r={r - 1} />
                    <text textAnchor="middle">
                      {(n.lines ?? [n.label]).map((t, i, all) => <tspan key={t} x={0} y={5.5 + (i - (all.length - 1) / 2) * (narrow ? 19 : 17)}>{t}</tspan>)}
                    </text>
                  </g>
                </>}
              </g>
            );
          })}
        </g>
      </svg>
      <div className="graph-note" aria-live="polite">{note}</div>
    </div>
  );
}
