"use client";

import { useSound } from "@/lib/sound";
import { site } from "@/lib/content";

export function Contact() {
  const { play } = useSound();
  const press = () => play("key");
  return (
    <section id="hi" className="wrap contact">
      <h2 className="cond">Got an app in mind?<br />Say hi.</h2>
      <div className="keys">
        {site.email && <a className="key hot" href={`mailto:${site.email}`} onClick={press}>Email me</a>}
        <a className={`key ${site.email ? "" : "hot"}`} href={site.linkedin} target="_blank" rel="noopener noreferrer" onClick={press}>LinkedIn</a>
        <a className="key" href={site.github} target="_blank" rel="noopener noreferrer" onClick={press}>GitHub</a>
      </div>
    </section>
  );
}
