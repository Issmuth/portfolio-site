"use client";

import { useEffect, useRef, useState } from "react";
import { useSound } from "@/lib/sound";
import { useReducedMotion } from "@/lib/useReducedMotion";

export const LETTERS = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,'&-:+";
export const DIGITS = "0123456789:";
const STEP_MS = 90;

type Cell = { c: number; p: number; t: number; n: number };

const indexOf = (charset: string, ch: string) => Math.max(0, charset.indexOf(ch));

function makeRows(lines: string[], columns: number, charset: string): Cell[][] {
  return lines.map((line) =>
    Array.from({ length: columns }, (_, i) => {
      const c = indexOf(charset, (line.toUpperCase()[i] ?? " "));
      return { c, p: c, t: c, n: 0 };
    }),
  );
}

type Props = {
  /** What the board should show. Changing this makes the flaps cycle to the new text. */
  lines: string[];
  columns: number;
  charset?: string;
  /** What the board shows before it first flips (server render, first paint). */
  initial?: string[];
  /** Wait before the first flip, so visitors see the board come alive. */
  startDelay?: number;
  label: string;
  className?: string;
};

export function SplitFlapBoard({ lines, columns, charset = LETTERS, initial, startDelay = 0, label, className }: Props) {
  const { flaps } = useSound();
  const reduce = useReducedMotion();
  const rows = useRef<Cell[][]>(makeRows(initial ?? lines.map(() => ""), columns, charset));
  const [, setFrame] = useState(0);
  const started = useRef(false);
  const flapsRef = useRef(flaps);
  flapsRef.current = flaps;

  // Point every cell at its new letter. A real board can only flip forward, so cells cycle through the set.
  useEffect(() => {
    const apply = () => {
      lines.forEach((line, r) => {
        const text = line.toUpperCase();
        rows.current[r]?.forEach((cell, i) => {
          cell.t = indexOf(charset, text[i] ?? " ");
          if (reduce) { cell.c = cell.t; cell.p = cell.t; cell.n = 0; }
        });
      });
      if (reduce) setFrame((f) => f + 1);
      started.current = true;
    };
    // Only the first flip waits, so a knob turn answers at once.
    const timer = setTimeout(apply, started.current ? 0 : startDelay);
    return () => clearTimeout(timer);
  }, [lines, charset, reduce, startDelay]);

  useEffect(() => {
    const timer = setInterval(() => {
      let moved = 0;
      for (const row of rows.current) {
        for (const cell of row) {
          if (cell.c !== cell.t) {
            cell.p = cell.c;
            cell.c = (cell.c + 1) % charset.length;
            cell.n += 1;
            moved += 1;
          }
        }
      }
      if (moved) {
        flapsRef.current(moved);
        setFrame((f) => f + 1);
      }
    }, STEP_MS);
    return () => clearInterval(timer);
  }, [charset]);

  return (
    <div className={`flap-board ${className ?? ""}`} role="img" aria-label={label} style={{ ["--cols" as string]: columns }}>
      {rows.current.map((row, r) => (
        <div className="flap-row" key={r}>
          {row.map((cell, i) => (
            <FlapCell key={i} cur={charset[cell.c]} prev={charset[cell.p]} n={cell.n} />
          ))}
        </div>
      ))}
    </div>
  );
}

function FlapCell({ cur, prev, n }: { cur: string; prev: string; n: number }) {
  return (
    <div className="flap-cell" aria-hidden="true">
      <div className="half top"><span>{cur}</span></div>
      <div className="half bot"><span>{n ? prev : cur}</span></div>
      {n > 0 && (
        <>
          {/* The old top half falls away, then the new bottom half lands. Keys restart the animation. */}
          <div key={`f${n}`} className="half top flap falling"><span>{prev}</span></div>
          <div key={`l${n}`} className="half bot flap landing"><span>{cur}</span></div>
        </>
      )}
    </div>
  );
}
