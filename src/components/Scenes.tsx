// Illustrations for project cards without a screenshot. They are drawings, not results:
// no scores or measurements are shown unless the project states them.
import type { ReactNode } from 'react';

function Scene({ label, children }: { label: string; children: ReactNode }) {
  return (
    <figure className="diagram scene" aria-label={label} role="img">
      <svg viewBox="0 0 480 300" preserveAspectRatio="xMidYMid slice">{children}</svg>
    </figure>
  );
}
const T = ({ x, y, children, c = '', a = 'middle' }: { x: number; y: number; children: ReactNode; c?: string; a?: 'start' | 'middle' | 'end' }) => (
  <text x={x} y={y} textAnchor={a} className={c}>{children}</text>
);
/** A detection box with corner marks and a name tag. */
const Box = ({ x, y, w, h, tag, c = '' }: { x: number; y: number; w: number; h: number; tag?: string; c?: string }) => {
  const k = Math.min(w, h) * 0.28;
  return (
    <g className={`sc-box ${c}`}>
      <rect x={x} y={y} width={w} height={h} />
      <path d={`M${x} ${y + k}V${y}H${x + k}M${x + w - k} ${y}H${x + w}V${y + k}M${x + w} ${y + h - k}V${y + h}H${x + w - k}M${x + k} ${y + h}H${x}V${y + h - k}`} />
      {tag && <><rect className="tag" x={x} y={y - 20} width={tag.length * 7.6 + 12} height={18} rx={4} /><text x={x + 6} y={y - 7}>{tag}</text></>}
    </g>
  );
};

const HOME = [[92, 150], [150, 86], [146, 212], [214, 128], [232, 206], [300, 98], [322, 176]];
const AWAY = [[388, 150], [344, 80], [340, 226], [276, 150], [262, 74], [196, 176]];
const RIBS = [0, 1, 2, 3, 4, 5];

const scenes: Record<string, ReactNode> = {
  'p-football': (
    <Scene label="A top-down pitch with both teams tracked and a chain of passes between players">
      <g className="sc-pitch">
        <rect x="40" y="36" width="400" height="228" rx="6" />
        <path d="M240 36V264M40 96H98V204H40M440 96H382V204H440" /><circle cx="240" cy="150" r="36" />
      </g>
      <path className="sc-zone" d="M150 86 232 206 322 176 300 98Z" />
      <path className="sc-pass" d="M92 150 150 86 214 128 300 98 322 176" />
      {HOME.map(([x, y]) => <g key={`h${x}`}><path className="sc-trail a" d={`M${x - 30} ${y + 9}Q${x - 14} ${y + 10} ${x} ${y}`} /><circle className="sc-a" cx={x} cy={y} r="8" /></g>)}
      {AWAY.map(([x, y]) => <g key={`a${x}`}><path className="sc-trail b" d={`M${x + 28} ${y - 8}Q${x + 13} ${y - 9} ${x} ${y}`} /><circle className="sc-b" cx={x} cy={y} r="8" /></g>)}
      <circle className="sc-ball" cx="334" cy="167" r="4.5" />
    </Scene>
  ),
  'p-costrouter': (
    <Scene label="Every question goes to a small model first; a verifier passes good answers and sends only weak ones to the large model">
      <path className="sc-route" d="M74 150H226" /><path className="sc-route good" d="M284 132C318 82 336 78 372 78" /><path className="sc-route" d="M284 168C312 214 320 218 350 218" />
      <path className="sc-dots good" d="M74 150H252C312 150 312 78 372 78" /><path className="sc-dots" d="M284 168C312 214 320 218 350 218" />
      <circle className="sc-orb" cx="48" cy="150" r="27" /><text className="sc-q" x="48" y="162" textAnchor="middle">?</text>
      <circle className="sc-small" cx="150" cy="150" r="24" />
      <rect className="sc-out" x="230" y="122" width="56" height="56" rx="16" transform="rotate(45 258 150)" /><text className="sc-q" x="258" y="162" textAnchor="middle">≟</text>
      <g className="sc-yes" transform="translate(396,78)"><circle r="24" /><path d="M-10 0l7 8 14-16" /></g>
      <circle className="sc-large" cx="396" cy="208" r="44" />
      <T x={150} y={200} c="on">small model</T><T x={250} y={226}>verifier</T><T x={396} y={32} c="on">answer</T><T x={396} y={274} c="on">large model</T><T x={300} y={72}>good</T><T x={304} y={252}>weak</T>
    </Scene>
  ),
  'p-tiebreak': (
    <Scene label="The same group table ranked twice: with the outdated rules the order is wrong, with the 2026 rules it is right">
      {[{ x: 48, t: 'old rules', rows: ['B', 'A', 'C'], ok: false }, { x: 256, t: '2026 rules', rows: ['A', 'B', 'C'], ok: true }].map(({ x, t, rows, ok }) => (
        <g key={t} transform={`translate(${x},0)`}>
          <rect className={ok ? 'sc-out' : 'sc-panel'} y="52" width="176" height="176" rx="16" />
          {rows.map((r, i) => (
            <g key={r}>
              <T x={26} y={94 + i * 50}>{i + 1}</T><circle className={ok ? 'sc-hit' : 'sc-dot'} cx="56" cy={89 + i * 50} r="15" />
              <T x={56} y={94 + i * 50} c="tb">{r}</T><path className={ok ? 'sc-text on' : 'sc-text'} d={`M86 ${89 + i * 50}H${150 - i * 14}`} />
            </g>
          ))}
          <g className={ok ? 'sc-yes' : 'sc-no'} transform="translate(170,56)"><circle r="16" /><path d={ok ? 'M-7 0l5 6 9-11' : 'M-5-5 5 5M5-5-5 5'} /></g>
          <T x={88} y={262} c={ok ? 'on' : ''}>{t}</T>
        </g>
      ))}
    </Scene>
  ),
  'p-gpt': (
    <Scene label="Text is split into tokens, passes through a stack of transformer blocks, and the model predicts the next token">
      {['The', 'cat', 'sat', 'on'].map((t, i) => (
        <g key={t}>
          <rect className="sc-panel" x="38" y={66 + i * 44} width="76" height="34" rx="10" /><T x={76} y={88 + i * 44} c="on">{t}</T>
          <path className="sc-wire" d={`M114 ${83 + i * 44}C146 ${83 + i * 44} 142 150 172 150`} />
        </g>
      ))}
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} className={i === 4 ? 'sc-out' : 'sc-panel'} x={172 + i * 12} y={92 - i * 6} width="78" height="128" rx="14" />)}
      <path className="sc-text on" d="M238 98H280M238 122H272M238 146H280M238 170H266" />
      <path className="sc-dots good" d="M298 150H340" />
      {[['mat', 78], ['sofa', 44], ['roof', 26], ['moon', 10]].map(([t, w], i) => (
        <g key={t}>
          <T x={350} y={88 + i * 44} a="start" c={i ? '' : 'on'}>{t}</T>
          <rect className={i ? 'sc-fill dim' : 'sc-fill'} x="350" y={94 + i * 44} width={w} height="8" rx="4" />
        </g>
      ))}
      <T x={76} y={266}>tokens</T><T x={235} y={266}>transformer</T><T x={390} y={266}>next token</T>
    </Scene>
  ),
  'p-grpo': (
    <Scene label="A model samples several answers, each one is scored for format, reasoning and correctness, and the best ones update the model">
      <circle className="sc-orb" cx="78" cy="150" r="42" /><T x={78} y={155} c="on">Gemma 2B</T>
      {[0, 1, 2, 3].map((r) => (
        <g key={r}>
          <path className="sc-wire" d={`M122 150C150 150 146 ${69 + r * 54} 176 ${69 + r * 54}`} />
          <rect className={r === 1 ? 'sc-out' : 'sc-panel'} x="176" y={48 + r * 54} width="232" height="42" rx="11" />
          <path className={r === 1 ? 'sc-text on' : 'sc-text'} d={`M192 ${62 + r * 54}H${280 - r * 7}M192 ${76 + r * 54}H${262 + r * 6}`} />
          {[0, 1, 2].map((c) => <circle key={c} className={r === 1 || (r + c) % 3 === 0 ? 'sc-hit' : 'sc-miss'} cx={318 + c * 32} cy={69 + r * 54} r="9" />)}
        </g>
      ))}
      <path className="sc-dots good" d="M408 123C462 123 462 288 260 288S78 250 78 200" />
      <T x={350} y={34}>format · reasoning · answer</T>
    </Scene>
  ),
  'p-secure': (
    <Scene label="Depth seen by two cameras: a printed photo is flat and rejected, a real face has depth and opens the lock">
      {[{ x: 130, ok: false }, { x: 350, ok: true }].map(({ x, ok }) => (
        <g key={x} transform={`translate(${x},0)`}>
          <rect className="sc-panel" x="-90" y="40" width="180" height="190" rx="14" />
          {ok
            ? [0, 1, 2, 3, 4, 5].map((i) => <ellipse key={i} className="sc-depth" cx="0" cy={128 + i * 3} rx={56 - i * 9.5} ry={72 - i * 12} />)
            : <g transform="rotate(-5 0 130)"><rect className="sc-flat" x="-58" y="62" width="116" height="138" rx="4" /><ellipse className="sc-face" cx="0" cy="126" rx="34" ry="44" /><path className="sc-line" d="M-14 118h.1M14 118h.1M-12 142q12 9 24 0" /></g>}
          <g className={ok ? 'sc-yes' : 'sc-no'} transform="translate(66,64)"><circle r="14" /><path d={ok ? 'M-6 0l4 5 8-9' : 'M-5-5 5 5M5-5-5 5'} /></g>
          <T x={0} y={260}>{ok ? 'real depth: open' : 'flat photo: locked'}</T>
        </g>
      ))}
    </Scene>
  ),
  'p-lane': (
    <Scene label="A road with the current lane filled in and two vehicles boxed and tracked">
      <path className="sc-ground" d="M0 128H480V300H0Z" />
      <path className="sc-hill" d="M0 128 70 92 130 116 214 74 300 118 372 88 480 128Z" />
      <path className="sc-road" d="M222 128H258L500 300H-20Z" />
      <path className="sc-lane" d="M234 128H246L372 300H108Z" />
      <path className="sc-edge" d="M234 128 108 300M246 128 372 300" />
      <path className="sc-dash" d="M222 128-20 300M258 128 500 300" />
      <g className="sc-car"><path d="M214 186q3-16 10-16h32q7 0 10 16l5 6v18h-62v-18Z" /><path d="M221 185l5-10h28l5 10Z" className="glass" /></g>
      <Box x={200} y={162} w={80} h={56} tag="car ahead" />
      <g className="sc-car"><path d="M318 128h44v44h-44Z" /><path d="M324 134h32v14h-32Z" className="glass" /></g>
      <Box x={311} y={121} w={58} h={58} tag="truck" c="b" />
    </Scene>
  ),
  'p-xray': (
    <Scene label="A drawing of a chest X-ray next to the same one with a heatmap over the area the model looked at">
      <defs><radialGradient id="sc-heat"><stop offset="0" stopColor="#EF4444" stopOpacity=".95" /><stop offset=".4" stopColor="#F59E0B" stopOpacity=".75" /><stop offset=".72" stopColor="#22D3EE" stopOpacity=".32" /><stop offset="1" stopColor="#22D3EE" stopOpacity="0" /></radialGradient></defs>
      {[130, 350].map((x, n) => (
        <g key={x} transform={`translate(${x},0)`}>
          <rect className="sc-film" x="-90" y="36" width="180" height="200" rx="10" />
          <path className="sc-lung" d="M-12 74C-48 70-66 122-66 186c0 14 34 10 50-2 6-28 6-82 4-110ZM12 74C48 70 66 122 66 186c0 14-34 10-50-2-6-28-6-82-4-110Z" />
          {RIBS.map((i) => <path key={i} className="sc-rib" d={`M-5 ${80 + i * 20}C-34 ${68 + i * 20}-64 ${84 + i * 20}-${70 + i} ${106 + i * 18}M5 ${80 + i * 20}C34 ${68 + i * 20} 64 ${84 + i * 20} ${70 + i} ${106 + i * 18}`} />)}
          <path className="sc-spine" d="M0 52V222" />
          {n === 1 && <ellipse cx="38" cy="156" rx="46" ry="52" fill="url(#sc-heat)" />}
          <T x={0} y={264}>{n ? 'where it looked' : 'chest X-ray'}</T>
        </g>
      ))}
    </Scene>
  ),
  'p-traffic': (
    <Scene label="A speed limit sign inside a detection frame, with the most likely sign classes ranked beside it">
      <path className="sc-pole" d="M142 150V300" />
      <circle className="sc-sign" cx="142" cy="138" r="58" />
      <text className="sc-50" x="142" y="156" textAnchor="middle">50</text>
      <Box x={70} y={66} w={144} h={144} />
      {[['limit 50', 150], ['limit 30', 34], ['limit 80', 20], ['no passing', 9]].map(([l, w], i) => (
        <g key={l} transform={`translate(270,${76 + i * 42})`}>
          <T x={0} y={0} a="start" c={i ? '' : 'on'}>{l}</T>
          <rect className="sc-track" y="8" width="160" height="8" rx="4" /><rect className={i ? 'sc-fill dim' : 'sc-fill'} y="8" width={w} height="8" rx="4" />
        </g>
      ))}
    </Scene>
  ),
  'p-vae': (
    <Scene label="A grid of simple drawn faces that change smoothly in width and expression, like steps through a latent space">
      {[0, 1, 2].flatMap((r) => [0, 1, 2, 3, 4].map((c) => {
        const x = 72 + c * 84, y = 66 + r * 78, s = (c - 2) * 5, w = 19 + r * 4;
        return (
          <g key={`${r}${c}`} transform={`translate(${x},${y})`}>
            <rect className="sc-panel" x="-36" y="-34" width="72" height="68" rx="10" />
            <ellipse className="sc-latent" rx={w} ry="25" style={{ fillOpacity: 0.16 + c * 0.11 }} />
            <path className="sc-line" d={`M-8-5h.1M8-5h.1M-9 ${9 - s / 3}q9 ${s} 18 0`} />
          </g>
        );
      }))}
      <T x={240} y={284}>one latent dimension at a time →</T>
    </Scene>
  ),
  'p-trainer': (
    <Scene label="A figure curling a dumbbell with body landmarks joined up and the elbow angle marked">
      <circle className="sc-face" cx="206" cy="66" r="25" />
      <path className="sc-bone" d="M206 91V104M170 108H242M170 108 178 206H232L242 108M178 206 172 300M232 206 240 300M170 108 146 158 142 206" />
      <path className="sc-bone hot" d="M242 108 256 178 318 132" />
      <path className="sc-arc" d="M251 152A27 27 0 0 1 278 162" />
      <path className="sc-bell" d="M304 116 332 148M296 122 310 110M326 156 341 143" />
      {[[170, 108], [146, 158], [142, 206], [178, 206], [232, 206], [242, 108], [256, 178], [318, 132]].map(([x, y]) => <circle key={`${x}-${y}`} className="sc-joint" cx={x} cy={y} r="5.5" />)}
      <T x={274} y={200} a="start" c="on">elbow angle</T>
      <T x={274} y={220} a="start">down → up = 1 rep</T>
    </Scene>
  ),
  'p-pulse': (
    <Scene label="A review with positive and negative words highlighted, scored by three models whose votes are averaged">
      <rect className="sc-panel" x="40" y="40" width="400" height="92" rx="14" />
      <rect className="sc-pos" x="190" y="58" width="70" height="24" rx="6" /><rect className="sc-neg" x="186" y="92" width="62" height="24" rx="6" />
      <g className="sc-quote"><T x={62} y={75} a="start">The camera is</T><T x={225} y={75}>superb,</T><T x={62} y={109} a="start">the battery is</T><T x={217} y={109}>awful.</T></g>
      {[0, 1, 2].map((i) => <g key={i}><path className="sc-wire" d={`M${110 + i * 130} 192C${110 + i * 130} 224 240 212 240 238`} /><rect className="sc-panel" x={62 + i * 130} y="160" width="96" height="32" rx="9" /><T x={110 + i * 130} y={181}>model {i + 1}</T></g>)}
      <rect className="sc-out" x="176" y="238" width="128" height="34" rx="10" /><T x={240} y={260} c="on">averaged vote</T>
    </Scene>
  ),
  'p-wikipilot': (
    <Scene label="Versions of one article along a timeline from 2003 to today, with one past version selected">
      <path className="sc-line" d="M50 226H430" />
      {[0, 1, 2, 3, 4].map((i) => {
        const x = 78 + i * 81, on = i === 2;
        return (
          <g key={i} transform={`translate(${x},${on ? -18 : 0})`}>
            <path className={on ? 'sc-wire on' : 'sc-wire'} d={`M0 178V${on ? 244 : 226}`} />
            <rect className={on ? 'sc-out' : 'sc-panel'} x="-34" y="78" width="68" height="100" rx="8" />
            <path className={on ? 'sc-text on' : 'sc-text'} d={`M-22 98H${6 + i * 3}M-22 114H22M-22 128H${10 + i * 2}${i > 0 ? 'M-22 142H20' : ''}${i > 1 ? 'M-22 156H6' : ''}`} />
            <circle className={on ? 'sc-joint' : 'sc-dot'} cy={on ? 244 : 226} r={on ? 7 : 4} />
          </g>
        );
      })}
      <T x={78} y={254}>2003</T><T x={240} y={42} c="on">as it stood that day</T><T x={402} y={254}>today</T>
    </Scene>
  ),
  'p-worldcup': (
    <Scene label="A knockout bracket played through many times to find the most likely winner">
      {[0, 1].map((s) => <g key={s} transform={s ? 'translate(480,0) scale(-1,1)' : undefined}>
        <path className="sc-wire" d="M92 60H122V108H92M92 180H122V228H92M122 84H162V204H122" /><path className="sc-wire on" d="M162 144H204" />
        {[60, 108, 180, 228].map((y, i) => <g key={y}><rect className={i === 1 ? 'sc-out' : 'sc-panel'} x="28" y={y - 15} width="64" height="30" rx="8" /><circle className={i === 1 ? 'sc-joint' : 'sc-dot'} cx="44" cy={y} r="6" /><path className="sc-text" d={`M58 ${y}H80`} /></g>)}
      </g>)}
      <circle className="sc-orb" cx="240" cy="144" r="36" /><g className="sc-hand"><path d="M226 124H254V140Q254 156 240 156T226 140ZM226 129H216Q216 145 229 146M254 129H264Q264 145 251 146M240 156V166M229 167H251" /></g>
      <T x={240} y={272} c="on">simulate, repeat, count</T>
    </Scene>
  ),
  'p-careerforge': (
    <Scene label="A résumé compared with a job description, drawn as a graph of skills the candidate has and skills that are missing">
      <rect className="sc-panel" x="36" y="44" width="132" height="184" rx="12" /><circle className="sc-face" cx="66" cy="74" r="14" /><path className="sc-text" d="M90 68H146M90 82H128M54 112H148M54 128H136M54 160H148M54 176H120M54 208H140" /><path className="sc-text on" d="M54 144H112M54 192H100" />
      {[[270, 70, 1], [382, 62, 1], [428, 140, 0], [384, 222, 1], [272, 218, 0]].map(([x, y, ok]) => <g key={`${x}`}><path className="sc-wire" d={`M330 144L${x} ${y}`} /><circle className="sc-orb" cx={x} cy={y} r="19" /><circle className={ok ? 'sc-hit' : 'sc-miss'} cx={x} cy={y} r="10" /></g>)}
      <circle className="sc-small" cx="330" cy="144" r="24" />
      <T x={102} y={268}>résumé</T><circle className="sc-hit" cx="244" cy="263" r="7" /><T x={258} y={268} a="start">has</T><circle className="sc-miss" cx="322" cy="263" r="7" /><T x={336} y={268} a="start">missing</T>
    </Scene>
  ),
  'p-sahi': (
    <Scene label="A large image cut into slices, with small objects found inside single slices">
      <rect className="sc-panel" x="40" y="36" width="400" height="216" rx="8" /><path className="sc-line" d="M140 36V252M240 36V252M340 36V252M40 108H440M40 180H440" strokeDasharray="6 7" />
      <rect className="sc-out" x="240" y="108" width="100" height="72" />
      {[[78, 78], [182, 142], [286, 146], [398, 66], [110, 222], [302, 214], [392, 206]].map(([x, y]) => <g key={`${x}`}><circle className="sc-dot" cx={x} cy={y} r="5" /><Box x={x - 13} y={y - 13} w={26} h={26} /></g>)}
      <T x={240} y={280} c="on">detect in every slice, then merge</T>
    </Scene>
  ),
  'p-particle': (
    <Scene label="Two balls in flight followed through noisy points and a gap where the sensor drops out">
      <rect className="sc-flat" x="204" y="34" width="92" height="206" rx="8" strokeDasharray="5 6" />
      <path className="sc-trail a" d="M40 232Q190 -40 440 210" /><path className="sc-trail b" d="M40 128Q250 40 440 236" />
      {[40, 80, 120, 160, 200, 300, 340, 380, 420].map((x, i) => { const t = (x - 40) / 400, j = [5, -7, 6, -4, 7, -6, 5, -7, 4][i]; const y1 = (1 - t) ** 2 * 232 + 2 * t * (1 - t) * -40 + t * t * 210, y2 = (1 - t) ** 2 * 128 + 2 * t * (1 - t) * 40 + t * t * 236; return <g key={x}><circle className="sc-a" cx={x} cy={y1 + j} r="5" /><circle className="sc-b" cx={x} cy={y2 - j} r="5" /></g>; })}
      <T x={250} y={226}>no signal</T><T x={240} y={276} c="on">still tracked through the gap</T>
    </Scene>
  ),
  'p-blackjack': (
    <Scene label="A blackjack hand, a card count and an agent choosing between hit and stand">
      {[{ x: 92, t: 'A', r: -8 }, { x: 158, t: '6', r: 7 }].map(({ x, t, r }) => <g key={t} transform={`translate(${x},130) rotate(${r})`}><rect className="sc-panel" x="-40" y="-58" width="80" height="116" rx="10" /><text className="sc-q" y="12" textAnchor="middle">{t}</text><circle className="sc-b" cx="-25" cy="-42" r="5" /><circle className="sc-b" cx="25" cy="42" r="5" /></g>)}
      <path className="sc-wire" d="M214 130H244" /><circle className="sc-orb" cx="280" cy="130" r="35" /><T x={280} y={135} c="on">agent</T>
      <path className="sc-wire on" d="M314 118C334 104 332 84 356 84" /><path className="sc-wire" d="M314 142C334 156 332 176 356 176" />
      <rect className="sc-out" x="356" y="62" width="92" height="44" rx="11" /><T x={402} y={89} c="on">hit</T><rect className="sc-panel" x="356" y="154" width="92" height="44" rx="11" /><T x={402} y={181}>stand</T>
      <path className="sc-wire" d="M402 206C402 252 280 252 280 174" /><path className="sc-dots good" d="M402 206C402 252 280 252 280 174" /><T x={341} y={268}>reward</T><T x={124} y={236}>+ card count</T>
    </Scene>
  ),
};

export const sceneOf = (id: string) => scenes[id] ?? null;
