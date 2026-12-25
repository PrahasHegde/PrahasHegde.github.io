import { useEffect, useMemo, useRef, useState } from 'react';
import { forceCollide, forceSimulation, forceX, forceY, type Simulation, type SimulationNodeDatum } from 'd3-force';
import { jump, prefersReducedMotion, showWork } from '../lib/ui';
import type { Hue, Tag } from '../data/content';

type Kind = 'me' | 'hub' | 'leaf';
type GNode = SimulationNodeDatum & {
  id: string; label: string; kind: Kind; g?: Hue; target?: string; desc?: string;
  ang: number; tx: number; ty: number;
};

const W = 760, H = 640, CX = W / 2, CY = H / 2;
const RH: [number, number] = [150, 132];
const RL: [number, number] = [236, 222];

// Focus areas and their position around the circle (degrees, 0 = right, clockwise).
const HUBS: { id: Hue; label: string; ang: number }[] = [
  { id: 'data', label: 'Graphs & data', ang: 200 },
  { id: 'rag', label: 'RAG & retrieval', ang: 272 },
  { id: 'agents', label: 'Agents & tool use', ang: 335 },
  { id: 'eval', label: 'Evals & post-training', ang: 28 },
  { id: 'robotics', label: 'Robotics', ang: 78 },
  { id: 'cv', label: 'Computer vision', ang: 135 },
];

// The main projects and roles (not all of them): which focus areas they connect to, and where they sit.
const LEAVES: { id: string; label: string; hubs: Hue[]; ang: number; target: string; desc: string }[] = [
  { id: 'footballkg', label: 'Football graph', hubs: ['data', 'agents'], ang: 182, target: 'p-footballkg', desc: 'Live: 120,496 nodes of football history, with an AI agent' },
  { id: 'bmw', label: 'BMW Group', hubs: ['data', 'rag'], ang: 206, target: 'x-bmw', desc: 'AI Intern: knowledge graphs, LLM and RAG for plants' },
  { id: 'wiki', label: 'WikiPilot', hubs: ['rag', 'data'], ang: 236, target: 'p-wikipilot', desc: 'Time-travel RAG over 862,076 Wikipedia versions' },
  { id: 'prag', label: 'Permission RAG', hubs: ['rag'], ang: 267, target: 'p-permrag', desc: 'Live: retrieval filtered by identity, with a tamper-evident audit log' },
  { id: 'router', label: 'Cost Router', hubs: ['rag'], ang: 296, target: 'p-costrouter', desc: 'Half the cost of the large model, with the trade-off measured' },
  { id: 'push', label: 'Pushback', hubs: ['agents', 'rag'], ang: 319, target: 'p-pushback', desc: 'Checks unfair letters claim by claim against current law' },
  { id: 'money', label: 'MoneyWise', hubs: ['agents'], ang: 341, target: 'p-moneywise', desc: 'Tool-calling agent over your own transactions' },
  { id: 'patch', label: 'PatchPilot', hubs: ['agents', 'eval'], ang: 3, target: 'p-patchpilot', desc: 'Planner + coder agents, verified by independent pytest runs' },
  { id: 'grpo', label: 'Gemma GRPO', hubs: ['eval'], ang: 20, target: 'p-grpo', desc: 'Post-training a 2B model to reason: 55% vs 25% baseline' },
  { id: 'tiebreak', label: 'Tiebreak eval', hubs: ['eval'], ang: 37, target: 'p-tiebreak', desc: '8 models, 684 graded answers: 43% from memory, 91% with the rules' },
  { id: 'pulse', label: 'Social Pulse', hubs: ['eval'], ang: 54, target: 'p-pulse', desc: 'Transformer ensemble, benchmarked on 12,284 tweets' },
  { id: 'air', label: 'AirTouchpad', hubs: ['cv'], ang: 110, target: 'p-airtouchpad', desc: 'Live: handwriting in the air, read by CNNs in your browser' },
  { id: 'secure', label: 'Secure AI lock', hubs: ['cv'], ang: 126, target: 'p-secure', desc: 'Stereo-vision anti-spoofing smart lock' },
  { id: 'garmi', label: 'GARMI robot', hubs: ['robotics', 'cv'], ang: 73, target: 'p-garmi', desc: 'Vision for a care robot: recognises people, follows them and acts on hand signs' },
  { id: 'hexapod', label: 'Hexapod', hubs: ['robotics', 'cv'], ang: 91, target: 'p-hexapod', desc: 'Six-legged rescue robot: object detection, plus movement with ROS' },
  { id: 'drowsy', label: 'DrowsyGuard', hubs: ['cv'], ang: 143, target: 'p-drowsy', desc: 'Live: driver fatigue detection in the browser' },
  { id: 'football', label: 'Football vision', hubs: ['cv'], ang: 162, target: 'p-football', desc: 'Player tracking and tactical analysis from match video' },
];

const rad = (a: number) => (a * Math.PI) / 180;
const at = (a: number, r: [number, number]) => [CX + Math.cos(rad(a)) * r[0], CY + Math.sin(rad(a)) * r[1]] as const;

function build() {
  const reduce = prefersReducedMotion() || window.innerWidth < 760;
  const nodes: GNode[] = [{ id: 'me', label: 'Prahas', kind: 'me', ang: 0, tx: CX, ty: CY, x: CX, y: CY, fx: CX, fy: CY }];
  HUBS.forEach((h) => {
    const [x, y] = at(h.ang, RH);
    nodes.push({ id: h.id, label: h.label, kind: 'hub', g: h.id, ang: h.ang, tx: x, ty: y, x, y, fx: x, fy: y });
  });
  LEAVES.forEach((l) => {
    const [tx, ty] = at(l.ang, RL);
    const [x, y] = reduce ? [tx, ty] : at(l.ang, [70, 62]); // bloom outward from the centre
    nodes.push({ id: l.id, label: l.label, kind: 'leaf', g: l.hubs[0], ang: l.ang, tx, ty, x, y, target: l.target, desc: l.desc });
  });
  const links: [string, string][] = [
    ...HUBS.map((h) => ['me', h.id] as [string, string]),
    ...LEAVES.flatMap((l) => l.hubs.map((h) => [h, l.id] as [string, string])),
  ];
  const nb: Record<string, Set<string>> = {};
  nodes.forEach((n) => (nb[n.id] = new Set([n.id])));
  links.forEach(([a, b]) => { nb[a].add(b); nb[b].add(a); });
  return { nodes, links, nb };
}

function labelProps(n: GNode) {
  if (n.kind === 'me') return { dy: 6, textAnchor: 'middle' as const };
  const c = Math.cos(rad(n.ang)), s = Math.sin(rad(n.ang));
  if (n.kind === 'hub') return { dx: n.id === 'eval' ? -26 : n.id === 'cv' ? 24 : 0, dy: s > 0.3 ? 33 : -21, // nudged clear of the Gemma and DrowsyGuard dots
    textAnchor: 'middle' as const };
  if (c > 0.1) return { dx: 13, dy: 4.5, textAnchor: 'start' as const };
  if (c < -0.1) return { dx: -13, dy: 4.5, textAnchor: 'end' as const };
  return { dy: s > 0 ? 28 : -15, textAnchor: 'middle' as const };
}

const R = (k: Kind) => (k === 'me' ? 44 : k === 'hub' ? 13 : 8);
const DEFAULT_NOTE = 'A live map of my work. Hover a dot to see how it connects, click to open it.';
const TOUCH_NOTE = 'A live map of my work. Tap a dot to see how it connects, tap again to open it.';

/** Projects and roles open their entry; focus areas open the project list filtered to that area. */
const activate = (n: GNode) => {
  if (n.target) jump(n.target);
  else if (n.kind === 'hub') showWork(n.id as Tag);
};

export function WorkGraph() {
  const { nodes, links, nb } = useMemo(build, []);
  const byId = useMemo(() => Object.fromEntries(nodes.map((n) => [n.id, n])), [nodes]);
  const [, setFrame] = useState(0);
  const [focus, setFocus] = useState<string | null>(null);
  const [narrow, setNarrow] = useState(() => window.innerWidth < 560);
  const svgRef = useRef<SVGSVGElement>(null);
  const simRef = useRef<Simulation<GNode, undefined>>();
  const drag = useRef<{ id: string; moved: boolean; sx: number; sy: number } | null>(null);
  const lastTap = useRef<string | null>(null);
  const touch = useMemo(() => window.matchMedia('(hover: none)').matches, []);

  useEffect(() => {
    const sim = forceSimulation<GNode>(nodes)
      .force('x', forceX<GNode>((d) => d.tx).strength(0.5))
      .force('y', forceY<GNode>((d) => d.ty).strength(0.5))
      .force('collide', forceCollide<GNode>((d) => (d.kind === 'me' ? 60 : d.kind === 'hub' ? 22 : 15)))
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
  }, [nodes]);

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
        <g>
          {links.map(([a, b]) => {
            const s = byId[a], t = byId[b];
            const on = focus === a || focus === b;
            return <line key={a + b} className={`link${on ? ' on' : ''}`} style={{ ['--hue' as string]: `var(--c-${s.g ?? t.g})` }} x1={s.x} y1={s.y} x2={t.x} y2={t.y} />;
          })}
        </g>
        <g>
          {nodes.map((n) => {
            const on = !!set?.has(n.id);
            const r = R(n.kind) + (focus === n.id && n.kind !== 'me' ? 3 : 0);
            const color = n.g ? `var(--c-${n.g})` : undefined;
            return (
              <g
                key={n.id}
                className={`node ${n.kind}${on ? ' on' : ''}`}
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
                {narrow && n.kind !== 'me' && <circle className="hit" r={n.kind === 'hub' ? 30 : 23} />}
                {n.kind === 'hub' && <circle className="halo" r={26} style={{ fill: color }} />}
                {n.kind === 'me' && <circle className="pulse" r={44} />}
                <circle
                  className="dot"
                  r={r}
                  style={{
                    fill: n.kind === 'me' ? 'var(--me)' : n.kind === 'hub' ? color : 'var(--node-fill)',
                    stroke: n.kind === 'me' ? 'none' : color,
                  }}
                  strokeWidth={n.kind === 'hub' ? 0 : 2.5}
                />
                <text {...labelProps(n)}>{n.label}</text>
              </g>
            );
          })}
        </g>
      </svg>
      <div className="graph-note" aria-live="polite">{note}</div>
    </div>
  );
}
