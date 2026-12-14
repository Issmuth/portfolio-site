"use client";

import { useEffect, useRef } from "react";
import { tools } from "@/lib/content";
import { scribbles } from "@/lib/scribbles";
import { useReducedMotion } from "@/lib/useReducedMotion";

const PAPERS = ["#F7E37A", "#F6B3C4", "#A9D8EA", "#C3E59A", "#F9BE78"];
const INKS = ["#1E2A5A", "#1C1B19", "#1E2A5A", "#1C1B19", "#3A2A6A"];
const TILTS = [-3, 2.5, -1.5, 3.5, -2.5, 1.5, -4, 2, -1];

// The note is cut once, along a line hidden under the tape. Above it the paper is stuck down;
// below it the whole sheet folds out toward the viewer in one stiff piece, the way paper does.
type Leaf = { lift: number; gust: number; lean: number; side: number };

function Face({ tool }: { tool: string }) {
  return (
    <>
      <svg className="note-mark" viewBox="0 0 80 70"><g filter="url(#marker)">{scribbles[tool]}</g></svg>
      <span className="note-name hand">{tool}</span>
    </>
  );
}

export function StackNotes() {
  const box = useRef<HTMLUListElement>(null);
  const notes = useRef<(HTMLLIElement | null)[]>([]);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) return;
    const leaves: Leaf[] = tools.map(() => ({ lift: 0, gust: 0, lean: 0, side: 0 }));
    let flaps: (HTMLElement | null)[] = [];
    let last: { x: number; y: number; t: number } | null = null;
    let raf = 0;
    let running = false;

    const measure = () => {
      flaps = notes.current.map((el) => el?.querySelector<HTMLElement>(".flap-paper") ?? null);
    };

    const pose = (i: number) => {
      const l = leaves[i];
      const el = flaps[i];
      if (!el) return;
      el.style.transform = `rotateX(${l.lift.toFixed(2)}deg) skewX(${l.lean.toFixed(2)}deg)`;
      el.style.setProperty("--light", (Math.sin((l.lift * Math.PI) / 180) * 0.22).toFixed(3));
      notes.current[i]?.style.setProperty("--curl", (Math.min(l.lift, 42) / 42).toFixed(3));
    };

    const step = () => {
      let busy = false;
      leaves.forEach((l, i) => {
        // The draft (gust) dies away quickly. The sheet follows it up fast, then eases back
        // against a little air resistance and settles flat, with no spring and no bounce.
        l.gust *= 0.78; l.side *= 0.78;
        l.lift += (l.gust - l.lift) * (l.gust > l.lift ? 0.55 : 0.2);
        l.lean += (l.side - l.lean) * (Math.abs(l.side) > Math.abs(l.lean) ? 0.5 : 0.2);
        const still = l.lift < 0.02 && l.gust < 0.02 && Math.abs(l.lean) < 0.02;
        if (still) { l.lift = 0; l.lean = 0; l.gust = 0; l.side = 0; } else busy = true;
        pose(i);
        // at rest the note is drawn as one whole sheet; the cut pieces only show while it moves
        notes.current[i]?.classList.toggle("moving", !still);
      });
      if (busy) raf = requestAnimationFrame(step); else running = false;
    };

    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      const prev = last;
      last = { x: e.clientX, y: e.clientY, t: now };
      if (!prev || !box.current) return;
      const dt = Math.max(8, now - prev.t);
      const vx = (e.clientX - prev.x) / dt;
      const vy = (e.clientY - prev.y) / dt;
      const speed = Math.min(3, Math.hypot(vx, vy));
      if (speed < 0.05) return;
      const area = box.current.getBoundingClientRect();
      if (e.clientY < area.top - 90 || e.clientY > area.bottom + 90 || e.clientX < area.left - 90 || e.clientX > area.right + 90) return;
      let hit = false;
      notes.current.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height * 0.8; // the loose end catches the draft
        const d = Math.hypot(e.clientX - cx, e.clientY - cy);
        const reach = r.width * 1.15;
        if (d > reach) return;
        const push = (1 - d / reach) * speed;
        leaves[i].gust = Math.min(42, leaves[i].gust + push * 22);
        // the loose end is blown the way the air moves: away from where the draft comes from
        leaves[i].side = Math.max(-6, Math.min(6, leaves[i].side + push * 4 * (vx / (Math.abs(vx) + Math.abs(vy) + 0.001))));
        hit = true;
      });
      if (hit && !running) { measure(); running = true; raf = requestAnimationFrame(step); }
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
            <span className="sr-only">{t}</span>
            <span className="note-sheet" aria-hidden="true">
              <span className="note-flat">
                <span className="strip-face"><Face tool={t} /></span>
              </span>
              <span className="stuck-paper" />
              <span className="flap-paper">
                <span className="strip-face"><Face tool={t} /></span>
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
