"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useSound } from "@/lib/sound";

type Props = { labels: string[]; value: number; onChange: (v: number) => void; label: string; valueText: string };

/** Detent angles, spread evenly over a 100 degree sweep. */
const SWEEP = 100;
const angleOf = (i: number, count: number) => (count < 2 ? 0 : -SWEEP / 2 + (SWEEP / (count - 1)) * i);

/**
 * A rotary selector switch: a knurled knob on a brushed faceplate. Drag it round, click it to step on,
 * or use the arrow keys. It snaps into each detent with a small overshoot, the way a spring-loaded switch does.
 */
export function Selector({ labels, value, onChange, label, valueText }: Props) {
  const { play } = useSound();
  const count = labels.length;
  const knob = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; moved: boolean; last: number } | null>(null);
  const [live, setLive] = useState<number | null>(null);

  const step = (to: number) => {
    const v = Math.max(0, Math.min(count - 1, to));
    if (v !== value) { play("detent"); onChange(v); }
  };

  const pointerAngle = (e: PointerEvent) => {
    const r = knob.current!.getBoundingClientRect();
    const a = (Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) * 180) / Math.PI;
    return Math.max(-SWEEP / 2 - 8, Math.min(SWEEP / 2 + 8, a));
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    knob.current?.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, moved: false, last: value };
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 5) return;
    d.moved = true;
    const a = pointerAngle(e);
    setLive(a);
    // Passing the midpoint between two detents clicks the switch over, mid-drag.
    let nearest = 0;
    for (let i = 1; i < count; i++) if (Math.abs(angleOf(i, count) - a) < Math.abs(angleOf(nearest, count) - a)) nearest = i;
    if (nearest !== d.last) { d.last = nearest; play("detent"); onChange(nearest); }
  };
  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    setLive(null);
    if (d && !d.moved) step(value + 1 < count ? value + 1 : 0);
  };
  const onKey = (e: KeyboardEvent) => {
    const map: Record<string, number> = { ArrowRight: value + 1, ArrowUp: value + 1, ArrowLeft: value - 1, ArrowDown: value - 1, Home: 0, End: count - 1 };
    if (e.key in map) { e.preventDefault(); step(map[e.key]); }
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); step(value + 1 < count ? value + 1 : 0); }
  };

  const angle = live ?? angleOf(value, count);

  return (
    <div className="selector">
      <div className="faceplate" aria-hidden="true">
        <span className="plate-screw a" /><span className="plate-screw b" />
        {labels.map((l, i) => {
          const a = (angleOf(i, count) * Math.PI) / 180;
          return (
            <span key={l} className={`mark plex${i === value ? " active" : ""}`} style={{ left: `calc(50% + ${Math.sin(a) * 92}px)`, top: `calc(58% - ${Math.cos(a) * 92}px)` }}>
              <span className="led" />{l}
            </span>
          );
        })}
        {labels.map((l, i) => (
          <span key={`t${l}`} className="tick" style={{ transform: `rotate(${angleOf(i, count)}deg)` }} />
        ))}
      </div>
      <div
        ref={knob}
        className={`knob${live !== null ? " dragging" : ""}`}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={count - 1}
        aria-valuenow={value}
        aria-valuetext={valueText}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={onKey}
      >
        <span className="knob-shadow" />
        {/* The knurled skirt and the pointer turn; the spun-metal cap's shine stays put, because the light doesn't move. */}
        <span className="knob-turn" style={{ transform: `rotate(${angle}deg)` }}><span className="knurl" /></span>
        <span className="cap" />
        <span className="knob-turn" style={{ transform: `rotate(${angle}deg)` }}><span className="pointer" /></span>
        <span className="knob-light" />
      </div>
    </div>
  );
}
