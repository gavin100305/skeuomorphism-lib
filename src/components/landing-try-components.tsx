"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { vinylTracks } from "@/data/vinyl-tracks";
import { Icon } from "./icons";
import { SkeuoButton } from "./skeuomorphic/skeuo-button";
import { SkeuoCheckbox } from "./skeuomorphic/skeuo-checkbox";
import { SkeuoFocusTimer } from "./skeuomorphic/skeuo-focus-timer";
import { SkeuoInput, SkeuoTextarea } from "./skeuomorphic/skeuo-input";
import { SkeuoRadioGroup } from "./skeuomorphic/skeuo-radio-group";
import { SkeuoRotaryKnob } from "./skeuomorphic/skeuo-rotary-knob";
import { SkeuoReceiptPrinter } from "./skeuomorphic/skeuo-receipt-printer";
import { SkeuoSlider } from "./skeuomorphic/skeuo-slider";
import { SkeuoSwitch } from "./skeuomorphic/skeuo-switch";
import { SkeuoTabs } from "./skeuomorphic/skeuo-tabs";
import { SkeuoVinylPlayer } from "./skeuomorphic/skeuo-vinyl-player";
import "./landing-try-components.css";

const demos = [
  { title: "Everyday controls", slug: "controls", docs: null, instruction: "Press, flip, slide, and turn." },
  { title: "Form controls", slug: "forms", docs: null, instruction: "Try typing, picking an option, and switching tabs." },
  { title: "Vinyl player", slug: "vinyl-player", docs: "Vinyl player", instruction: "Drop the needle or press play." },
  { title: "Focus session", slug: "focus-timer", docs: "Focus timer", instruction: "Build a short checklist, then start the timer." },
  { title: "Print a note", slug: "receipt-printer", docs: "Receipt printer", instruction: "Write a note, print it, and tear it off." },
];

const initialTasks = [
  { id: 0, title: "Pick one task", done: false },
  { id: 1, title: "Close distractions", done: false },
];
const deliveryOptions = [
  { value: "email", label: "Email" },
  { value: "inbox", label: "In-app inbox" },
  { value: "none", label: "No updates" },
];
const digestTabs = [
  { value: "daily", label: "Daily", content: "One summary each day." },
  { value: "weekly", label: "Weekly", content: "One summary each week." },
];
const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToMotion(update: () => void) {
  const media = window.matchMedia(reducedMotionQuery);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}

function ControlBento() {
  const [presses, setPresses] = useState(0);
  const [enabled, setEnabled] = useState(true);
  const [checked, setChecked] = useState(false);
  const [slider, setSlider] = useState(48);
  const [dial, setDial] = useState(62);

  return (
    <div className="try-components-bento">
      <section className="try-components-tile try-components-tile-buttons" aria-labelledby="try-buttons-title">
        <h4 id="try-buttons-title"><Link href="/docs/button">Buttons <Icon name="diagonal" size={13} /></Link></h4>
        <div className="try-components-button-row">
          <SkeuoButton variant="primary" onClick={() => setPresses((count) => count + 1)}>Press me</SkeuoButton>
          <SkeuoButton square aria-label="Reset press count" onClick={() => setPresses(0)}><Icon name="reset" size={16} /></SkeuoButton>
          <output>{presses} {presses === 1 ? "press" : "presses"}</output>
        </div>
      </section>
      <section className="try-components-tile try-components-tile-toggles" aria-labelledby="try-toggles-title">
        <h4 id="try-toggles-title"><Link href="/docs/switch">Switches <Icon name="diagonal" size={13} /></Link></h4>
        <div className="try-components-toggle-row">
          <SkeuoSwitch aria-label="Demo switch" checked={enabled} onCheckedChange={setEnabled} />
          <SkeuoCheckbox label="Check" checked={checked} onCheckedChange={setChecked} />
        </div>
      </section>
      <section className="try-components-tile try-components-tile-slider" aria-labelledby="try-slider-title">
        <h4 id="try-slider-title"><Link href="/docs/slider">Slider <Icon name="diagonal" size={13} /></Link></h4>
        <div className="try-components-slider-row">
          <SkeuoSlider aria-label="Demo slider" value={slider} onValueChange={setSlider} />
          <output>{slider}%</output>
        </div>
      </section>
      <section className="try-components-tile try-components-tile-dial" aria-labelledby="try-dial-title">
        <h4 id="try-dial-title"><Link href="/docs/rotary-knob">Rotary knob <Icon name="diagonal" size={13} /></Link></h4>
        <SkeuoRotaryKnob label="Level" value={dial} onValueChange={setDial} formatValue={(value) => `${value}%`} />
      </section>
    </div>
  );
}

function FormBento() {
  const [delivery, setDelivery] = useState("email");
  const [digest, setDigest] = useState("weekly");

  return (
    <div className="try-components-bento try-components-form-bento">
      <section className="try-components-tile try-components-tile-input" aria-labelledby="try-input-title">
        <h4 id="try-input-title"><Link href="/docs/input">Text input <Icon name="diagonal" size={13} /></Link></h4>
        <div className="try-components-field">
          <label htmlFor="try-form-name">Display name</label>
          <SkeuoInput id="try-form-name" placeholder="Type a name" autoComplete="off" />
        </div>
      </section>
      <section className="try-components-tile try-components-tile-note" aria-labelledby="try-note-title">
        <h4 id="try-note-title"><Link href="/docs/input">Textarea <Icon name="diagonal" size={13} /></Link></h4>
        <div className="try-components-field">
          <label htmlFor="try-form-note">Note</label>
          <SkeuoTextarea id="try-form-note" rows={2} placeholder="Write a short note…" />
        </div>
      </section>
      <section className="try-components-tile try-components-tile-radio" aria-labelledby="try-radio-title">
        <h4 id="try-radio-title"><Link href="/docs/radio-group">Radio group <Icon name="diagonal" size={13} /></Link></h4>
        <SkeuoRadioGroup label="Delivery method" options={deliveryOptions} value={delivery} onValueChange={setDelivery} />
      </section>
      <section className="try-components-tile try-components-tile-tabs" aria-labelledby="try-tabs-title">
        <h4 id="try-tabs-title"><Link href="/docs/tabs">Tabs <Icon name="diagonal" size={13} /></Link></h4>
        <SkeuoTabs label="Digest frequency" items={digestTabs} value={digest} onValueChange={setDigest} />
      </section>
    </div>
  );
}

function FocusBento() {
  const [tasks, setTasks] = useState(initialTasks);
  const [draft, setDraft] = useState("");
  const nextTaskId = useRef(initialTasks.length);

  return (
    <div className="try-components-bento try-components-focus-bento">
      <div className="try-components-tile try-components-tile-timer">
        <SkeuoFocusTimer heading="Focus timer" badge="" />
      </div>
      <section className="try-components-tile try-components-tile-tasks" aria-labelledby="try-tasks-title">
        <h4 id="try-tasks-title">Checklist <span>{tasks.filter((task) => task.done).length}/{tasks.length}</span></h4>
        <div className="try-components-task-list">
          {tasks.map((task) => (
            <SkeuoCheckbox key={task.id} label={task.title} checked={task.done}
              onCheckedChange={(done) => setTasks((current) =>
                current.map((item) => item.id === task.id ? { ...item, done } : item))} />
          ))}
        </div>
      </section>
      <form className="try-components-tile try-components-tile-add-task" onSubmit={(event) => {
        event.preventDefault();
        const title = draft.trim();
        if (!title) return;
        const task = { id: nextTaskId.current++, title, done: false };
        setTasks((current) => [...current, task]);
        setDraft("");
      }}>
        <label htmlFor="try-new-task">New task</label>
        <div className="try-components-add-row">
          <SkeuoInput id="try-new-task" placeholder="What will you work on?" maxLength={60}
            value={draft} onChange={(event) => setDraft(event.target.value)} />
          <SkeuoButton type="submit" variant="primary" square aria-label="Add task" disabled={!draft.trim()}>
            <Icon name="plus" size={18} />
          </SkeuoButton>
        </div>
      </form>
    </div>
  );
}

function PrintBento() {
  const [title, setTitle] = useState("A little reminder");
  const [note, setNote] = useState("Make time for the small things.");

  return (
    <div className="try-components-bento try-components-print-bento">
      <div className="try-components-tile try-components-tile-print-title">
        <div className="try-components-field">
          <label htmlFor="try-print-title">Heading</label>
          <SkeuoInput id="try-print-title" value={title} maxLength={48}
            onChange={(event) => setTitle(event.target.value)} />
        </div>
      </div>
      <div className="try-components-tile try-components-tile-print-note">
        <div className="try-components-field">
          <label htmlFor="try-print-note">Note</label>
          <SkeuoTextarea id="try-print-note" value={note} maxLength={160} rows={3}
            onChange={(event) => setNote(event.target.value)} />
        </div>
      </div>
      <div className="try-components-tile try-components-tile-printer">
        <h4>Printer</h4>
        <SkeuoReceiptPrinter label="Note printer">
          {title.trim() && <strong>{title.trim()}</strong>}
          {note.trim() && <p className="try-components-printed-note">{note.trim()}</p>}
        </SkeuoReceiptPrinter>
      </div>
    </div>
  );
}

export function TryComponents() {
  const [active, setActive] = useState(0);
  const [autoplay, setAutoplay] = useState<boolean | null>(null);
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const gallery = useRef<HTMLDivElement>(null);
  const rotation = useRef<HTMLButtonElement>(null);
  const reducedMotion = useSyncExternalStore(subscribeToMotion,
    () => window.matchMedia(reducedMotionQuery).matches, () => true);
  const rotating = autoplay ?? !reducedMotion;
  const demo = demos[active];

  useEffect(() => {
    const element = gallery.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= 0.3), { threshold: 0.3 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!rotating || !visible || hovered) return;
    const cycle = window.setInterval(() => {
      if (!document.hidden) setActive((index) => (index + 1) % demos.length);
    }, 8000);
    return () => window.clearInterval(cycle);
  }, [rotating, visible, hovered]);

  function step(direction: number) {
    setAutoplay(false);
    setActive((index) => (index + direction + demos.length) % demos.length);
  }

  return (
    <section id="components" className="section-shell try-components-section" aria-labelledby="try-components-title">
      <header className="try-components-intro">
        <h2 id="try-components-title">Try the components</h2>
        <Link href="/docs#components" className="text-link">
          Browse all components <Icon name="arrow" size={16} />
        </Link>
      </header>

      <div ref={gallery} className="try-components-gallery" role="region" aria-roledescription="carousel" aria-label="Interactive demos"
        onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
        onPointerLeave={() => setHovered(false)}
        onFocusCapture={(event) => { if (!rotation.current?.contains(event.target)) setAutoplay(false); }}
        onPointerDownCapture={(event) => { if (!rotation.current?.contains(event.target as Node)) setAutoplay(false); }}>
        <div className="try-components-caption">
          <div aria-live={rotating ? "off" : "polite"} aria-atomic="true">
            <h3>{demo.title}</h3>
            <p>{demo.instruction}</p>
          </div>
          {demo.docs && (
            <Link href={`/docs/${demo.slug}`} className="text-link">
              {demo.docs} docs <Icon name="diagonal" size={14} />
            </Link>
          )}
        </div>

        <div className="try-components-slide" id="try-components-slide" data-demo={demo.slug} role="group" aria-roledescription="slide"
          aria-label={`${demo.title}, ${active + 1} of ${demos.length}`}>
          <div className="try-components-stage">
            <div className="try-components-bento-wrap" hidden={demo.slug !== "controls"}><ControlBento /></div>
            <div className="try-components-bento-wrap" hidden={demo.slug !== "forms"}><FormBento /></div>
            {demo.slug === "vinyl-player" && <div className="try-components-record"><SkeuoVinylPlayer tracks={vinylTracks} /></div>}
            <div className="try-components-bento-wrap" hidden={demo.slug !== "focus-timer"}><FocusBento /></div>
            <div className="try-components-bento-wrap" hidden={demo.slug !== "receipt-printer"}><PrintBento /></div>
          </div>
        </div>

        <div className="try-components-rail">
          <div className="try-components-selector" role="group" aria-label="Select a demo">
            {demos.map(({ title, slug }, index) => (
              <button key={slug} type="button" aria-pressed={index === active} aria-controls="try-components-slide"
                onClick={() => { setAutoplay(false); setActive(index); }}>
                {title}
              </button>
            ))}
          </div>

          <div className="try-components-controls">
            <button ref={rotation} type="button" aria-label={rotating ? "Pause autoplay" : "Start autoplay"}
              title={rotating ? "Pause autoplay" : "Start autoplay"} onClick={() => setAutoplay(!rotating)}>
              <Icon name={rotating ? "pause" : "play"} size={17} />
            </button>
            <button type="button" aria-label="Previous demo" aria-controls="try-components-slide" onClick={() => step(-1)}>
              <Icon name="chevron" size={20} style={{ transform: "rotate(180deg)" }} />
            </button>
            <button type="button" aria-label="Next demo" aria-controls="try-components-slide" onClick={() => step(1)}>
              <Icon name="chevron" size={20} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
