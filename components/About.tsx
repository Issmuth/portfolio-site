import { about, openTo, site, timeline } from "@/lib/content";
import { StackNotes } from "./StackNotes";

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
        <StackNotes />
      </div>
    </section>
  );
}
