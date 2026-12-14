// A panel toggle switch, drawn from one fixed viewpoint with one light (top left),
// so the plate, nut, bushing and lever all shade the same way. Flipping it swaps
// two drawn lever positions: the old one folds in toward the nut, the new one swings out.

const HEX = Array.from({ length: 6 }, (_, k) => {
  const a = (Math.PI / 3) * k;
  return [22 + 8.6 * Math.cos(a), 26 + 8.6 * Math.sin(a)];
});
// facet brightness for a light from the top left, going round from the right-hand facet
const FACETS = ["#8E8B85", "#6E6B66", "#9D9A94", "#E9E7E2", "#FFFFFF", "#C5C2BB"];

function Lever({ up }: { up: boolean }) {
  // base sits on the bushing; the bat widens toward its rounded end
  const tipY = up ? 9 : 43;
  const baseY = 26;
  const d = `M20.2 ${baseY} L23.8 ${baseY} L25.1 ${tipY} L18.9 ${tipY} Z`;
  return (
    <g className={`tg-lever ${up ? "up" : "down"}`}>
      <path d={d} transform="translate(2.6 3.2)" fill="rgba(0,0,0,.42)" filter="url(#tg-blur)" />
      <circle cx="24.6" cy={tipY + 3.2} r="3.6" fill="rgba(0,0,0,.38)" filter="url(#tg-blur)" />
      <path d={d} fill="url(#tg-rod)" />
      <circle cx="22" cy={tipY} r="3.7" fill="url(#tg-ball)" />
      <circle cx="22" cy={tipY} r="3.7" fill="none" stroke="rgba(0,0,0,.35)" strokeWidth=".5" />
    </g>
  );
}

export function ToggleSwitch() {
  return (
    <svg className="tg" viewBox="0 0 44 52" width="44" height="52" aria-hidden="true">
      <defs>
        <linearGradient id="tg-plate" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E2DED4" />
          <stop offset=".5" stopColor="#BDB8AC" />
          <stop offset="1" stopColor="#A8A397" />
        </linearGradient>
        <pattern id="tg-brush" width="2" height="2" patternUnits="userSpaceOnUse">
          <rect width="1" height="2" fill="rgba(255,255,255,.09)" />
        </pattern>
        <linearGradient id="tg-rod" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5E5B56" />
          <stop offset=".3" stopColor="#FFFFFF" />
          <stop offset=".55" stopColor="#CFCCC5" />
          <stop offset="1" stopColor="#6A6762" />
        </linearGradient>
        <radialGradient id="tg-ball" cx=".36" cy=".32" r=".75">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset=".45" stopColor="#D2CFC8" />
          <stop offset="1" stopColor="#66635E" />
        </radialGradient>
        <radialGradient id="tg-bush" cx=".38" cy=".35" r=".7">
          <stop offset="0" stopColor="#FAFAF8" />
          <stop offset=".6" stopColor="#9C9993" />
          <stop offset="1" stopColor="#55524D" />
        </radialGradient>
        <filter id="tg-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.1" /></filter>
      </defs>
      {/* plate with a bevelled edge: light along the top and left, dark along the bottom and right */}
      <rect x=".5" y=".5" width="43" height="51" rx="5" fill="url(#tg-plate)" stroke="#7E796E" />
      <rect x=".5" y=".5" width="43" height="51" rx="5" fill="url(#tg-brush)" />
      <path d="M2 47 L2 6 Q2 2 6 2 L38 2" fill="none" stroke="rgba(255,255,255,.75)" strokeWidth="1" />
      <path d="M42 6 L42 46 Q42 50 38 50 L6 50" fill="none" stroke="rgba(0,0,0,.18)" strokeWidth="1" />
      {/* recessed ring cut into the plate */}
      <circle cx="22" cy="26" r="11" fill="#2A2825" />
      <path d="M31.5 31.5 A11 11 0 0 1 16.5 35.5" fill="none" stroke="rgba(255,255,255,.55)" strokeWidth=".9" />
      {/* hex nut, each face lit for its angle */}
      {HEX.map((p, k) => {
        const q = HEX[(k + 1) % 6];
        return <path key={k} d={`M22 26 L${p[0]} ${p[1]} L${q[0]} ${q[1]} Z`} fill={FACETS[k]} />;
      })}
      <polygon points={HEX.map((p) => p.join(",")).join(" ")} fill="none" stroke="rgba(0,0,0,.35)" strokeWidth=".5" />
      <circle cx="22" cy="26" r="4.6" fill="url(#tg-bush)" stroke="rgba(0,0,0,.3)" strokeWidth=".5" />
      <Lever up={false} />
      <Lever up />
    </svg>
  );
}
