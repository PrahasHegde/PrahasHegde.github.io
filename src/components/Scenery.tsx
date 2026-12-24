import { motion, useScroll, useTransform } from 'framer-motion';

/**
 * The opening scene: a sunrise over the sea in light mode, and the last dark minute before it in dark mode.
 * Both are drawn once; CSS shows the one that matches the theme. See scenery.css.
 */

const W = 1600;

/** A wave that repeats every `len` units, one repeat wider than the view so it can drift without a seam. */
const wave = (y: number, amp: number, len: number) => {
  let d = `M0 ${y}`;
  for (let x = 0; x < W + len; x += len) d += `C${x + len * 0.18} ${y - amp} ${x + len * 0.32} ${y - amp} ${x + len / 2} ${y}S${x + len * 0.82} ${y + amp} ${x + len} ${y}`;
  return `${d}V470H0Z`;
};

export function HeroScenery() {
  const { scrollY } = useScroll();
  const orb = useTransform(scrollY, [0, 900], [0, 190]);
  const far = useTransform(scrollY, [0, 900], [0, 46]);
  return (
    <div className="scenery" aria-hidden="true">
      <div className="limb night"><i /></div>
      <motion.div className="orb day" style={{ y: orb }} />
      <svg className="land day" viewBox="0 0 1600 460" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="sea" x2="0" y2="1"><stop stopColor="#BFE0F6" /><stop offset=".5" stopColor="#7DBDE8" /><stop offset="1" stopColor="#4C97D6" /></linearGradient>
        </defs>
        <motion.path style={{ y: far }} fill="url(#sea)" d="M0 214H1600V470H0Z" />
        <path className="w w1" d={wave(296, 11, 400)} />
        <g className="boat">
          <path fill="#fff" d="M934 268V338H884C908 318 926 294 934 268Z" /><path fill="#FFB59A" d="M940 280C956 300 964 320 966 338H940Z" />
          <path fill="#16285C" d="M872 344H984C978 360 966 368 950 368H904C888 368 878 358 872 344Z" />
        </g>
        <path className="w w2" d={wave(356, 15, 533.34)} />
        <path className="w w3" d={wave(398, 12, 400)} />
        <path className="ground" d={wave(432, 12, 800)} />
      </svg>
    </div>
  );
}

/** The page ends at dusk: a low sun behind quiet hills. */
export function FooterScenery() {
  return (
    <svg className="dusk" viewBox="0 0 1600 330" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <circle className="low-sun" cx="800" cy="214" r="78" />
      <path className="back" d="M0 244C190 214 330 226 520 236c160 8 270-2 380-22l66-46 40 26 78-72 58 50 44-28 92 70 80-52 88 58 154-30V340H0Z" />
      <path className="front" d="M0 262C240 238 420 250 640 254s560-12 960 0V340H0Z" />
    </svg>
  );
}
