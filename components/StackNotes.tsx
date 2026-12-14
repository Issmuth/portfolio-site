"use client";

import { useEffect, useRef } from "react";
import { tools } from "@/lib/content";
import { scribbles } from "@/lib/scribbles";
import { useReducedMotion } from "@/lib/useReducedMotion";

const PAPERS = ["#F7E37A", "#F6B3C4", "#A9D8EA", "#C3E59A", "#F9BE78"];
const INKS = ["#1E2A5A", "#1C1B19", "#1E2A5A", "#1C1B19", "#3A2A6A"];
const TILTS = [-3, 2.5, -1.5, 3.5, -2.5, 1.5, -4, 2, -1];

const MARKER_FILTER =
  '<filter id="marker"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" /><feDisplacementMap in="SourceGraphic" scale="3.2" /></filter>';

/*
  How a note moves.
  The top edge is pinned under the tape (u = 0) and the bottom edge is free (u = 1).
  The sheet's displacement out of the wall is
    d(u, t) = u^1.75 * [ lift(t) + flutter(t) * ( sin(wt - ku) + 0.35 sin(2.1wt - 2.1ku + 1.3) ) ]
  so ripples start at the tape and travel to the tip, with a second, faster harmonic on top.
  lift(t) and the sideways lean are underdamped springs kicked by each gust, so they overshoot a
  little and die away fast; flutter(t) decays on its own. The tilt of each part of the sheet follows
  the slope of the wave at that point.
  A moving note is drawn on a canvas as thin rows of one picture of the note, so it stays one sheet.
*/
const PIN = 6;          // px under the tape that never move
const ROWS = 44;        // rows the sheet is drawn in
const FLUTTER_HZ = 5.5; // primary flutter
const HARMONIC = 2.1;   // secondary flutter, as a multiple of the primary
const WAVE_K = 2 * Math.PI * 0.85; // phase delay along the sheet (radians per sheet length)
const SPRING_HZ = 2.4; // slow enough that the sheet is carried up, not just tapped
const ZETA = 0.42;      // on the way up: underdamped, so a gust carries it a touch past where it would stop
const ZETA_DOWN = 1.8;  // on the way down: the air under the sheet holds it back, so it drifts down like a feather
const VIEW = 380;       // viewer distance for perspective, px
const MARGIN = 40;      // room around the note on the canvas

type Leaf = { lift: number; vLift: number; side: number; vSide: number; flutter: number; phase: number };
type Paint = { tex: HTMLCanvasElement; w: number; h: number; dpr: number };

function Face({ tool }: { tool: string }) {
  return (
    <>
      <span className="note-mark"><svg viewBox="0 0 80 70"><g filter="url(#marker)">{scribbles[tool]}</g></svg></span>
      <span className="note-name hand">{tool}</span>
    </>
  );
}

// Take one picture of the resting note (paper, drawing and handwriting) to bend while it moves.
async function paintNote(li: HTMLLIElement, paper: string, ink: string): Promise<Paint | null> {
  const w = li.offsetWidth, h = li.offsetHeight;
  const face = li.querySelector<HTMLElement>(".note-flat .strip-face");
  const markBox = face?.querySelector<HTMLElement>(".note-mark");
  const svg = markBox?.querySelector("svg");
  const name = face?.querySelector<HTMLElement>(".note-name");
  if (!w || !h || !face || !markBox || !svg || !name) return null;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const tex = document.createElement("canvas");
  tex.width = Math.round(w * dpr); tex.height = Math.round(h * dpr);
  const c = tex.getContext("2d");
  if (!c) return null;
  c.scale(dpr, dpr);

  c.beginPath();
  c.roundRect(0, 0, w, h, [1, 1, 2, { x: 14, y: 6 }]);
  c.fillStyle = paper; c.fill();
  const g = c.createLinearGradient(0, 0, 0, h * 0.16);
  g.addColorStop(0, "rgba(0,0,0,.05)"); g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g; c.fill();
  c.fillStyle = "rgba(0,0,0,.06)"; c.fillRect(14, h - 1, w - 16, 1);

  const mw = markBox.offsetWidth, mh = markBox.offsetHeight;
  const src = `<svg xmlns="http://www.w3.org/2000/svg" width="${mw}" height="${mh}" viewBox="0 0 80 70" style="color:${ink}" overflow="visible"><defs>${MARKER_FILTER}</defs>${svg.innerHTML}</svg>`;
  const img = new Image();
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(src);
  try { await img.decode(); c.drawImage(img, markBox.offsetLeft, markBox.offsetTop, mw, mh); } catch { /* the drawing is optional */ }

  c.save();
  c.translate(name.offsetLeft + name.offsetWidth / 2, name.offsetTop + name.offsetHeight / 2);
  c.rotate((-2 * Math.PI) / 180);
  c.font = `700 ${getComputedStyle(name).fontSize} Caveat, cursive`;
  c.fillStyle = ink; c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText(name.textContent ?? "", 0, 1);
  c.restore();
  return { tex, w, h, dpr };
}

export function StackNotes() {
  const box = useRef<HTMLUListElement>(null);
  const notes = useRef<(HTMLLIElement | null)[]>([]);
  const canvases = useRef<(HTMLCanvasElement | null)[]>([]);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) return;
    const leaves: Leaf[] = tools.map((_, i) => ({ lift: 0, vLift: 0, side: 0, vSide: 0, flutter: 0, phase: i * 1.7 }));
    let paints: (Paint | null)[] = tools.map(() => null);
    let alive = true;
    let last: { x: number; y: number; t: number } | null = null;
    let raf = 0, running = false, prevT = 0;
    const K = (2 * Math.PI * SPRING_HZ) ** 2;
    const C = 2 * ZETA * Math.sqrt(K);
    const C_DOWN = 2 * ZETA_DOWN * Math.sqrt(K);

    const repaint = async () => {
      await document.fonts.ready;
      const next = await Promise.all(notes.current.map((li, i) => (li ? paintNote(li, PAPERS[i % PAPERS.length], INKS[i % INKS.length]) : null)));
      if (!alive) return;
      paints = next;
      canvases.current.forEach((cv, i) => {
        const p = paints[i];
        if (!cv || !p) return;
        cv.width = Math.round((p.w + MARGIN * 2) * p.dpr);
        cv.height = Math.round((p.h + MARGIN * 2) * p.dpr);
        cv.style.width = `${p.w + MARGIN * 2}px`;
        cv.style.height = `${p.h + MARGIN * 2}px`;
      });
    };
    repaint();
    const ro = new ResizeObserver(() => { repaint(); });
    if (box.current) ro.observe(box.current);

    const draw = (i: number, t: number) => {
      const p = paints[i], cv = canvases.current[i], l = leaves[i];
      if (!p || !cv) return;
      const c = cv.getContext("2d");
      if (!c) return;
      const { w, h, dpr, tex } = p;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, cv.width, cv.height);

      const L = h - PIN;                // free length of the sheet
      const lift = Math.max(0, l.lift); // the wall stops it going backwards
      const wt = 2 * Math.PI * FLUTTER_HZ * t + l.phase;
      const disp = (u: number) => {
        const fall = Math.pow(u, 1.75);
        const wave = Math.sin(wt - WAVE_K * u) + 0.35 * Math.sin(HARMONIC * wt - HARMONIC * WAVE_K * u + 1.3);
        // the lift bends the whole free sheet out from the tape, so its bottom edge rises visibly;
        // the flutter ripples on top of that, strongest toward the tip
        return Math.max(0, lift * 0.95 * L * Math.pow(u, 1.3) + l.flutter * 0.07 * L * fall * wave);
      };
      const sway = (u: number) => {
        const fall = Math.pow(u, 1.75);
        return fall * (l.side * 0.12 * w + l.flutter * Math.sign(l.side || 1) * 0.012 * w * Math.cos(wt - WAVE_K * u));
      };

      // Walk down the sheet keeping its length: each row's angle comes from the wave's slope there.
      // Eye level is just below the note, so a part of the sheet that comes out toward the viewer
      // also rises on screen: the lifted bottom edge visibly goes up.
      const ox = MARGIN + w / 2, eyeY = h * 1.15;
      const pts: { x: number; y: number; z: number; slope: number; tilt: number }[] = [];
      let y = PIN, z = 0, prevD = 0, prevS = 0;
      pts.push({ x: 0, y: 0, z: 0, slope: 0, tilt: 0 });
      pts.push({ x: 0, y: PIN, z: 0, slope: 0, tilt: 0 });
      for (let r = 1; r <= ROWS; r++) {
        const u = r / ROWS, ds = L / ROWS;
        const d = disp(u), s = sway(u);
        const theta = Math.atan2(d - prevD, ds);
        y += ds * Math.cos(theta);
        z += ds * Math.sin(theta);
        pts.push({ x: s, y, z, slope: theta, tilt: Math.atan2(s - prevS, ds) * 0.7 });
        prevD = d; prevS = s;
      }
      const proj = (q: { x: number; y: number; z: number }) => {
        const f = VIEW / (VIEW - q.z);
        return { x: ox + q.x * f, y: MARGIN + eyeY + (q.y - eyeY) * f, f };
      };

      for (let r = 0; r < pts.length - 1; r++) {
        const a = pts[r], b = pts[r + 1];
        const sy = r === 0 ? 0 : PIN + ((r - 1) / ROWS) * L;
        const sh = r === 0 ? PIN : L / ROWS;
        const pa = proj(a), pb = proj(b);
        const rowH = Math.max(0.01, pb.y - pa.y);
        const f = (pa.f + pb.f) / 2;
        c.setTransform(dpr, 0, 0, dpr, pa.x * dpr, pa.y * dpr);
        c.rotate(b.tilt);
        // draw a little past the row's own height; the next row paints over it, so no gap can open
        c.drawImage(tex, 0, sy * dpr, w * dpr, Math.min(sh + 1.5, h - sy) * dpr, (-w * f) / 2, 0, w * f, rowH + 1.5 * (rowH / sh));
        // light from above: a part of the sheet turned up catches it, a part turned down goes darker
        const shade = Math.sin(b.slope);
        if (Math.abs(shade) > 0.01) {
          c.globalCompositeOperation = "source-atop";
          c.fillStyle = shade > 0 ? `rgba(255,255,255,${(shade * 0.3).toFixed(3)})` : `rgba(0,0,0,${(-shade * 0.22).toFixed(3)})`;
          c.fillRect((-w * f) / 2, 0, w * f, rowH + 0.5);
          c.globalCompositeOperation = "source-over";
        }
      }
      notes.current[i]?.style.setProperty("--curl", Math.min(1, lift + l.flutter * 0.25).toFixed(3));
    };

    const step = (now: number) => {
      const dt = Math.min(0.04, Math.max(0.001, (now - (prevT || now)) / 1000 || 0.016));
      prevT = now;
      const t = now / 1000;
      let busy = false;
      leaves.forEach((l, i) => {
        // underdamped springs back to rest
        // rising, the paper is pushed up quickly; falling, air drag dominates and it floats back down
        l.vLift += (-K * l.lift - (l.vLift > 0 ? C : C_DOWN) * l.vLift) * dt; l.lift += l.vLift * dt;
        if (l.lift < 0) { l.lift = 0; l.vLift = 0; } // it comes to rest against the wall without a tap
        if (l.lift > 1) { l.lift = 1; l.vLift = Math.min(0, l.vLift); }
        const returning = l.side * l.vSide < 0; // swinging back toward centre
        l.vSide += (-K * l.side - (returning ? C_DOWN : C) * l.vSide) * dt; l.side += l.vSide * dt;
        l.flutter *= Math.exp(-(l.vLift < 0 ? 2.6 : 4.2) * dt); // keeps a soft ripple as it drifts down
        const still = Math.abs(l.lift) < 0.002 && Math.abs(l.vLift) < 0.02 && Math.abs(l.side) < 0.002 && Math.abs(l.vSide) < 0.02 && l.flutter < 0.01;
        if (still) Object.assign(l, { lift: 0, vLift: 0, side: 0, vSide: 0, flutter: 0 });
        else { busy = true; draw(i, t); }
        notes.current[i]?.classList.toggle("moving", !still && !!paints[i]);
      });
      if (busy) raf = requestAnimationFrame(step); else { running = false; prevT = 0; }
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
        if (!el || !paints[i]) return;
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height * 0.8; // the loose end catches the draft
        const d = Math.hypot(e.clientX - cx, e.clientY - cy);
        const reach = r.width * 1.15;
        if (d > reach) return;
        const push = (1 - d / reach) * speed;
        const l = leaves[i];
        l.vLift = Math.min(14, l.vLift + push * 9);
        l.vSide = Math.max(-6, Math.min(6, l.vSide + push * 3 * (vx / (Math.abs(vx) + Math.abs(vy) + 0.001))));
        l.flutter = Math.min(1, l.flutter + push * 0.3);
        hit = true;
      });
      if (hit && !running) { running = true; raf = requestAnimationFrame(step); }
    };

    // A finger has no hover, so a tap near the notes is a small puff of air that blows them away from it.
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      last = null;
      let hit = false;
      notes.current.forEach((el, i) => {
        if (!el || !paints[i]) return;
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height * 0.6;
        const d = Math.hypot(e.clientX - cx, e.clientY - cy);
        const reach = r.width * 1.4;
        if (d > reach) return;
        const push = (1 - d / reach) * 1.5;
        const l = leaves[i];
        l.vLift = Math.min(14, l.vLift + push * 9);
        l.vSide = Math.max(-6, Math.min(6, l.vSide + push * 2.2 * Math.sign(cx - e.clientX || 1)));
        l.flutter = Math.min(1, l.flutter + push * 0.3);
        hit = true;
      });
      if (hit && !running) { running = true; raf = requestAnimationFrame(step); }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    return () => { alive = false; ro.disconnect(); window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerdown", onDown); cancelAnimationFrame(raf); };
  }, [reduce]);

  return (
    <div className="stack">
      <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }} dangerouslySetInnerHTML={{ __html: MARKER_FILTER }} />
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
              <canvas className="note-canvas" ref={(el) => { canvases.current[i] = el; }} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
