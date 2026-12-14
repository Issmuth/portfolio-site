"use client";

import { useState } from "react";
import { useSound } from "@/lib/sound";
import { milestones, type Milestone } from "@/lib/content";

export function Tickets() {
  return (
    <section id="milestones" className="wrap section">
      <div className="section-head">
        <h2 className="cond">Admit one</h2>
        <span className="plex muted">Hackathons, programmes and things I started. Punch a ticket</span>
      </div>
      <div className="tickets">
        {milestones.map((m, i) => <Ticket key={m.name} item={m} no={String(i + 1).padStart(3, "0")} />)}
      </div>
    </section>
  );
}

function Ticket({ item: m, no }: { item: Milestone; no: string }) {
  const [punched, setPunched] = useState(false);
  const { play } = useSound();
  return (
    // The wrapper casts the shadow, so the shadow follows the real cut edges of the card inside it.
    <div className="ticket-wrap">
      <article className={`ticket${punched ? " punched" : ""}`} style={{ background: m.paper }}>
        <div className="ticket-main">
          <div className="ticket-top courier">
            <span>ADMIT ONE · No. {no}</span>
            <strong>{m.kind.toUpperCase()}</strong>
          </div>
          <h3 className="cond">{m.name}</h3>
          <p>{m.what}</p>
          <div className="ticket-fields courier">
            <span>{m.field.toUpperCase()}</span>
            {m.when && <span>{m.when.toUpperCase()}</span>}
          </div>
        </div>
        {m.stamp && <span className="stamp">{m.stamp}</span>}
        <div className="stub">
          <span className="perf" aria-hidden="true" />
          <span className="cond stub-no">{no}</span>
          <button
            type="button"
            className="punch plex"
            aria-pressed={punched}
            aria-label={`Punch the ${m.name} ticket`}
            onClick={() => { if (!punched) play("punch"); setPunched(true); }}
          >
            {punched ? "Punched" : "Punch"}
          </button>
        </div>
      </article>
      {/* The punched-out disc of card drops away. */}
      {punched && <span className="chad" style={{ background: m.paper }} aria-hidden="true" />}
    </div>
  );
}
