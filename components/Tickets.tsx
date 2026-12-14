"use client";

import { useState } from "react";
import { useSound } from "@/lib/sound";
import { projects, type Project } from "@/lib/content";

export function Tickets() {
  return (
    <section id="work" className="wrap section">
      <div className="section-head">
        <h2 className="cond">Things I&apos;ve made</h2>
        <span className="plex muted">Go ahead, punch a ticket</span>
      </div>
      <div className="tickets">
        {projects.map((p, i) => <Ticket key={p.name} project={p} no={String(i + 1).padStart(3, "0")} />)}
      </div>
    </section>
  );
}

function Ticket({ project: p, no }: { project: Project; no: string }) {
  const [punched, setPunched] = useState(false);
  const { play } = useSound();
  return (
    // The wrapper casts the shadow, so the shadow follows the real cut edges of the card inside it.
    <div className="ticket-wrap">
      <article className={`ticket${punched ? " punched" : ""}`} style={{ background: p.paper }}>
        <div className="ticket-main">
          <div className="ticket-top courier">
            <span>ISSMUTH WORKS · No. {no}</span>
            <strong>{p.kind.toUpperCase()}</strong>
          </div>
          <h3 className="cond">
            {p.href ? <a href={p.href} target="_blank" rel="noopener noreferrer">{p.name}</a> : p.name}
          </h3>
          <p>{p.what}</p>
          <div className="ticket-fields courier">STACK: {p.stack.toUpperCase()}</div>
        </div>
        {p.stamp && <span className="stamp">{p.stamp}</span>}
        <div className="stub">
          <span className="perf" aria-hidden="true" />
          <span className="cond stub-no">{no}</span>
          <button
            type="button"
            className="punch plex"
            aria-pressed={punched}
            onClick={() => { if (!punched) play("punch"); setPunched(true); }}
          >
            {punched ? "Punched" : "Punch"}
          </button>
        </div>
      </article>
      {/* The punched-out disc of card drops away. */}
      {punched && <span className="chad" style={{ background: p.paper }} aria-hidden="true" />}
    </div>
  );
}
