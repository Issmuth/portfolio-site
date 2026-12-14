"use client";

import { useEffect, useMemo, useState } from "react";
import { DIGITS, SplitFlapBoard } from "./SplitFlapBoard";
import { Selector } from "./Selector";
import { boardModes, place, site, type BoardRow } from "@/lib/content";

/** Field widths in flaps: code, place, gate, remark. Phones drop the code and gate columns. */
const WIDE = [5, 12, 4, 9];
const NARROW = [12, 9];

const fit = (s: string, w: number) => s.toUpperCase().slice(0, w).padEnd(w, " ");
const line = (r: BoardRow, narrow: boolean) =>
  narrow ? fit(r.place, 12) + fit(r.remark, 9) : fit(r.code, 5) + fit(r.place, 12) + fit(r.gate, 4) + fit(r.remark, 9);

function addisTime() {
  return new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Addis_Ababa", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date());
}

function useNarrow() {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 640px)");
    const on = () => setNarrow(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return narrow;
}

export function Hero() {
  const [k, setK] = useState(0);
  const narrow = useNarrow();
  const mode = boardModes[k];
  const lines = useMemo(() => mode.rows.map((r) => line(r, narrow)), [mode, narrow]);
  const widths = narrow ? NARROW : WIDE;
  const columns = widths.reduce((a, b) => a + b, 0);
  const heads = narrow ? [mode.heads[1], mode.heads[3]] : mode.heads;

  // The board's clock shows the time in Addis Ababa and flips when the minute changes.
  const [time, setTime] = useState("     ");
  useEffect(() => {
    setTime(addisTime());
    const timer = setInterval(() => setTime(addisTime()), 5000);
    return () => clearInterval(timer);
  }, []);

  const spoken = mode.rows.filter((r) => r.place).map((r) => `${r.place.toLowerCase()}, ${r.remark.toLowerCase()}`).join("; ");

  return (
    <section id="top" className="hero">
      <h1 className="sr-only">{site.name}, software engineer in {site.city}.</h1>
      <div className="housing">
        <span className="screw tl" /><span className="screw tr" /><span className="screw bl" /><span className="screw br" />
        <div className="board-head">
          <div className="sign">
            <span className="sign-title cond">{mode.title}</span>
            <span className="sign-sub plex">{place.city} · {place.code} · {place.zone}</span>
          </div>
          <div className="clock-box">
            <SplitFlapBoard lines={[time]} initial={["     "]} columns={5} charset={DIGITS} startDelay={300} label={`Local time in ${place.city}: ${time}`} className="clock" />
          </div>
        </div>
        <div className="heads plex" aria-hidden="true">
          {heads.map((h, i) => <span key={h} style={{ flexGrow: widths[i] }}>{h}</span>)}
        </div>
        <SplitFlapBoard
          lines={lines}
          columns={columns}
          segments={widths}
          accentFrom={columns - 9}
          startDelay={500}
          label={`${mode.title} board, ${mode.say}: ${spoken}`}
        />
      </div>

      <div className="hero-foot">
        <Selector
          labels={boardModes.map((m) => m.knob)}
          value={k}
          onChange={setK}
          label="Board selector"
          valueText={`${mode.title}: ${mode.say}`}
        />
        <div className="hero-copy">
          <p className="intro">{site.intro}</p>
          <p className="plex hint">Turn the knob for departures, arrivals and connections. Flip the sound switch up top to hear it.</p>
        </div>
      </div>
    </section>
  );
}
