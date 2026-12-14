"use client";

import { useEffect, useState } from "react";
import { DIGITS, SplitFlapBoard } from "./SplitFlapBoard";
import { about, openTo, site, timeline, tools } from "@/lib/content";

const TAPES = ["#1C1B19", "#1C1B19", "#B3261E", "#1C1B19", "#2F4E8C", "#1C1B19", "#1C1B19", "#B3261E", "#1C1B19"];
const TILTS = [-1.5, 1, -0.5, 2, -1, 0.5, -2, 1.5, -0.8];

function addisTime() {
  return new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Addis_Ababa", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date());
}

export function About() {
  // Rendered as 00:00 on the server, then flips to the real time once the page is in the browser.
  const [time, setTime] = useState("00:00");
  useEffect(() => {
    setTime(addisTime());
    const timer = setInterval(() => setTime(addisTime()), 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section id="about" className="wrap section about">
      <div className="index-card courier">
        <div className="card-title">ABOUT · {site.name.toUpperCase()}</div>
        <p>{about}</p>
        <div className="card-lines">
          {timeline.map((t) => <div key={t.what}><span>{t.what}</span><span>{t.when}</span></div>)}
        </div>
        <p>{openTo}</p>
      </div>
      <div className="about-side">
        <div className="clock-housing">
          <SplitFlapBoard lines={[time]} initial={["00:00"]} columns={5} charset={DIGITS} label={`Local time in ${site.city}: ${time}`} className="clock" />
          <div className="plate plex">{site.city} · local time</div>
        </div>
        <ul className="dymos" aria-label="Tools I use">
          {tools.map((t, i) => (
            <li key={t} className="dymo" style={{ background: TAPES[i % TAPES.length], transform: `rotate(${TILTS[i % TILTS.length]}deg)` }}>{t}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
