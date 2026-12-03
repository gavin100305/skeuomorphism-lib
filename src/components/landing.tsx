"use client";

import Link from "next/link";
import { Icon } from "./icons";
import Hero from "./hero/Hero";
import DeskNav from "./hero/DeskNav";
import { LandingBlocks } from "./landing-showcase";
import { TryComponents } from "./landing-try-components";
import { LandingGettingStarted } from "./landing-code";
import { useScrollReveal } from "./landing-motion";
import "./landing-end.css";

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
      <section className="section-shell landing-next" aria-labelledby="landing-next-title" data-reveal>
        <div className="landing-next-copy">
          <h2 id="landing-next-title">Add your first component.</h2>
          <p>Copy an install command for React web or Expo, then make the component yours.</p>
        </div>
        <div className="landing-next-actions">
          <Link className="tactile primary" href="#getting-started">
            View install commands <Icon name="arrow" size={16} />
          </Link>
          <Link className="landing-next-expo" href="/docs/mobile">Expo documentation <Icon name="diagonal" size={13} /></Link>
        </div>
      </section>
    </main>
    <footer className="section-shell landing-footer">
      <div className="landing-footer-main">
        <div className="footer-identity">
          <Link href="/" className="brand"><Mark /><span>skeuomorphism.</span></Link>
        </div>
        <nav aria-label="Footer navigation">
          <div className="landing-footer-group">
            <h2>Explore</h2>
            <Link href="/docs#components">Components</Link>
            <Link href="/docs#blocks">Blocks</Link>
            <Link href="/templates">Templates</Link>
          </div>
          <div className="landing-footer-group">
            <h2>Resources</h2>
            <Link href="/docs/skeuomorphism">Skeuomorphism guide</Link>
            <Link href="/docs/testimonial-carousel">Carousel demo</Link>
            <a href={repo} target="_blank" rel="noreferrer">GitHub <Icon name="diagonal" size={13} /></a>
          </div>
        </nav>
      </div>
      <div className="landing-footer-bottom">
        <p className="footer-credit">
          Crafted by <a href="https://gavin-soares.vercel.app/">Gavin Soares</a>
          {" & "}
          <a href="https://russeldanielpaul.is-a.dev/">Russel Daniel Paul</a>
        </p>
        <a className="landing-back-top" href="#top">Back to top <Icon name="up" size={13} /></a>
      </div>
    </footer>
  </>;
}
