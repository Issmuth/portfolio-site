"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useSound } from "@/lib/sound";
import { useReducedMotion } from "@/lib/useReducedMotion";

/** The flaps on each drum, in the order the drum turns. A real board can only flip forward. */
export const LETTERS = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,'&-:/+";
export const DIGITS = " 0123456789:";

/** Each drum steps on its own motor, so steps drift a little from cell to cell, like a real board. */
const STEP_MIN = 62;
const STEP_JITTER = 30;
const TICK = 16;

type Cell = { c: number; p: number; t: number; n: number; due: number; nudge: number };

const indexOf = (charset: string, ch: string) => Math.max(0, charset.indexOf(ch));

function makeRows(lines: string[], columns: number, charset: string): Cell[][] {
  return lines.map((line) =>
    Array.from({ length: columns }, (_, i) => {
      const c = indexOf(charset, (line.toUpperCase()[i] ?? " "));
      // A tiny, fixed misalignment per flap: printed cards never sit perfectly.
      const nudge = Math.round((Math.sin(i * 12.9898 + line.length * 78.233) * 43758.5453 % 1) * 6) / 10;
      return { c, p: c, t: c, n: 0, due: 0, nudge };
    }),
  );
}

type Props = {
  /** What the board should show, one string per row. Changing it makes the drums turn to the new text. */
  lines: string[];
  columns: number;
  /** Widths of the modules in each row, e.g. [5, 12, 4, 9]. Gaps sit between modules. */
  segments?: number[];
  /** Columns (by index) printed in amber, like a remarks column. */
  accentFrom?: number;
  charset?: string;
  /** What the board shows before it first turns (server render, first paint). */
  initial?: string[];
  /** Wait before the first turn, so visitors see the board come alive. */
  startDelay?: number;
  label: string;
  className?: string;
};

export function SplitFlapBoard({ lines, columns, segments, accentFrom, charset = LETTERS, initial, startDelay = 0, label, className }: Props) {
  const { flaps } = useSound();
  const reduce = useReducedMotion();
  const shape = useRef({ columns, count: lines.length });
  const rows = useRef<Cell[][]>(makeRows(initial ?? lines.map(() => ""), columns, charset));
  const started = useRef(false);
  const [, setFrame] = useState(0);
  const flapsRef = useRef(flaps);
  flapsRef.current = flaps;

  // The layout can change (a phone shows fewer columns). Keep what is showing, cut or padded to the new width.
  if (shape.current.columns !== columns || shape.current.count !== lines.length) {
    const old = rows.current;
    rows.current = lines.map((_, r) =>
      Array.from({ length: columns }, (_, i) => old[r]?.[i] ?? makeRows([""], columns, charset)[0][i]),
    );
    shape.current = { columns, count: lines.length };
  }

  // Point every drum at its new letter.
  useEffect(() => {
    const apply = () => {
      const now = performance.now();
      lines.forEach((line, r) => {
        const text = line.toUpperCase();
        rows.current[r]?.forEach((cell, i) => {
          cell.t = indexOf(charset, text[i] ?? " ");
          // Drums start a few milliseconds apart, so the board ripples instead of moving as one.
          cell.due = now + Math.random() * 120;
          if (reduce) { cell.c = cell.t; cell.p = cell.t; cell.n = 0; }
        });
      });
      if (reduce) setFrame((f) => f + 1);
      started.current = true;
    };
    // Only the first turn waits, so a knob turn answers at once.
    const timer = setTimeout(apply, started.current ? 0 : startDelay);
    return () => clearTimeout(timer);
  }, [lines, charset, reduce, startDelay]);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = performance.now();
      let moved = 0;
      for (const row of rows.current) {
        for (const cell of row) {
          if (cell.c !== cell.t && now >= cell.due) {
            cell.p = cell.c;
            cell.c = (cell.c + 1) % charset.length;
            cell.n += 1;
            cell.due = now + STEP_MIN + Math.random() * STEP_JITTER;
            moved += 1;
          }
        }
      }
      if (moved) {
        flapsRef.current(moved);
        setFrame((f) => f + 1);
      }
    }, TICK);
    return () => clearInterval(timer);
  }, [charset]);

  // Split each row into modules (flight, destination, gate, remarks), with a gap between modules.
  const mods = segments ?? [columns];
  const spans = mods.map((w, m) => ({ w, from: mods.slice(0, m).reduce((a, b) => a + b, 0) }));

  return (
    <div className={`flap-board ${className ?? ""}`} role="img" aria-label={label} style={{ ["--cols" as string]: columns }}>
      {rows.current.map((row, r) => (
        <div className="flap-row" key={r}>
          {spans.map(({ w, from }) => (
            <div className="flap-module" key={from} style={{ flexGrow: w, ["--w" as string]: w }}>
              {row.slice(from, from + w).map((cell, j) => (
                <FlapCell
                  key={from + j}
                  cur={charset[cell.c]}
                  prev={charset[cell.p]}
                  n={cell.n}
                  nudge={cell.nudge}
                  accent={accentFrom !== undefined && from + j >= accentFrom}
                />
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/**
 * One drum. The upper half shows the new letter, the lower half still shows the old one,
 * and a single flap falls between them: its front is the old upper half, its back the new lower half.
 */
function FlapCell({ cur, prev, n, nudge, accent }: { cur: string; prev: string; n: number; nudge: number; accent: boolean }) {
  const style = { ["--nudge" as string]: `${nudge}px` } as CSSProperties;
  return (
    <div className={`flap-cell${accent ? " accent" : ""}`} style={style} aria-hidden="true">
      <div className="half top"><span>{cur}</span></div>
      <div className="half bot"><span>{n ? prev : cur}</span></div>
      {n > 0 && (
        <>
          <div key={`s${n}`} className="drop-shade" />
          <div key={`f${n}`} className="leaf">
            <div className="face front"><span>{prev}</span></div>
            <div className="face back"><span>{cur}</span></div>
          </div>
        </>
      )}
    </div>
  );
}
