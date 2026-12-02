"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef } from "react";
import { playButtonSound } from "@/lib/button-sound";
import { useInterfaceSoundEnabled } from "../button-sound-effects";
import { Icon } from "../icons";
import { HeroArtwork, type BurstTimeline } from "./HeroArtwork";
import { HeroPieces } from "./HeroPieces";
import "./hero.css";

export default function Hero() {
  const mat = useRef<HTMLElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const source = useRef<HTMLAnchorElement>(null);
  const burstRef = useRef<BurstTimeline | null>(null);
  const pressTimer = useRef<number>(0);
  const sound = useInterfaceSoundEnabled();
  const soundRef = useRef(false);

  useEffect(() => { soundRef.current = sound; }, [sound]);
  useEffect(() => () => {
    window.clearTimeout(pressTimer.current);
  }, []);

  const press = useCallback(() => {
    source.current?.setAttribute("data-pressed", "true");
    const canPlay = navigator.userActivation?.hasBeenActive ?? true;
    if (canPlay && soundRef.current) playButtonSound("down", 0);
    window.clearTimeout(pressTimer.current);
    pressTimer.current = window.setTimeout(() => {
      source.current?.removeAttribute("data-pressed");
      if (canPlay && soundRef.current) playButtonSound("up", 0);
    }, 135);
  }, []);

  return (
    <section ref={mat} className="desk-hero" data-burst="pending" aria-labelledby="desk-headline">
      <HeroArtwork burstRef={burstRef} />
      <HeroPieces mat={mat} copy={copy} source={source} press={press} burstRef={burstRef} />
      <div className="desk-copy" ref={copy}>
        <div className="desk-intro">
          <h1 id="desk-headline">Interfaces you can<br />almost <em>feel.</em></h1>
          <p className="desk-description">An open-source skeuomorphic UI library for React and React Native.</p>
        </div>
        <div className="desk-controls">
          <Link ref={source} className="sk-button sk-primary desk-cta" href="/docs#components" data-sk-root="" data-sk-sound="">
            Explore components <Icon name="arrow" size={16} />
          </Link>
          <Link className="text-link desk-install-link" href="/docs#getting-started">
            Installation <Icon name="diagonal" size={15} />
          </Link>
        </div>
      </div>
    </section>
  );
}
