"use client";

import { useEffect, useState } from "react";

/** The issmuth mark: two screens on a stand. The inner slots are pupils that follow the pointer and blink. */
export function EyesLogo({ size = 32 }: { size?: number }) {
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      const dx = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth) * 2 - 1));
      const dy = Math.max(-1, Math.min(1, (e.clientY / window.innerHeight) * 2 - 1));
      setLook({ x: Math.round(dx * 11), y: Math.round(dy * 13) });
    };
    let close: ReturnType<typeof setTimeout>;
    const timer = setInterval(() => {
      setBlink(true);
      close = setTimeout(() => setBlink(false), 140);
    }, 4200);
    window.addEventListener("pointermove", move);
    return () => { window.removeEventListener("pointermove", move); clearInterval(timer); clearTimeout(close); };
  }, []);

  const eye = { transform: `scaleY(${blink ? 0.08 : 1})` };
  const pupil = { transform: `translate(${look.x}px, ${look.y}px)` };
  return (
    <svg className="eyes" viewBox="126 122 262 260" width={size} height={size} aria-hidden="true">
      <path d="M145 160H235V133H368V208H378V282H362V325H290L302 372H208L220 325H145V285H137V215H145Z" fill="var(--ink)" stroke="var(--cream)" strokeWidth="14" />
      <g className="eye" style={eye}>
        <rect x="177" y="197" width="60" height="100" fill="var(--cream)" />
        <rect className="pupil" x="196" y="214" width="22" height="58" fill="var(--ink)" style={pupil} />
      </g>
      <g className="eye" style={eye}>
        <rect x="262" y="166" width="72" height="132" fill="var(--cream)" />
        <rect className="pupil" x="281" y="184" width="28" height="88" fill="var(--ink)" style={pupil} />
      </g>
    </svg>
  );
}
