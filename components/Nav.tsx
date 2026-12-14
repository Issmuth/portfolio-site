"use client";

import { EyesLogo } from "./EyesLogo";
import { useSound } from "@/lib/sound";
import { site } from "@/lib/content";

export function Nav() {
  const { enabled, toggle } = useSound();
  return (
    <nav className="nav">
      <div className="wrap nav-inner">
        <a href="#top" className="brand" aria-label={`${site.name}, home`}>
          <span className="badge"><EyesLogo /></span>
          <span className="cond brand-name">{site.name}</span>
        </a>
        <div className="nav-right">
          <div className="nav-links">
            <a href="#work">Work</a>
            <a href="#about">About</a>
            <a href="#hi">Say hi</a>
          </div>
          <div className="sound">
            <button type="button" role="switch" aria-checked={enabled} aria-label="Sound" className="toggle" onClick={toggle}>
              <span className="lever" style={{ transform: `rotate(${enabled ? -28 : 28}deg)` }} />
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
