"use client";

import { useEffect, useState } from "react";
import { EyesLogo } from "./EyesLogo";
import { useSound } from "@/lib/sound";
import { site } from "@/lib/content";

export function Nav() {
  const { enabled, toggle } = useSound();
  // Slide the nav away while the visitor scrolls down, so the page (and the monitor) gets the whole window,
  // and bring it back as soon as they scroll up.
  const [away, setAway] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const on = () => {
      const y = window.scrollY, d = y - last;
      if (y < 80) setAway(false);
      else if (d > 6) setAway(true);
      else if (d < -6) setAway(false);
      if (Math.abs(d) > 6) last = y;
    };
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <nav className={`nav${away ? " away" : ""}`}>
      <div className="wrap nav-inner">
        <a href="#top" className="brand" aria-label={`${site.name}, home`}>
          <span className="badge"><EyesLogo /></span>
          <span className="cond brand-name">{site.name}</span>
        </a>
        <div className="nav-right">
          <div className="nav-links">
            <a href="#work">Work</a>
            <a href="#milestones">Milestones</a>
            <a href="#about">About</a>
            <a href="#hi">Say hi</a>
          </div>
          <div className="sound">
            <button type="button" role="switch" aria-checked={enabled} aria-label="Sound" className={`toggle${enabled ? " on" : ""}`} onClick={toggle}>
              <span className="sl-track" aria-hidden="true"><span className="sl-thumb" /></span>
            </button>
            <span className="sound-label plex">
              Sound<br />
              <span className={enabled ? "on" : ""}>{enabled ? "On" : "Off"}</span>
            </span>
          </div>
        </div>
      </div>
    </nav>
  );
}
