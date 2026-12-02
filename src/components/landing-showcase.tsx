"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Icon } from "./icons";

export function ProjectPreview() {
  const art = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    function update() {
      frame = 0;
      const el = art.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const progress = media.matches ? .6 : Math.max(0, Math.min(1, (window.innerHeight - rect.top) / (window.innerHeight * .8)));
      el.style.setProperty("--fan", String(progress));
    }
    function onScroll() { if (!frame) frame = requestAnimationFrame(update); }
    update(); window.addEventListener("scroll", onScroll, { passive: true }); window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(frame); };
  }, []);
  return <Link href="/docs/photo-carousel" className="project-mini" aria-label="Photo carousel documentation"><div className="project-art" ref={art}><div className="stack-paper paper-back" /><div className="stack-paper paper-middle" /><div className="stack-paper paper-front"><span>FORM &<br />FUNCTION.</span><i>001 / A STUDY IN DEPTH</i></div></div><div className="project-mini-caption"><span>Something worth showing.</span><Icon name="diagonal" /></div></Link>;
}
