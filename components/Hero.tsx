"use client";

import { useMemo, useState } from "react";
import { SplitFlapBoard } from "./SplitFlapBoard";
import { useSound } from "@/lib/sound";
import { boardRow1, knobPositions, site } from "@/lib/content";

const ANGLES = [-60, -20, 20, 60];

export function Hero() {
  const [k, setK] = useState(0);
  const { play } = useSound();
  const pos = knobPositions[k];
  const lines = useMemo(() => [boardRow1, pos.row2, pos.row3], [pos]);

  const turn = () => {
    play("detent");
    setK((v) => (v + 1) % knobPositions.length);
  };

  return (
    <section id="top" className="hero">
      <h1 className="sr-only">{site.name}, software engineer in {site.city}. {lines.join(" ")}</h1>
      <div className="housing">
        <span className="screw tl" /><span className="screw tr" /><span className="screw bl" /><span className="screw br" />
        <div className="housing-head plex">
          <span>{site.handle} · {site.city}</span>
          <span className="live"><span className="lamp" />Now showing</span>
        </div>
        <SplitFlapBoard lines={lines} columns={20} startDelay={500} label={lines.join(" ")} />
      </div>

      <div className="hero-foot">
        <div className="selector">
          {knobPositions.map((p, i) => {
            const a = (ANGLES[i] * Math.PI) / 180;
            return (
              <span key={p.label} className={`mark plex ${i === k ? "active" : ""}`} style={{ left: 100 + Math.sin(a) * 84, top: 112 - Math.cos(a) * 84 }}>
                <span className="led" />{p.label}
              </span>
            );
          })}
          <button type="button" className="knob" onClick={turn} aria-label={`Selector, showing ${pos.say}. Press to turn.`} style={{ transform: `rotate(${ANGLES[k]}deg)` }}>
            <span className="pointer" />
          </button>
        </div>
        <div className="hero-copy">
          <p className="intro">{site.intro}</p>
          <p className="plex hint">Turn the knob to change the board. Flip the sound switch up top to hear it.</p>
        </div>
      </div>
    </section>
  );
}
