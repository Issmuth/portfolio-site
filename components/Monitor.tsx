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
    <section id="monitor" className="wrap section">
      <div className="section-head">
        <h2 className="cond">On the monitor</h2>
        <span className="plex muted">Roll the trackball to change channel</span>
      </div>
      <div className="desk">
        <div className={`crt${on ? " on" : " off"}${spent ? " spent" : ""}${warming ? " warming" : ""}${tuning ? " tuning" : ""}`} ref={crtRef}>
          <div className="crt-body">
            <div className="crt-vents top" aria-hidden="true">{Array.from({ length: 22 }, (_, i) => <span key={i} />)}</div>
            <div className="bezel">
              <div className="recess">
                <div className="screen">
                  <div className="screen-image">
                    {live && (
                      <iframe className="screen-frame" src={p.demo} title={`${p.name} live demo`} loading="lazy" sandbox="allow-scripts allow-same-origin allow-forms allow-popups" />
                    )}
                    {!live && (
                      <a className="screen-text courier" href={link} target="_blank" rel="noopener noreferrer" tabIndex={on ? 0 : -1} aria-label={`Open ${p.name}`}>
                        <span className="osd">CH {String(ch + 1).padStart(2, "0")}<span className="osd-of"> / {String(channels.length).padStart(2, "0")}</span></span>
                        <span className="cmd">{cmd.slice(0, typed)}<span className={`caret${typed >= cmd.length ? " blink" : ""}`} /></span>
                        <span className={`reveal${typed >= cmd.length ? " shown" : ""}`}>
                          <span className="tv-name cond">{p.name}</span>
                          <span className="tv-what">{p.what}</span>
                          <span className="tv-stack">[ {p.stack.toUpperCase()} ]</span>
                          <span className="tv-hint">&gt; Click the screen or press OPEN</span>
                        </span>
                      </a>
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
              <div className="crt-vents side" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <span key={i} />)}</div>
              <button type="button" className="power" aria-pressed={on} aria-label="Monitor power" onClick={power}>
                <span className="power-cap plex">I/O</span>
              </button>
              <span className="power-led" aria-hidden="true" />
            </div>
          </div>
          <div className="crt-neck" aria-hidden="true" />
          <div className="crt-base" aria-hidden="true" />
        </div>
        <Trackball onStep={tune} link={link} name={p.name} />
      </div>
    </section>
  );
}

function Trackball({ onStep, link, name }: { onStep: (dir: number) => void; link: string; name: string }) {
  const { play } = useSound();
  const skinRef = useRef<HTMLSpanElement>(null);
  const st = useRef({ x: 0, y: 0, acc: 0, vx: 0, vy: 0, dragging: false, lx: 0, ly: 0, lt: 0, raf: 0 });
  const stepRef = useRef(onStep);
  useEffect(() => { stepRef.current = onStep; }, [onStep]);

  const roll = useCallback((dx: number, dy: number) => {
    const s = st.current;
    s.x += dx; s.y += dy;
    if (skinRef.current) skinRef.current.style.backgroundPosition = `${s.x * 0.6}px ${s.y * 0.6}px, ${s.x * 0.6 + 7}px ${s.y * 0.6 + 9}px, 0 0`;
    s.acc += dx + dy;
    while (s.acc >= STEP) { s.acc -= STEP; stepRef.current(1); }
    while (s.acc <= -STEP) { s.acc += STEP; stepRef.current(-1); }
  }, []);

  // After a flick the ball keeps rolling on its bearings and slows down.
  const coast = useCallback(() => {
    const s = st.current;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const f = Math.exp(-4.5 * dt);
      s.vx *= f; s.vy *= f;
      roll(s.vx * dt, s.vy * dt);
      if (Math.hypot(s.vx, s.vy) > 20 && !s.dragging) s.raf = requestAnimationFrame(tick);
      else s.raf = 0;
    };
    s.raf = requestAnimationFrame(tick);
  }, [roll]);

  useEffect(() => () => cancelAnimationFrame(st.current.raf), []);

  const down = (e: RPointerEvent<HTMLSpanElement>) => {
    const s = st.current;
    cancelAnimationFrame(s.raf);
    s.dragging = true; s.lx = e.clientX; s.ly = e.clientY; s.lt = performance.now(); s.vx = 0; s.vy = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: RPointerEvent<HTMLSpanElement>) => {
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
    if (Math.hypot(s.vx, s.vy) > 20) coast();
  };
  const key = (e: RKeyboardEvent<HTMLSpanElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); roll(STEP, 0); st.current.acc = 0; }
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); roll(-STEP, 0); st.current.acc = 0; }
  };

  return (
    <div className="trackball">
      <a className="tb-btn left" href={link} target="_blank" rel="noopener noreferrer" onPointerDown={() => play("key")} aria-label={`Open ${name}`}>
        <span className="plex">Open</span>
      </a>
      <button type="button" className="tb-btn right" onPointerDown={() => play("key")} onClick={() => onStep(1)} aria-label="Next channel">
        <span className="plex">Next</span>
      </button>
      <span className="tb-ring" aria-hidden="true" />
      <span
        className="tb-ball"
        role="slider"
        tabIndex={0}
        aria-label="Trackball. Use the arrow keys to change channel"
        aria-valuemin={1}
        aria-valuemax={channels.length}
        aria-valuenow={1 + channels.findIndex((c) => c.name === name)}
        aria-valuetext={name}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
      >
        <span className="tb-skin" ref={skinRef} />
        <span className="tb-shade" />
      </span>
      <span className="tb-badge plex" aria-hidden="true">Trackball</span>
    </div>
  );
}
