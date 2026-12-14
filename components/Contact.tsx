"use client";

import { useRef } from "react";
import { useSound } from "@/lib/sound";
import { PhoneLine } from "./PhoneLine";
import { site } from "@/lib/content";

type Key = { label: string; sub: string; href: string; hot: boolean; external: boolean };

export function Contact() {
  const { play } = useSound();
  const rigRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const press = () => play("key");
  const keys: Key[] = [
    ...(site.email ? [{ label: "Email me", sub: "@", href: `mailto:${site.email}`, hot: true, external: false }] : []),
    { label: "LinkedIn", sub: "in", href: site.linkedin, hot: !site.email, external: true },
    { label: "GitHub", sub: "gh", href: site.github, hot: false, external: true },
  ];
  return (
    <section id="hi" className="wrap contact">
      <h2 className="cond">Got an app in mind?<br />Say hi.</h2>
      <div className="line-rig" ref={rigRef}>
      <div className="keypanel" ref={panelRef}>
        <span className="kp-screw a" aria-hidden="true" />
        <span className="kp-screw b" aria-hidden="true" />
        <span className="kp-screw c" aria-hidden="true" />
        <span className="kp-screw d" aria-hidden="true" />
        <span className="kp-title plex" aria-hidden="true">Contact · press to open</span>
        <div className="keys">
          {keys.map((k) => (
            <a
              key={k.label}
              className={`key${k.hot ? " hot" : ""}`}
              href={k.href}
              onPointerDown={press}
              {...(k.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              <span className="key-well" aria-hidden="true" />
              <span className="key-cap">
                <span className="key-top">
                  <span className="key-sub plex" aria-hidden="true">{k.sub}</span>
                  <span className="key-label cond">{k.label}</span>
                </span>
              </span>
              <span className="key-led" aria-hidden="true" />
            </a>
          ))}
        </div>
        {/* the LINE jack, with the phone cord's plug pushed into it */}
        <span className="jack" aria-hidden="true"><span className="plug" /><span className="jack-label plex">Line</span></span>
      </div>
      <PhoneLine rigRef={rigRef} panelRef={panelRef} />
      </div>
    </section>
  );
}
