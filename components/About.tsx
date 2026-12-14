import { about, openTo, site, timeline, tools } from "@/lib/content";

const TAPES = ["#1C1B19", "#1C1B19", "#B3261E", "#1C1B19", "#2F4E8C", "#1C1B19", "#1C1B19", "#B3261E", "#1C1B19"];
const TILTS = [-1.5, 1, -0.5, 2, -1, 0.5, -2, 1.5, -0.8];

export function About() {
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
        <ul className="dymos" aria-label="Tools I use">
          {tools.map((t, i) => (
            <li key={t} className="dymo" style={{ background: TAPES[i % TAPES.length], transform: `rotate(${TILTS[i % TILTS.length]}deg)` }}>{t}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
