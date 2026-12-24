import { motion, useScroll, useTransform } from 'framer-motion';
import { toggleTheme } from '../lib/ui';

/**
 * The two places this portfolio is set in: a morning in Goa (light theme) and a night in Munich (dark theme).
 * Both are drawn once; CSS shows the one that matches the theme. See scenery.css.
 */

const W = 1600;

/** A wave that repeats every `len` units, one repeat wider than the view so it can drift without a seam. */
const wave = (y: number, amp: number, len: number) => {
  let d = `M0 ${y}`;
  for (let x = 0; x < W + len; x += len) d += `C${x + len * 0.18} ${y - amp} ${x + len * 0.32} ${y - amp} ${x + len / 2} ${y}S${x + len * 0.82} ${y + amp} ${x + len} ${y}`;
  return `${d}V470H0Z`;
};

const Palm = ({ x, y, s = 1, flip = false }: { x: number; y: number; s?: number; flip?: boolean }) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
    <path d="M-5 0C-2-50 8-92 30-128l6 4C18-88 8-48 8 0Z" />
    {[-168, -138, -98, -62, -28, 8].map((a) => (
      <path key={a} transform={`translate(33,-127) rotate(${a})`} d="M0 0C20-17 52-18 78 8 54-4 28-3 0 5Z" />
    ))}
  </g>
);

/** The Frauenkirche: two brick towers with their round copper caps. */
const Frauenkirche = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-4 0V-58L22-92H112L128-58V0Z" />
    {[0, 40].map((t) => (
      <g key={t} transform={`translate(${t},0)`}>
        <path d="M-14 0V-124H14V0Z" />
        <path d="M-15-124C-21-144-9-153 0-158 9-153 21-144 15-124ZM-1.2-157H1.2V-174H-1.2Z" />
        <g className="lit">{[-112, -90, -68].map((w) => <path key={w} d={`M-4 ${w}h8v11h-8z`} />)}</g>
      </g>
    ))}
  </g>
);

const ROOFS = 'M0 470V428h40l16-18 16 18h34v-20h30l20-20 20 20h26v20h48l14-16 14 16h40v-28h34v28h30l24-24 24 24h52v-16h42v16h36l18-20 18 20h60v-34h28v34h44l20-22 20 22h70v-18h34v18h46l14-16 14 16h54v-30h36v30h40l22-24 22 24h48v-18h40v18h40l16-18 16 18h52v-28h30v28h48l20-20 20 20h70v42Z';
const LIGHTS = [[92, 436], [168, 416], [258, 440], [331, 414], [414, 430], [470, 426], [566, 438], [650, 410], [724, 434], [812, 426], [1108, 418], [1190, 436], [1262, 426], [1330, 414], [1420, 432], [1504, 440]];
const STARS = Array.from({ length: 90 }, (_, i) => ({ x: (i * 617.3) % 1600, y: (i * i * 37.7 + i * 91) % 620, r: 0.7 + ((i * 7) % 5) * 0.28 }));

export function HeroScenery() {
  const { scrollY } = useScroll();
  const orb = useTransform(scrollY, [0, 900], [0, 190]);
  const far = useTransform(scrollY, [0, 900], [0, 46]);
  return (
    <div className="scenery" aria-hidden="true">
      <svg className="stars night" viewBox="0 0 1600 620" preserveAspectRatio="xMidYMin slice">
        {STARS.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} className={i % 9 === 0 ? 'tw' : undefined} style={i % 9 === 0 ? { animationDelay: `${-i * 0.37}s` } : undefined} />)}
      </svg>
      <motion.div className="orb" style={{ y: orb }} />
      <svg className="land" viewBox="0 0 1600 460" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="sea" x2="0" y2="1"><stop stopColor="#BFE0F6" /><stop offset=".5" stopColor="#7DBDE8" /><stop offset="1" stopColor="#4C97D6" /></linearGradient>
          <linearGradient id="alp" x2="0" y2="1"><stop stopColor="#5566A8" /><stop offset="1" stopColor="#2B3970" /></linearGradient>
        </defs>
        <g className="day">
          <motion.g style={{ y: far }}>
            <path fill="url(#sea)" d="M0 150H1600V470H0Z" />
          </motion.g>
          <path className="w w1" d={wave(262, 13, 400)} />
          <g className="boat">
            <path fill="#fff" d="M934 268V338H884C908 318 926 294 934 268Z" /><path fill="#FFB59A" d="M940 280C956 300 964 320 966 338H940Z" />
            <path fill="#16285C" d="M872 344H984C978 360 966 368 950 368H904C888 368 878 358 872 344Z" />
          </g>
          <path className="w w2" d={wave(356, 15, 533.34)} />
          <path className="w w3" d={wave(398, 12, 400)} />
          <path className="ground" d={wave(432, 12, 800)} />
        </g>
        <g className="night">
          <motion.g style={{ y: far }}>
            <path fill="url(#alp)" d="M0 260 90 188l54 38 96-112 58 62 44-30 92 88 70-60 86 74 104-146 66 78 38-26 110 106 92-84 68 60 96-128 76 92 52-38 88 82 74-58 116 96V470H0Z" />
            <path className="snow" d="M240 114l-41 48 22-6 14 14 20-16 22 12 21-1ZM708 112l-46 64 26-9 14 17 22-20 18 12 28-6ZM1240 108l-45 60 24-8 16 16 20-18 18 12 25-2Z" />
          </motion.g>
          <path className="ridge" d="M0 330C120 286 210 300 330 330S560 268 700 300s230 50 370 8 240-46 330-6 150 10 200-6V470H0Z" />
          <g className="town">
            <Frauenkirche x={930} y={440} />
            <path d={ROOFS} />
          </g>
          <g className="lit">{LIGHTS.map(([x, y]) => <path key={x} d={`M${x} ${y}h6v8h-6z`} />)}</g>
          <path className="ground" d="M0 446C300 426 520 456 820 444s520-14 780 2V470H0Z" />
        </g>
      </svg>
    </div>
  );
}

/** Says where you are, and takes you to the other place by switching the theme. */
export function PlaceSwitch() {
  return (
    <div className="fly">
      <div className="wrap">
        <button type="button" onClick={toggleTheme}>
          <span className="here"><span className="day">Morning in Goa, where I’m from</span><span className="night">Night in Munich, where I live</span></span>
          <span className="go">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.500V22l3.500-1 3.500 1v-1.500L13 19v-5.500z" /></svg>
            <span className="day">Fly to Munich</span><span className="night">Fly to Goa</span>
          </span>
        </button>
      </div>
    </div>
  );
}

/** The page ends at dusk, with both homes on one horizon. */
export function FooterScenery() {
  return (
    <svg className="dusk" viewBox="0 0 1600 330" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <circle className="low-sun" cx="800" cy="214" r="78" />
      <path className="route" d="M540 128C660 34 900 26 1018 106" />
      <path className="plane" transform="translate(782,48) rotate(88) scale(1.500) translate(-12,-12)" d="M21 16v-2l-8-5V3.500a1.500 1.500 0 0 0-3 0V9l-8 5v2l8-2.500V19l-2 1.500V22l3.500-1 3.500 1v-1.500L13 19v-5.500z" />
      <path className="back" d="M0 244C190 214 330 226 520 236c160 8 270-2 380-22l66-46 40 26 78-72 58 50 44-28 92 70 80-52 88 58 154-30V340H0Z" />
      <g className="front"><Palm x={470} y={262} s={0.95} /><Palm x={532} y={262} s={0.7} flip /><Frauenkirche x={1010} y={256} s={0.86} /><path d="M0 262C240 238 420 250 640 254s560-12 960 0V340H0Z" /></g>
    </svg>
  );
}
