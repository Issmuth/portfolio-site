"use client";

import { useEffect, useRef } from "react";
import { tools } from "@/lib/content";
import { scribbles } from "@/lib/scribbles";
import { useReducedMotion } from "@/lib/useReducedMotion";

const PAPERS = ["#F7E37A", "#F6B3C4", "#A9D8EA", "#C3E59A", "#F9BE78"];
const INKS = ["#1E2A5A", "#1C1B19", "#1E2A5A", "#1C1B19", "#3A2A6A"];
const TILTS = [-3, 2.5, -1.5, 3.5, -2.5, 1.5, -4, 2, -1];

type Leaf = { lift: number; vLift: number; sway: number; vSway: number };

// Sticky notes stuck along their top edge. When the cursor passes close by,
// the air it pushes lifts the loose bottom edge, which then settles back on a spring.
export function StackNotes() {
  const box = useRef<HTMLUListElement>(null);
  const notes = useRef<(HTMLLIElement | null)[]>([]);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) return;
    const leaves: Leaf[] = tools.map(() => ({ lift: 0, vLift: 0, sway: 0, vSway: 0 }));
    let last: { x: number; y: number; t: number } | null = null;
    let raf = 0;
    let running = false;

    const step = () => {
      let busy = false;
      leaves.forEach((l, i) => {
        // spring back to rest, lightly damped so the paper wobbles a little
        l.vLift += -l.lift * 0.09; l.vLift *= 0.86; l.lift += l.vLift;
        l.vSway += -l.sway * 0.07; l.vSway *= 0.88; l.sway += l.vSway;
        if (l.lift < 0) { l.lift *= -0.35; l.vLift *= -0.35; } // the paper can't pass through the wall
        if (Math.abs(l.lift) > 0.05 || Math.abs(l.vLift) > 0.05 || Math.abs(l.sway) > 0.05) busy = true;
        const el = notes.current[i];
        if (el) {
          el.style.setProperty("--lift", `${l.lift.toFixed(2)}deg`);
          el.style.setProperty("--sway", `${l.sway.toFixed(2)}deg`);
          el.style.setProperty("--curl", (Math.min(l.lift, 60) / 60).toFixed(3));
        }
      });
      if (busy) raf = requestAnimationFrame(step); else running = false;
    };

    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      const prev = last;
      last = { x: e.clientX, y: e.clientY, t: now };
      if (!prev || !box.current) return;
      const dt = Math.max(8, now - prev.t);
      const vx = (e.clientX - prev.x) / dt; // px per ms
      const vy = (e.clientY - prev.y) / dt;
      const speed = Math.min(3, Math.hypot(vx, vy));
      if (speed < 0.05) return;
      const area = box.current.getBoundingClientRect();
      if (e.clientY < area.top - 80 || e.clientY > area.bottom + 80 || e.clientX < area.left - 80 || e.clientX > area.right + 80) return;
      let hit = false;
      notes.current.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height * 0.75; // the loose end feels the draft most
        const d = Math.hypot(e.clientX - cx, e.clientY - cy);
        const reach = r.width * 1.1;
        if (d > reach) return;
        const push = (1 - d / reach) * speed;
        leaves[i].vLift += push * 5;
        leaves[i].vSway += push * 3 * Math.sign(vx || 1);
        hit = true;
      });
      if (hit && !running) { running = true; raf = requestAnimationFrame(step); }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => { window.removeEventListener("pointermove", onMove); cancelAnimationFrame(raf); };
  }, [reduce]);

  return (
    <div className="stack">
      <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
        <filter id="marker">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="3.2" />
        </filter>
      </svg>
      <h3 className="stack-title hand">Things I build with</h3>
      <ul className="notes" ref={box} aria-label="Tools I use">
        {tools.map((t, i) => (
          <li
            key={t}
            ref={(el) => { notes.current[i] = el; }}
            className="note"
            style={{ ["--tilt" as string]: `${TILTS[i % TILTS.length]}deg`, ["--paper" as string]: PAPERS[i % PAPERS.length], color: INKS[i % INKS.length] }}
          >
            <span className="note-sheet">
              <svg className="note-mark" viewBox="0 0 80 70" aria-hidden="true"><g filter="url(#marker)">{scribbles[t]}</g></svg>
              <span className="note-name hand">{t}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
