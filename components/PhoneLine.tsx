"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useSound } from "@/lib/sound";
import { useReducedMotion } from "@/lib/useReducedMotion";

/** Handset size in CSS pixels; the cord leaves from the middle of its bottom end. */
const HW = 58, HH = 184;
/** The handset seen from the back, as it hangs on the wall: two domed bells joined by a waisted handle. */
const HANDSET = "M29 2 C44 2 54 8 55 20 C56 32 48 42 41 52 C38 57 38 62 38 70 C37 84 37 100 38 114 C38 122 38 127 41 132 C48 142 56 150 55 164 C54 176 44 182 29 182 C14 182 4 176 3 164 C2 150 10 142 17 132 C20 127 20 122 20 114 C21 100 21 84 20 70 C20 62 20 57 17 52 C10 42 2 32 3 20 C4 8 14 2 29 2 Z";
const HIGHLIGHT = "M10 13 C7 22 9 32 17 44 C21 50 23 58 23 70 C22.5 88 22.5 100 23 114 C23 124 21 132 16 140 C10 148 7 156 8 166";
const RIM = "M51 30 C49 38 44 46 37 55 C35 62 35 70 35 80 M35 104 C35 116 35 124 38 132 C44 140 50 148 51 158";

/** Room around the rig that the cord and handset may swing into. */
const M = 220;
const TURNS = 24, COIL_R = 6.5;

type Vec = { x: number; y: number };

/**
 * A wall-phone handset on a coiled cord that runs into the LINE jack on the contact panel.
 * Pick it up and pull: the coils spread out, and when you let go the cord springs it back to its cradle.
 */
export function PhoneLine({ rigRef, panelRef }: { rigRef: RefObject<HTMLDivElement | null>; panelRef: RefObject<HTMLDivElement | null> }) {
  const { play } = useSound();
  const reduce = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handRef = useRef<HTMLDivElement>(null);
  const cradleRef = useRef<HTMLDivElement>(null);
  const playRef = useRef(play);
  useEffect(() => { playRef.current = play; }, [play]);
  const reduceRef = useRef(reduce);
  useEffect(() => { reduceRef.current = reduce; }, [reduce]);

  useEffect(() => {
    const rig = rigRef.current, panel = panelRef.current, canvas = canvasRef.current, hand = handRef.current, cradle = cradleRef.current;
    if (!rig || !panel || !canvas || !hand || !cradle) return;
    const g = canvas.getContext("2d");
    if (!g) return;

    const s = {
      jack: { x: 0, y: 0 } as Vec, rest: { x: 0, y: 0 } as Vec,
      p: { x: 0, y: 0 } as Vec, v: { x: 0, y: 0 } as Vec,
      c: { x: 0, y: 0 } as Vec, cv: { x: 0, y: 0 } as Vec,
      slack: 0, w: 0, h: 0, dragging: false, grab: { x: 0, y: 0 } as Vec, away: false, raf: 0, last: 0,
    };

    const layout = () => {
      const r = rig.getBoundingClientRect(), pr = panel.getBoundingClientRect();
      const px = pr.left - r.left, py = pr.top - r.top;
      const side = r.width - (px + pr.width) > HW + 120;
      rig.classList.toggle("below", !side);
      // The cord leaves from the end of the plug that sits in the LINE jack.
      const plug = panel.querySelector(".plug")?.getBoundingClientRect();
      s.jack = plug
        ? { x: plug.right - r.left - 2, y: plug.top + plug.height / 2 - r.top }
        : { x: px + pr.width, y: py + pr.height - 34 };
      s.rest = side
        ? { x: px + pr.width + 76, y: py + 6 }
        : { x: px + pr.width - HW - 30, y: py + pr.height + 34 };
      cradle.style.transform = `translate(${s.rest.x - 8}px, ${s.rest.y - 10}px)`;
      const end = { x: s.rest.x + HW / 2, y: s.rest.y + HH };
      s.slack = Math.hypot(end.x - s.jack.x, end.y - s.jack.y) + 110;
      if (!s.dragging) { s.p = { ...s.rest }; s.v = { x: 0, y: 0 }; }
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      s.w = r.width + 2 * M; s.h = r.height + 2 * M;
      canvas.width = Math.round(s.w * dpr); canvas.height = Math.round(s.h * dpr);
      canvas.style.width = `${s.w}px`; canvas.style.height = `${s.h}px`;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      s.c = target(); s.cv = { x: 0, y: 0 };
      // Leave room under the panel for the cord to hang in its loop.
      const low = Math.max(s.jack.y, end.y), dip = (s.c.y - low) / 2;
      rig.style.minHeight = `${Math.ceil(Math.max(py + pr.height, low + dip + COIL_R + 24, end.y + 12))}px`;
      draw();
    };

    const endPt = (): Vec => ({ x: s.p.x + HW / 2, y: s.p.y + HH - 2 });

    // Where the middle of the cord wants to hang: it sags by however much slack is left.
    const target = (): Vec => {
      const a = s.jack, b = endPt();
      const d = Math.hypot(b.x - a.x, b.y - a.y);
      const sag = Math.sqrt(Math.max(0, s.slack * s.slack - d * d)) * 0.55;
      return { x: (a.x + b.x) / 2, y: Math.max(a.y, b.y) + sag * 0.9 };
    };

    const draw = () => {
      g.clearRect(0, 0, s.w, s.h);
      const a = s.jack, b = endPt(), c = s.c;
      const n = TURNS * 26;
      const pts: { x: number; y: number; front: boolean }[] = [];
      const bx = (t: number) => (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * c.x + t * t * b.x;
      const by = (t: number) => (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * c.y + t * t * b.y;
      // how stretched the cord is: stretched coils are pulled thinner and wider apart
      const len = Math.hypot(c.x - a.x, c.y - a.y) + Math.hypot(b.x - c.x, b.y - c.y);
      const stretch = Math.min(1, Math.max(0, (len - s.slack * 0.75) / (s.slack * 0.9)));
      const r = COIL_R * (1 - stretch * 0.35);
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const tx = 2 * (1 - t) * (c.x - a.x) + 2 * t * (b.x - c.x), ty = 2 * (1 - t) * (c.y - a.y) + 2 * t * (b.y - c.y);
        const tl = Math.hypot(tx, ty) || 1;
        const ux = tx / tl, uy = ty / tl;
        // the coil tapers into a short straight lead at each end
        const env = Math.min(1, t / 0.05, (1 - t) / 0.05);
        const ph = t * TURNS * Math.PI * 2;
        const off = r * env * Math.sin(ph), ax = r * 0.8 * env * Math.cos(ph);
        pts.push({ x: bx(t) - uy * off + ux * ax + M, y: by(t) + ux * off + uy * ax + M, front: Math.cos(ph) > 0 || env < 1 });
      }
      // the cord's shadow on the wall
      g.lineCap = "round"; g.lineJoin = "round";
      g.strokeStyle = "rgba(40, 30, 10, .16)"; g.lineWidth = 2 * r + 4;
      g.beginPath();
      for (let i = 0; i <= 40; i++) { const t = i / 40; const x = bx(t) + M + 7, y = by(t) + M + 12; if (i) g.lineTo(x, y); else g.moveTo(x, y); }
      g.stroke();
      const pass = (front: boolean, color: string, width: number) => {
        g.strokeStyle = color; g.lineWidth = width; g.beginPath();
        let open = false;
        for (let i = 1; i < pts.length; i++) {
          const q = pts[i - 1], p = pts[i];
          if (p.front === front) {
            if (!open) { g.moveTo(q.x, q.y); open = true; }
            g.lineTo(p.x, p.y);
          } else open = false;
        }
        g.stroke();
      };
      pass(false, "#0F0E0D", 3);
      pass(true, "#2B2926", 3.6);
      pass(true, "rgba(255, 255, 255, .16)", 1.1);
      hand.style.transform = `translate(${s.p.x}px, ${s.p.y}px) rotate(${Math.max(-14, Math.min(14, s.v.x * 0.012))}deg)`;
    };

    const K = (2 * Math.PI * 2.1) ** 2, C = 2 * 0.42 * Math.sqrt(K);
    const KC = (2 * Math.PI * 1.6) ** 2, CC = 2 * 0.3 * Math.sqrt(KC);
    const tick = (now: number) => {
      const dt = Math.min(0.033, (now - s.last) / 1000); s.last = now;
      if (!s.dragging) {
        if (reduceRef.current) { s.p = { ...s.rest }; s.v = { x: 0, y: 0 }; }
        else {
          s.v.x += (-K * (s.p.x - s.rest.x) - C * s.v.x) * dt;
          s.v.y += (-K * (s.p.y - s.rest.y) - C * s.v.y) * dt;
          s.p.x += s.v.x * dt; s.p.y += s.v.y * dt;
        }
      }
      const tg = target();
      if (reduceRef.current) { s.c = tg; s.cv = { x: 0, y: 0 }; }
      else {
        s.cv.x += (-KC * (s.c.x - tg.x) - CC * s.cv.x) * dt;
        s.cv.y += (-KC * (s.c.y - tg.y) - CC * s.cv.y) * dt;
        s.c.x += s.cv.x * dt; s.c.y += s.cv.y * dt;
      }
      draw();
      const off = Math.hypot(s.p.x - s.rest.x, s.p.y - s.rest.y);
      if (s.away && !s.dragging && off < 4) { s.away = false; cradle.classList.remove("lifted"); playRef.current("clunk"); }
      const moving = s.dragging || off > 0.3 || Math.hypot(s.v.x, s.v.y) > 2 || Math.hypot(s.c.x - tg.x, s.c.y - tg.y) > 0.3 || Math.hypot(s.cv.x, s.cv.y) > 2;
      s.raf = moving ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => { if (!s.raf) { s.last = performance.now(); s.raf = requestAnimationFrame(tick); } };

    let lx = 0, ly = 0, lt = 0;
    const down = (e: PointerEvent) => {
      e.preventDefault();
      hand.setPointerCapture(e.pointerId);
      const r = rig.getBoundingClientRect();
      s.dragging = true;
      s.grab = { x: e.clientX - r.left - s.p.x, y: e.clientY - r.top - s.p.y };
      lx = e.clientX; ly = e.clientY; lt = performance.now();
      hand.classList.add("held");
      cradle.classList.add("lifted");
      playRef.current("dial");
      wake();
    };
    const move = (e: PointerEvent) => {
      if (!s.dragging) return;
      const r = rig.getBoundingClientRect();
      let x = e.clientX - r.left - s.grab.x, y = e.clientY - r.top - s.grab.y;
      // The cord only stretches so far.
      const maxLen = s.slack + 240;
      const ex = x + HW / 2 - s.jack.x, ey = y + HH - s.jack.y, d = Math.hypot(ex, ey);
      if (d > maxLen) { x -= ex * (1 - maxLen / d); y -= ey * (1 - maxLen / d); }
      x = Math.max(-M + 10, Math.min(r.width + M - HW - 10, x));
      y = Math.max(-M + 10, Math.min(r.height + 40 - HH, y));
      const now = performance.now(), dt = Math.max(1, now - lt) / 1000;
      s.v = { x: (x - s.p.x) / dt * 0.5 + s.v.x * 0.5, y: (y - s.p.y) / dt * 0.5 + s.v.y * 0.5 };
      s.p = { x, y }; lx = e.clientX; ly = e.clientY; lt = now;
      if (Math.hypot(x - s.rest.x, y - s.rest.y) > 24) s.away = true;
      wake();
    };
    const up = () => {
      if (!s.dragging) return;
      s.dragging = false;
      hand.classList.remove("held");
      if (performance.now() - lt > 80) s.v = { x: 0, y: 0 };
      if (Math.hypot(s.p.x - s.rest.x, s.p.y - s.rest.y) > 8) s.away = true;
      if (!s.away) cradle.classList.remove("lifted");
      void lx; void ly;
      wake();
    };

    hand.addEventListener("pointerdown", down);
    hand.addEventListener("pointermove", move);
    hand.addEventListener("pointerup", up);
    hand.addEventListener("pointercancel", up);
    const ro = new ResizeObserver(layout);
    ro.observe(rig); ro.observe(panel);
    layout();
    return () => {
      ro.disconnect();
      cancelAnimationFrame(s.raf);
      hand.removeEventListener("pointerdown", down);
      hand.removeEventListener("pointermove", move);
      hand.removeEventListener("pointerup", up);
      hand.removeEventListener("pointercancel", up);
    };
  }, [rigRef, panelRef]);

  return (
    <>
      <div className="cradle" ref={cradleRef} aria-hidden="true">
        <span className="cradle-screw top" />
        <span className="cradle-well" />
        <span className="hookswitch" />
        <span className="cradle-fork left" /><span className="cradle-fork right" />
        <span className="cradle-ledge" />
        <span className="cradle-label plex">Line 1</span>
      </div>
      <canvas className="cord" ref={canvasRef} style={{ left: -M, top: -M }} aria-hidden="true" />
      <div className="handset" ref={handRef} aria-hidden="true" title="Pick up the phone">
        <svg viewBox={`0 0 ${HW} ${HH}`} width={HW} height={HH}>
          <defs>
            <clipPath id="hs-clip"><path d={HANDSET} /></clipPath>
            {/* round in cross-section: lit from the upper left, a rim of light on the right */}
            <linearGradient id="hs-body" x1="0" x2="1">
              <stop offset="0" stopColor="#3B3934" />
              <stop offset=".22" stopColor="#2A2825" />
              <stop offset=".62" stopColor="#121110" />
              <stop offset=".88" stopColor="#1A1917" />
              <stop offset="1" stopColor="#3A3731" />
            </linearGradient>
            <radialGradient id="hs-dome" cx=".38" cy=".36" r=".62">
              <stop offset="0" stopColor="#fff" stopOpacity=".2" />
              <stop offset=".5" stopColor="#fff" stopOpacity=".05" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="hs-floor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#000" stopOpacity="0" />
              <stop offset="1" stopColor="#000" stopOpacity=".45" />
            </linearGradient>
            <filter id="hs-soft" x="-50%" y="-10%" width="200%" height="120%"><feGaussianBlur stdDeviation="1.4" /></filter>
            <filter id="hs-softer" x="-50%" y="-10%" width="200%" height="120%"><feGaussianBlur stdDeviation="3" /></filter>
          </defs>
          <path d={HANDSET} fill="url(#hs-body)" />
          <g clipPath="url(#hs-clip)">
            {/* the two bells are domed */}
            <ellipse cx="27" cy="24" rx="28" ry="24" fill="url(#hs-dome)" />
            <ellipse cx="27" cy="160" rx="28" ry="24" fill="url(#hs-dome)" />
            {/* shade where each bell turns down into the handle */}
            <path d="M0 40 C14 54 44 54 58 40 L58 62 L0 62 Z" fill="#000" opacity=".28" filter="url(#hs-softer)" />
            <path d="M0 124 C14 128 44 128 58 124 L58 136 C44 142 14 142 0 136 Z" fill="#fff" opacity=".05" filter="url(#hs-softer)" />
            <rect x="0" y="150" width="58" height="34" fill="url(#hs-floor)" />
            {/* glossy streak down the lit side, and a thin rim of light on the shadow side */}
            <path d={HIGHLIGHT} stroke="#fff" strokeOpacity=".42" strokeWidth="3" fill="none" strokeLinecap="round" filter="url(#hs-soft)" />
            <path d={HIGHLIGHT} stroke="#fff" strokeOpacity=".55" strokeWidth=".9" fill="none" strokeLinecap="round" />
            <path d={RIM} stroke="#E9DFC9" strokeOpacity=".22" strokeWidth="1.6" fill="none" strokeLinecap="round" filter="url(#hs-soft)" />
            {/* a hot spot on each bell from the window */}
            <ellipse cx="17" cy="14" rx="6" ry="3.2" fill="#fff" opacity=".35" transform="rotate(-28 17 14)" filter="url(#hs-soft)" />
            <ellipse cx="16" cy="152" rx="5" ry="2.6" fill="#fff" opacity=".22" transform="rotate(-32 16 152)" filter="url(#hs-soft)" />
            {/* mould parting line down the spine */}
            <path d="M29 6 L29 178" stroke="#000" strokeOpacity=".35" strokeWidth=".6" />
            <path d="M29.7 8 L29.7 176" stroke="#fff" strokeOpacity=".06" strokeWidth=".5" />
          </g>
          {/* the screw-on caps show as a lip at the very ends */}
          <path d="M8 8 C16 3 42 3 50 8" stroke="#000" strokeOpacity=".5" strokeWidth="1" fill="none" />
          <path d="M8 176 C16 181 42 181 50 176" stroke="#000" strokeOpacity=".5" strokeWidth="1" fill="none" />
          {/* rubber strain relief where the cord goes in */}
          <rect x="24.5" y="176" width="9" height="8" rx="2" fill="#151412" />
          <path d="M25 178.5 H33 M25 181 H33" stroke="#38352F" strokeWidth=".8" />
        </svg>
      </div>
    </>
  );
}
