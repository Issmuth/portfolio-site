// Hand-drawn sketches of each tool's mark, drawn as loose pen strokes.
// The wobble filter in StackNotes roughens them so they read like marker on paper.

const P = { fill: "none", stroke: "currentColor", strokeWidth: 3.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export const scribbles: Record<string, React.ReactNode> = {
  "React Native": (
    <g {...P}>
      <ellipse cx="40" cy="36" rx="30" ry="11" />
      <ellipse cx="40" cy="36" rx="30" ry="11" transform="rotate(60 40 36)" />
      <ellipse cx="41" cy="35" rx="29" ry="12" transform="rotate(-60 40 36)" />
      <circle cx="40" cy="36" r="4" fill="currentColor" />
    </g>
  ),
  Expo: (
    <g {...P}>
      <path d="M12 58 C 22 40, 31 22, 38 14 C 41 11, 43 12, 46 16 C 54 28, 62 44, 69 58" />
      <path d="M24 58 C 30 48, 35 38, 40 30 C 45 38, 51 48, 56 58" />
    </g>
  ),
  "Next.js": (
    <g {...P}>
      <path d="M40 8 C 58 7, 70 20, 69 36 C 68 54, 55 65, 39 64 C 22 63, 10 51, 11 35 C 12 19, 25 9, 42 9" />
      <path d="M29 50 L 29 22 L 54 56" />
      <path d="M51 22 L 51 42" />
    </g>
  ),
  TypeScript: (
    <g {...P}>
      <path d="M12 10 L 68 11 L 67 64 L 13 63 Z" />
      <path d="M26 34 L 44 34 M35 34 L 35 55" />
      <path d="M60 37 C 56 33, 48 34, 49 39 C 50 44, 61 45, 60 51 C 59 57, 50 56, 47 52" />
    </g>
  ),
  "Node.js": (
    <g {...P}>
      <path d="M40 6 L 66 21 L 66 51 L 40 66 L 14 51 L 14 21 Z" />
      <path d="M31 46 L 31 27 L 49 46 L 49 27" />
    </g>
  ),
  Go: (
    <g {...P}>
      <path d="M6 30 L 16 30 M2 38 L 14 38 M8 46 L 16 46" />
      <path d="M44 26 C 38 22, 26 24, 26 37 C 26 50, 42 51, 45 42 L 36 42" />
      <circle cx="60" cy="38" r="11" />
    </g>
  ),
  PostgreSQL: (
    <g {...P}>
      <path d="M22 22 C 20 10, 52 6, 58 16 C 66 28, 60 44, 50 46 L 48 62 C 44 64, 40 63, 39 60 L 40 46" />
      <path d="M22 22 C 18 32, 22 44, 32 46 C 36 47, 40 46, 40 46" />
      <path d="M58 18 C 66 16, 70 24, 64 30" />
      <circle cx="46" cy="24" r="2.2" fill="currentColor" />
    </g>
  ),
  Tailwind: (
    <g {...P}>
      <path d="M10 32 C 16 18, 28 16, 36 26 C 42 34, 50 34, 58 22 C 52 36, 40 38, 34 30 C 28 22, 18 22, 10 32 Z" />
      <path d="M22 52 C 28 38, 40 36, 48 46 C 54 54, 62 54, 70 42 C 64 56, 52 58, 46 50 C 40 42, 30 42, 22 52 Z" />
    </g>
  ),
  Figma: (
    <g {...P}>
      <path d="M30 6 L 40 6 L 40 24 L 30 24 C 24 24, 21 20, 21 15 C 21 10, 25 6, 30 6 Z" />
      <path d="M40 6 L 50 6 C 55 6, 59 10, 59 15 C 59 20, 55 24, 50 24 L 40 24" />
      <path d="M30 24 L 40 24 L 40 42 L 30 42 C 24 42, 21 38, 21 33 C 21 28, 25 24, 30 24" />
      <circle cx="50" cy="33" r="9" />
      <path d="M30 42 L 40 42 L 40 51 C 40 57, 35 60, 30 60 C 25 60, 21 56, 21 51 C 21 46, 25 42, 30 42" />
    </g>
  ),
};
