/** The opening scene: light breaking over a curved horizon, bright in light mode and just before dawn in dark mode. All CSS, see scenery.css. */
export function HeroScenery() {
  return (
    <div className="scenery" aria-hidden="true">
      <div className="limb"><i /></div>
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
