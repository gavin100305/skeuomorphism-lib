"use client";

import { useState } from "react";
import Link from "next/link";
import { Icon } from "./icons";
import Hero from "./hero/Hero";
import DeskNav from "./hero/DeskNav";
import { ProjectPreview } from "./landing-showcase";
import { TryComponents } from "./landing-try-components";
import { CodeExample } from "./landing-code";
import { Testimonials } from "./landing-testimonials";
import { useScrollReveal } from "./landing-motion";

const repo = "https://github.com/gavin100305/skeuomorphism-lib";
function Mark() {
  return <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>;
}
export default function Landing() {
  const [messageSent, setMessageSent] = useState(false);
  useScrollReveal();
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <span id="top" />
    <DeskNav repo={repo} />
    <main id="main">
      <Hero />
      <TryComponents />
      <section id="getting-started" className="getting-started section-shell">
        <div className="start-copy" data-reveal><span className="eyebrow">FROM PREVIEW TO PROJECT</span><h2>Your code.<br />Your finishing touch.</h2><p>Choose a component. Make it your own.<br />The details should be yours to change.</p><Link href="/docs#getting-started" className="text-link">Installation guide <Icon name="diagonal" size={16} /></Link><span className="availability">Install components through the shadcn CLI. Source and usage examples are ready in the docs.</span></div>
        <CodeExample />
      </section>
      <section id="blocks" className="blocks-section section-shell"><div className="section-intro" data-reveal><div><span className="eyebrow">PIECES THAT BELONG TOGETHER</span><h2>Beyond the button.</h2></div><p>Building towards complete sections.<br />The same attention, at a bigger scale.</p></div><div className="block-grid"><article className="block-card" data-reveal><ProjectPreview /><div className="block-caption"><h3><Link href="/docs/photo-carousel">Photo carousel <Icon name="diagonal" size={13} /></Link></h3><span>VIEW COMPONENT</span></div></article><article className="block-card" data-reveal><form className="contact-mini" onSubmit={e => { e.preventDefault(); setMessageSent(true); }}><span className="contact-mini-title">Start a conversation.</span><label htmlFor="block-message">Your message</label><textarea id="block-message" placeholder="I have something in mind…" rows={2} required onChange={() => setMessageSent(false)} /><button className="tactile primary" type="submit">{messageSent ? "Demo complete" : "Try the form"} <Icon name={messageSent ? "check" : "arrow"} size={16} /></button><span className="demo-notice" aria-live="polite">{messageSent ? "Nothing sent. Just a little interaction." : "Interactive preview · no email is sent"}</span></form><div className="block-caption"><h3><Link href="/docs/contact-form">Contact form <Icon name="diagonal" size={13} /></Link></h3><span>VIEW COMPONENT</span></div></article></div></section>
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
