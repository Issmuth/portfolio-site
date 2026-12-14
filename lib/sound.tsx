"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Every sound on the site is synthesised with the Web Audio API, so there are no audio files to load.
 * Sound is off until the visitor flips the toggle in the nav (browsers also block audio before a click).
 */
type Kind = "toggle" | "detent" | "punch" | "key" | "static" | "dial" | "clunk" | "power";
type SoundApi = {
  enabled: boolean;
  toggle: () => void;
  flaps: (count: number) => void;
  play: (kind: Kind) => void;
};

const SoundContext = createContext<SoundApi | null>(null);
const STORAGE_KEY = "issmuth-sound";

export function SoundProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const noiseRef = useRef<AudioBuffer | null>(null);
  const enabledRef = useRef(false);

  const ensure = useCallback(() => {
    if (!ctxRef.current) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      const ctx = new AC();
      const master = ctx.createGain();
      master.gain.value = 0.55;
      master.connect(ctx.destination);
      const len = Math.floor(ctx.sampleRate * 0.05);
      const noise = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      ctxRef.current = ctx;
      masterRef.current = master;
      noiseRef.current = noise;
    }
    if (ctxRef.current.state === "suspended") void ctxRef.current.resume();
    return ctxRef.current;
  }, []);

  const burst = useCallback((t: number, type: BiquadFilterType, freq: number, q: number, vol: number, dur: number) => {
    const ctx = ctxRef.current, master = masterRef.current, noise = noiseRef.current;
    if (!ctx || !master || !noise) return;
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    src.buffer = noise;
    src.loop = true; // the noise clip is short; loop it for longer hisses
    filter.type = type;
    filter.frequency.value = freq;
    filter.Q.value = q;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter).connect(gain).connect(master);
    src.start(t);
    src.stop(t + dur + 0.02);
  }, []);

  const thump = useCallback((t: number, freq: number, vol: number, dur: number) => {
    const ctx = ctxRef.current, master = masterRef.current;
    if (!ctx || !master) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.6, t + dur);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }, []);

  const tone = useCallback((t: number, freq: number, vol: number, dur: number) => {
    const ctx = ctxRef.current, master = masterRef.current;
    if (!ctx || !master) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    gain.gain.setValueAtTime(vol, t + dur * 0.7);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }, []);

  // A split-flap board sounds like a rattle of many small plastic clicks, plus a little mechanical thump.
  const flaps = useCallback((count: number) => {
    const ctx = ctxRef.current;
    if (!enabledRef.current || !ctx || count < 1) return;
    const now = ctx.currentTime;
    const k = Math.min(count, 7);
    for (let i = 0; i < k; i++) {
      const t = now + Math.random() * 0.07;
      burst(t, "bandpass", 1700 + Math.random() * 2300, 1.3, 0.32 / Math.sqrt(k), 0.022);
      if (i % 3 === 0) thump(t, 190 + Math.random() * 60, 0.08, 0.03);
    }
  }, [burst, thump]);

  const play = useCallback((kind: Kind) => {
    const ctx = ctxRef.current;
    if (!ctx || (!enabledRef.current && kind !== "toggle")) return;
    const t = ctx.currentTime;
    if (kind === "toggle") { burst(t, "lowpass", 1400, 0.8, 0.5, 0.04); thump(t, 95, 0.3, 0.08); }
    if (kind === "detent") { burst(t, "bandpass", 2600, 2, 0.4, 0.018); thump(t, 120, 0.12, 0.05); }
    if (kind === "punch") { burst(t, "highpass", 2800, 0.7, 0.5, 0.03); thump(t, 150, 0.25, 0.07); burst(t + 0.07, "bandpass", 1800, 1.5, 0.25, 0.02); }
    if (kind === "key") { burst(t, "bandpass", 1300, 1.2, 0.35, 0.025); thump(t, 170, 0.18, 0.05); }
    // a TV between channels: a short hiss of white noise
    if (kind === "static") { burst(t, "bandpass", 3200, 0.5, 0.22, 0.26); burst(t, "highpass", 6000, 0.7, 0.1, 0.2); }
    // a CRT switching on: the relay clack and the high whine of the flyback
    if (kind === "power") { burst(t, "lowpass", 900, 0.8, 0.45, 0.05); thump(t, 80, 0.35, 0.12); tone(t + 0.03, 15000, 0.025, 0.6); }
    // lifting the handset: the dial tone (350 Hz and 440 Hz together)
    if (kind === "dial") { tone(t, 350, 0.09, 0.9); tone(t, 440, 0.09, 0.9); }
    // the handset dropping back into its cradle
    if (kind === "clunk") { thump(t, 110, 0.35, 0.09); burst(t, "lowpass", 1100, 0.9, 0.3, 0.04); burst(t + 0.05, "bandpass", 2200, 2, 0.12, 0.02); }
  }, [burst, thump, tone]);

  const toggle = useCallback(() => {
    ensure();
    const next = !enabledRef.current;
    enabledRef.current = next;
    setEnabled(next);
    play("toggle");
    try { localStorage.setItem(STORAGE_KEY, next ? "on" : "off"); } catch { /* private mode */ }
  }, [ensure, play]);

  // Remember the visitor's choice, but only start audio after their next click (browser rule).
  useEffect(() => {
    let saved = false;
    try { saved = localStorage.getItem(STORAGE_KEY) === "on"; } catch { /* ignore */ }
    if (!saved) return;
    const wake = () => { ensure(); enabledRef.current = true; setEnabled(true); };
    window.addEventListener("pointerdown", wake, { once: true });
    return () => window.removeEventListener("pointerdown", wake);
  }, [ensure]);

  useEffect(() => () => { void ctxRef.current?.close(); }, []);

  return <SoundContext.Provider value={{ enabled, toggle, flaps, play }}>{children}</SoundContext.Provider>;
}

export function useSound() {
  const api = useContext(SoundContext);
  if (!api) throw new Error("useSound must be used inside SoundProvider");
  return api;
}
