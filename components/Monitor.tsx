"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as RPointerEvent, type KeyboardEvent as RKeyboardEvent } from "react";
import { useSound } from "@/lib/sound";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { projects } from "@/lib/content";

/** How far the ball has to roll, in pixels, to step one channel. */
const STEP = 64;
const channels = projects.filter((p) => p.href || p.demo);

function bare(url: string) {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

/**
 * A recessed-bezel CRT monitor that shows one project per channel, and a trackball beside it to change channel.
 * Each channel types out the project's link like a terminal; a project with an embeddable demo shows it live.
 */
export function Monitor() {
  const { play } = useSound();
  const reduce = useReducedMotion();
  const [ch, setCh] = useState(0);
  const [on, setOn] = useState(false);
  const [warming, setWarming] = useState(false);
  const [tuning, setTuning] = useState(false);
  const [typed, setTyped] = useState(0);
  const crtRef = useRef<HTMLDivElement>(null);
  const noiseRef = useRef<HTMLCanvasElement>(null);
  const autoOn = useRef(false);
  const textRef = useRef<HTMLAnchorElement>(null);
  const [more, setMore] = useState(false);
  // Is there more text below the bottom of the screen?
  const measure = useCallback(() => {
    const el = textRef.current;
    setMore(!!el && el.scrollHeight - el.clientHeight - el.scrollTop > 4);
  }, []);
  const scrollScreen = useCallback((dy: number) => {
    const el = textRef.current;
    if (el) el.scrollTop += dy;
  }, []);
  const [spent, setSpent] = useState(false); // it has been on at least once, so switching off may animate

  const p = channels[ch];
  const cmd = `$ open ${bare(p.href ?? p.demo ?? "")}`;

  // The set switches itself on the first time it scrolls into view.
  useEffect(() => {
    const el = crtRef.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !autoOn.current) {
        autoOn.current = true;
        setOn(true);
        setSpent(true);
        setWarming(true);
      }
    }, { threshold: 0.45 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!warming) return;
    const id = window.setTimeout(() => setWarming(false), reduce ? 0 : 700);
    return () => window.clearTimeout(id);
  }, [warming, reduce]);

  // Type the command one character at a time after each change of channel.
  useEffect(() => {
    if (!on || tuning || warming) return;
    if (reduce) { setTyped(cmd.length); return; }
    setTyped(0);
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setTyped(i);
      if (i >= cmd.length) window.clearInterval(id);
    }, 32);
    return () => window.clearInterval(id);
  }, [ch, on, tuning, warming, cmd, reduce]);

  useEffect(() => {
    const el = textRef.current;
    if (el && typed === 0) el.scrollTop = 0;
    measure();
  }, [ch, typed, measure]);
  useEffect(() => {
    const el = textRef.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure, on, tuning, warming]);

  // Snow between channels.
  useEffect(() => {
    const c = noiseRef.current;
    if (!c || !(tuning || warming) || reduce) return;
    const g = c.getContext("2d");
    if (!g) return;
    const img = g.createImageData(c.width, c.height);
    let raf = 0;
    const draw = () => {
      const d = img.data;
      for (let i = 0; i < d.length; i += 4) {
        const v = Math.random() * 255;
        d[i] = v; d[i + 1] = v * 0.92; d[i + 2] = v * 0.78; d[i + 3] = 255;
      }
      g.putImageData(img, 0, 0);
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [tuning, warming, reduce]);

  const tune = useCallback((dir: number) => {
    if (!on) return;
    setCh((c) => (c + dir + channels.length) % channels.length);
    setTuning(true);
    play("static");
  }, [on, play]);

  useEffect(() => {
    if (!tuning) return;
    const id = window.setTimeout(() => setTuning(false), reduce ? 0 : 260);
    return () => window.clearTimeout(id);
  }, [tuning, ch, reduce]);

  const power = () => {
    play("power");
    autoOn.current = true;
    const next = !on;
    setOn(next);
    if (next) { setWarming(true); setSpent(true); }
  };

  const link = p.href ?? p.demo ?? "#";
  const live = on && !tuning && !warming && !!p.demo;

  return (
    <section id="work" className="wrap section">
      <div className="section-head">
        <h2 className="cond">Things I&apos;ve made</h2>
        <span className="plex muted">Roll the trackball to change channel</span>
      </div>
      <div className="desk">
        <div className={`crt${on ? " on" : " off"}${spent ? " spent" : ""}${warming ? " warming" : ""}${tuning ? " tuning" : ""}`} ref={crtRef}>
          <div className="crt-body">
            <div className="bezel">
              <div className="recess">
                <div className="screen">
                  <div className="screen-image">
                    {live && (
                      <iframe className="screen-frame" src={p.demo} title={`${p.name} live demo`} loading="lazy" sandbox="allow-scripts allow-same-origin allow-forms allow-popups" />
                    )}
                    {!live && (
                      <div className="screen-ui courier">
                        <div className="screen-bar top" aria-hidden="true">
                          <span className="bar-tag">ISSMUTH TV</span>
                          <span className="osd">CH {String(ch + 1).padStart(2, "0")}<span className="osd-of"> / {String(channels.length).padStart(2, "0")}</span></span>
                        </div>
                        <a className={`screen-text${more ? " has-more" : ""}`} ref={textRef} onScroll={measure} href={link} target="_blank" rel="noopener noreferrer" tabIndex={on ? 0 : -1} aria-label={`Open ${p.name}`}>
                          <span className="cmd">{cmd.slice(0, typed)}<span className={`caret${typed >= cmd.length ? " blink" : ""}`} /></span>
                          <span className={`reveal${typed >= cmd.length ? " shown" : ""}`}>
                            <span className="tv-name cond">{p.name}</span>
                            <span className="tv-kind">{p.kind.toUpperCase()}{p.stamp ? <span className="tv-award"> ★ {p.stamp.toUpperCase()}</span> : null}</span>
                            <span className="tv-what">{p.what}</span>
                            <span className="tv-stack">[ {p.stack.toUpperCase()} ]</span>
                          </span>
                        </a>
                        <div className="screen-bar bot" aria-hidden="true">
                          {more
                            ? <span className="more">▼ Roll down for more</span>
                            : <span className="bar-hint">◀ ▶ Roll sideways · OPEN to visit</span>}
                        </div>
                      </div>
                    )}
                  </div>
                  <canvas className={`snow${tuning || warming ? " show" : ""}`} ref={noiseRef} width={160} height={120} aria-hidden="true" />
                  <span className="scan" aria-hidden="true" />
                  <span className="glass" aria-hidden="true" />
                </div>
              </div>
            </div>
            <div className="crt-foot">
              <span className="crt-badge cond">Issmuth <small className="plex">Model 26 · Colour monitor</small></span>
              <span className="crt-ch plex" aria-live="polite">{on ? `CH ${String(ch + 1).padStart(2, "0")}` : "--"}</span>
              <button type="button" className="power" aria-pressed={on} aria-label="Monitor power" onClick={power}>
                <span className="power-cap plex">I/O</span>
              </button>
              <span className="power-led" aria-hidden="true" />
            </div>
          </div>
          <div className="crt-neck" aria-hidden="true" />
          <div className="crt-base" aria-hidden="true" />
        </div>
        <Trackball onStep={tune} onScroll={scrollScreen} link={link} name={p.name} />
      </div>
    </section>
  );
}

type V3 = [number, number, number];
type Mat = [number, number, number, number, number, number, number, number, number];

/** Speckles on the ball, as points on a unit sphere with a size and a shade. Same every load. */
function makeSpeckles(): { p: V3; r: number; c: string }[] {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const out: { p: V3; r: number; c: string }[] = [];
  const n = 150, ga = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n + (rnd() - 0.5) * 0.02;
    const rr = Math.sqrt(Math.max(0, 1 - y * y));
    const a = i * ga + rnd() * 0.6;
    const big = rnd() < 0.18;
    out.push({
      p: [Math.cos(a) * rr, y, Math.sin(a) * rr],
      r: big ? 0.07 + rnd() * 0.04 : 0.025 + rnd() * 0.03,
      c: rnd() < 0.72 ? "rgba(92, 22, 8, .85)" : "rgba(255, 196, 150, .55)",
    });
  }
  return out;
}
const SPECKLES = makeSpeckles();

const mul = (a: Mat, b: Mat): Mat => [
  a[0] * b[0] + a[1] * b[3] + a[2] * b[6], a[0] * b[1] + a[1] * b[4] + a[2] * b[7], a[0] * b[2] + a[1] * b[5] + a[2] * b[8],
  a[3] * b[0] + a[4] * b[3] + a[5] * b[6], a[3] * b[1] + a[4] * b[4] + a[5] * b[7], a[3] * b[2] + a[4] * b[5] + a[5] * b[8],
  a[6] * b[0] + a[7] * b[3] + a[8] * b[6], a[6] * b[1] + a[7] * b[4] + a[8] * b[7], a[6] * b[2] + a[7] * b[5] + a[8] * b[8],
];

/** Canvas layout: the ball sits in a socket whose front rim hides its lower edge. */
const TBW = 170, TBH = 156, BR = 58, BCX = TBW / 2, BCY = 72;
const RIM = { cx: BCX, cy: BCY + 6, rx: BR + 7, ry: 38 };

function Trackball({ onStep, onScroll, link, name }: { onStep: (dir: number) => void; onScroll: (dy: number) => void; link: string; name: string }) {
  const { play } = useSound();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const st = useRef({ m: [1, 0, 0, 0, 1, 0, 0, 0, 1] as Mat, acc: 0, vx: 0, vy: 0, dragging: false, lx: 0, ly: 0, lt: 0, raf: 0 });
  const stepRef = useRef(onStep);
  useEffect(() => { stepRef.current = onStep; }, [onStep]);
  const scrollRef = useRef(onScroll);
  useEffect(() => { scrollRef.current = onScroll; }, [onScroll]);

  const paint = useCallback(() => {
    const cv = canvasRef.current;
    const g = cv?.getContext("2d");
    if (!cv || !g) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(TBW * dpr)) { cv.width = Math.round(TBW * dpr); cv.height = Math.round(TBH * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, TBW, TBH);
    const { cx, cy, rx, ry } = RIM;

    // the socket: a dark well with the back of its rim showing either side of the ball
    const well = g.createRadialGradient(cx, cy - 6, 4, cx, cy, rx);
    well.addColorStop(0, "#000"); well.addColorStop(0.8, "#0E0D0B"); well.addColorStop(1, "#262420");
    g.fillStyle = well;
    g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill();

    // the ball, cut off where the front of the rim passes in front of it
    g.save();
    g.beginPath(); g.rect(0, 0, TBW, cy); g.ellipse(cx, cy, rx - 2, ry - 2, 0, 0, Math.PI * 2); g.clip();
    g.save();
    g.beginPath(); g.arc(BCX, BCY, BR, 0, Math.PI * 2); g.clip();
    const base = g.createRadialGradient(BCX - BR * 0.3, BCY - BR * 0.35, BR * 0.1, BCX, BCY, BR * 1.05);
    base.addColorStop(0, "#F27A4C"); base.addColorStop(0.55, "#D24F2B"); base.addColorStop(1, "#6E1A08");
    g.fillStyle = base; g.fillRect(BCX - BR, BCY - BR, BR * 2, BR * 2);
    const m = st.current.m;
    for (const s of SPECKLES) {
      const [x0, y0, z0] = s.p;
      const x = m[0] * x0 + m[1] * y0 + m[2] * z0, y = m[3] * x0 + m[4] * y0 + m[5] * z0, z = m[6] * x0 + m[7] * y0 + m[8] * z0;
      if (z <= 0.02) continue;
      g.globalAlpha = Math.min(1, z * 2.6);
      g.fillStyle = s.c;
      g.beginPath();
      // a spot on a sphere looks squashed toward the edge, along the line to the centre
      g.ellipse(BCX + x * BR, BCY + y * BR, Math.max(0.3, s.r * BR * z), s.r * BR, Math.atan2(y, x), 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
    // light: soft falloff toward the edge, a sharp window reflection, and the warm bounce from the housing below
    const dark = g.createRadialGradient(BCX - BR * 0.25, BCY - BR * 0.3, BR * 0.2, BCX, BCY, BR);
    dark.addColorStop(0, "rgba(0,0,0,0)"); dark.addColorStop(0.75, "rgba(40,6,0,.25)"); dark.addColorStop(1, "rgba(20,2,0,.7)");
    g.fillStyle = dark; g.fillRect(BCX - BR, BCY - BR, BR * 2, BR * 2);
    const bounce = g.createRadialGradient(BCX + BR * 0.1, BCY + BR * 0.95, 0, BCX, BCY + BR * 0.9, BR * 0.7);
    bounce.addColorStop(0, "rgba(255, 220, 180, .28)"); bounce.addColorStop(1, "rgba(255, 220, 180, 0)");
    g.fillStyle = bounce; g.fillRect(BCX - BR, BCY - BR, BR * 2, BR * 2);
    const sheen = g.createRadialGradient(BCX - BR * 0.38, BCY - BR * 0.42, 0, BCX - BR * 0.3, BCY - BR * 0.35, BR * 0.55);
    sheen.addColorStop(0, "rgba(255,255,255,.55)"); sheen.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = sheen; g.fillRect(BCX - BR, BCY - BR, BR * 2, BR * 2);
    g.fillStyle = "rgba(255,255,255,.85)";
    g.beginPath(); g.ellipse(BCX - BR * 0.4, BCY - BR * 0.5, BR * 0.16, BR * 0.08, -0.6, 0, Math.PI * 2); g.fill();
    g.restore();
    // the rim's shadow falling on the ball just above it
    g.strokeStyle = "rgba(0, 0, 0, .45)"; g.lineWidth = 7;
    if ("filter" in g) g.filter = "blur(3px)";
    g.beginPath(); g.ellipse(cx, cy - 3, rx - 1, ry - 1, 0, 0.15, Math.PI - 0.15); g.stroke();
    if ("filter" in g) g.filter = "none";
    g.restore();

    // the front of the rim: a moulded lip with a lit top edge
    g.lineCap = "round";
    g.strokeStyle = "#1A1916"; g.lineWidth = 6;
    g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI); g.stroke();
    g.strokeStyle = "rgba(255, 255, 255, .28)"; g.lineWidth = 1.2;
    g.beginPath(); g.ellipse(cx, cy - 2.5, rx - 1, ry - 1, 0, 0.1, Math.PI - 0.1); g.stroke();
    g.strokeStyle = "rgba(255, 255, 255, .45)"; g.lineWidth = 1;
    g.beginPath(); g.ellipse(cx, cy + 3.5, rx + 2, ry + 2, 0, 0.2, Math.PI - 0.2); g.stroke();
  }, []);

  useEffect(() => { paint(); }, [paint]);

  const roll = useCallback((dx: number, dy: number) => {
    const s = st.current;
    // turn the ball so the spot under the finger moves with the finger
    const a = dx / BR, b = dy / BR;
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
    const ry: Mat = [ca, 0, sa, 0, 1, 0, -sa, 0, ca];
    const rx: Mat = [1, 0, 0, 0, cb, sb, 0, -sb, cb];
    s.m = mul(rx, mul(ry, s.m));
    paint();
    s.acc += dx;
    if (dy) scrollRef.current(dy * 1.4);
    while (s.acc >= STEP) { s.acc -= STEP; stepRef.current(1); }
    while (s.acc <= -STEP) { s.acc += STEP; stepRef.current(-1); }
  }, [paint]);

  // After a flick the ball keeps turning on its bearings and slows down.
  const coast = useCallback(() => {
    const s = st.current;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const f = Math.exp(-3.8 * dt);
      s.vx *= f; s.vy *= f;
      roll(s.vx * dt, s.vy * dt);
      if (Math.hypot(s.vx, s.vy) > 15 && !s.dragging) s.raf = requestAnimationFrame(tick);
      else s.raf = 0;
    };
    s.raf = requestAnimationFrame(tick);
  }, [roll]);

  useEffect(() => () => cancelAnimationFrame(st.current.raf), []);

  const down = (e: RPointerEvent<HTMLCanvasElement>) => {
    const s = st.current;
    cancelAnimationFrame(s.raf);
    s.dragging = true; s.lx = e.clientX; s.ly = e.clientY; s.lt = performance.now(); s.vx = 0; s.vy = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: RPointerEvent<HTMLCanvasElement>) => {
    const s = st.current;
    if (!s.dragging) return;
    const now = performance.now();
    const dx = e.clientX - s.lx, dy = e.clientY - s.ly, dt = Math.max(1, now - s.lt) / 1000;
    s.vx = s.vx * 0.5 + (dx / dt) * 0.5; s.vy = s.vy * 0.5 + (dy / dt) * 0.5;
    s.lx = e.clientX; s.ly = e.clientY; s.lt = now;
    roll(dx, dy);
  };
  const up = () => {
    const s = st.current;
    if (!s.dragging) return;
    s.dragging = false;
    if (performance.now() - s.lt > 80) { s.vx = 0; s.vy = 0; }
    s.vx = Math.max(-1600, Math.min(1600, s.vx)); s.vy = Math.max(-1600, Math.min(1600, s.vy));
    if (Math.hypot(s.vx, s.vy) > 15) coast();
  };
  const key = (e: RKeyboardEvent<HTMLCanvasElement>) => {
    if (e.key === "ArrowRight") { e.preventDefault(); st.current.acc = 0; roll(STEP, 0); }
    if (e.key === "ArrowLeft") { e.preventDefault(); st.current.acc = 0; roll(-STEP, 0); }
    if (e.key === "ArrowDown") { e.preventDefault(); roll(0, 30); }
    if (e.key === "ArrowUp") { e.preventDefault(); roll(0, -30); }
  };

  return (
    <div className="trackball">
      <span className="tb-desk-shadow" aria-hidden="true" />
      <span className="tb-wall" aria-hidden="true"><span className="tb-brand cond">Issmuth</span><span className="tb-led" /></span>
      <div className="tb-deck">
      <a className="tb-btn left" href={link} target="_blank" rel="noopener noreferrer" onPointerDown={() => play("key")} aria-label={`Open ${name}`}>
        <span className="tb-btn-face"><span className="tb-engrave plex">Open</span></span>
      </a>
      <button type="button" className="tb-btn right" onPointerDown={() => play("key")} onClick={() => onStep(1)} aria-label="Next channel">
        <span className="tb-btn-face"><span className="tb-engrave plex">Next</span></span>
      </button>
      </div>
      <canvas
        ref={canvasRef}
        className="tb-ball"
        style={{ width: TBW, height: TBH }}
        role="slider"
        tabIndex={0}
        aria-label="Trackball. Left and right change channel, up and down scroll the screen"
        aria-valuemin={1}
        aria-valuemax={channels.length}
        aria-valuenow={1 + channels.findIndex((c) => c.name === name)}
        aria-valuetext={name}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
      />
    </div>
  );
}
