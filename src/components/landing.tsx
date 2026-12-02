"use client";

import Link from "next/link";
import { Icon } from "./icons";
import Hero from "./hero/Hero";
import DeskNav from "./hero/DeskNav";
import { LandingBlocks } from "./landing-showcase";
import { TryComponents } from "./landing-try-components";
import { LandingGettingStarted } from "./landing-code";
import { Testimonials } from "./landing-testimonials";
import { useScrollReveal } from "./landing-motion";

const repo = "https://github.com/gavin100305/skeuomorphism-lib";
function Mark() {
  return <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>;
}
export default function Landing() {
  useScrollReveal();
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <span id="top" />
    <DeskNav repo={repo} />
    <main id="main">
      <Hero />
      <TryComponents />
      <LandingGettingStarted />
      <LandingBlocks />
      <Testimonials />
      <section className="closing section-shell" data-reveal>
        <div className="closing-panel">
          <div className="closing-copy"><span className="eyebrow">YOUR NEXT LITTLE DETAIL</span><h2>Make something<br />worth feeling.</h2></div>
          <div className="closing-actions"><Link className="tactile primary" href="/docs#components">Explore the components <Icon name="arrow" /></Link><a className="text-link" href={repo} target="_blank" rel="noreferrer">Follow the build <Icon name="diagonal" size={14} /></a></div>
        </div>
      </section>
    </main>
    <footer className="site-footer section-shell">
      <div className="footer-panel">
        <div className="footer-identity">
          <Link href="/" className="brand"><Mark /><span>skeuomorphism.</span></Link>
          <p className="footer-credit">
            Crafted by <a href="https://gavin-soares.vercel.app/">Gavin Soares</a>
            {" & "}
            <a href="https://russeldanielpaul.is-a.dev/">Russel Daniel Paul</a>
          </p>
        </div>
        <nav className="footer-links" aria-label="Footer navigation">
          <Link href="/docs#components">Components</Link>
          <Link href="/docs#blocks">Blocks</Link>
          <Link href="/docs/skeuomorphism">Skeuomorphism guide</Link>
          <a href={repo} target="_blank" rel="noreferrer">GitHub <Icon name="diagonal" size={13} /></a>
          <a className="tactile footer-top-link" href="#top">Back to top <Icon name="up" size={13} /></a>
        </nav>
      </div>
    </footer>
  </>;
}
