"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import type { PointerEvent, ReactNode } from "react";
import { useReceiptSound } from "./skeuo-receipt-sound";
import "./styles/skeuo-receipt-printer.css";

export type SkeuoReceiptPrinterProps = {
  /** Receipt content. Captured when either manual or automatic printing starts. */
  children: ReactNode;
  label?: string;
  /** Print once per activation when the printer is available. */
  autoPrint?: boolean;
  /** Play the feed, paper movement, and tear sounds when browser audio is available. */
  sound?: boolean;
};

type Phase = "idle" | "pressing" | "feeding" | "ready" | "loose" | "tearing" | "torn";

const canAnimate = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const tearStart = 24;
const tearDistance = 68;

export function SkeuoReceiptPrinter({
  children,
  label = "Receipt printer",
  autoPrint = false,
  sound = false,
}: SkeuoReceiptPrinterProps) {
  const playSound = useReceiptSound(sound);
  const [phase, setPhase] = useState<Phase>("idle");
  const [receipt, setReceipt] = useState<ReactNode>(null);
  const motion = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const rollBay = useRef<HTMLDivElement>(null);
  const printKey = useRef<HTMLButtonElement>(null);
  const gesture = useRef<{
    pointer: number;
    x: number;
    y: number;
    side: -1 | 1;
    initialProgress: number;
    ripSoundPlayed?: boolean;
    detachedAt?: { x: number; y: number };
  } | null>(null);
  const rip = useRef<{ progress: number; side: -1 | 1 }>({ progress: 0, side: 1 });
  const suppressClick = useRef(false);
  const restoreFocus = useRef(false);
  const automaticPrintStarted = useRef(false);
  const canPrint = phase === "idle" || phase === "torn";

  useEffect(() => {
    if (!autoPrint) {
      automaticPrintStarted.current = false;
      return;
    }
    if (!canPrint || automaticPrintStarted.current) return;

    const start = window.setTimeout(() => {
      automaticPrintStarted.current = true;
      setReceipt(children);
      setPhase("pressing");
    }, 0);

    return () => window.clearTimeout(start);
  }, [autoPrint, canPrint, children]);

  useEffect(() => {
    if (phase !== "pressing") return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const release = window.setTimeout(() => {
      playSound("feed");
      setPhase("feeding");
    }, reducedMotion ? 0 : 170);
    return () => window.clearTimeout(release);
  }, [phase, playSound]);

  useLayoutEffect(() => {
    const paper = sheet.current;
    const carrier = motion.current;
    if (phase !== "feeding" || !paper || !carrier) return;

    const animate = canAnimate();
    rip.current = { progress: 0, side: 1 };
    gsap.set(carrier, {
      transformPerspective: 650,
      transformOrigin: "50% 0%",
      x: 0,
      y: 0,
      rotation: 0,
      skewX: 0,
      rotationX: 0,
      scaleY: 1,
      "--sk-receipt-crease": 0,
      "--sk-receipt-rip-left": "100%",
      "--sk-receipt-rip-right": "0%",
    });
    const feed = gsap.timeline({
      onComplete: () => {
        setPhase("ready");
      },
    });
    if (animate) {
      feed.fromTo(paper,
        { yPercent: -100, clipPath: "inset(100% -18px -18px)" },
        { yPercent: 0, clipPath: "inset(0% -18px -18px)", duration: .85, ease: "power2.inOut" },
      );
      if (rollBay.current) {
        feed.to(rollBay.current, {
          "--sk-receipt-roll-travel": "+=36px",
          duration: .85,
          ease: "power2.inOut",
        }, 0);
      }
      feed.fromTo(carrier,
        { rotationX: -10, "--sk-receipt-crease": .25 },
        { rotationX: 0, "--sk-receipt-crease": 0, duration: .35, ease: "power2.out" },
        .5,
      );
    } else {
      feed.set(paper, { yPercent: 0, clipPath: "inset(0% -18px -18px)" });
    }

    return () => { feed.kill(); };
  }, [phase]);

  useEffect(() => {
    const carrier = motion.current;
    if (phase !== "tearing" || !carrier) return;
    const animated = canAnimate();
    const direction = rip.current.side;
    const fall = gsap.timeline({ onComplete: () => setPhase("torn") });
    fall.set(carrier, {
      "--sk-receipt-rip-left": "0%",
      "--sk-receipt-rip-right": "0%",
    });
    fall.to(carrier, {
      y: Math.max(120, Math.min(260, carrier.offsetHeight * .9)),
      x: direction * 32,
      rotation: direction * 13,
      rotationX: 20,
      skewX: 0,
      scaleY: 1,
      "--sk-receipt-crease": .22,
      duration: animated ? .46 : 0,
      ease: "power2.in",
    });
    fall.to(carrier, { opacity: 0, duration: animated ? .23 : 0, ease: "power1.in" }, animated ? .19 : 0);
    return () => { fall.kill(); };
  }, [phase]);

  useEffect(() => {
    const carrier = motion.current;
    if (!carrier || (phase !== "ready" && phase !== "loose")) return;
    if (phase === "ready" && sheet.current) gsap.set(sheet.current, { clearProps: "clipPath,transform" });
    return () => { gsap.killTweensOf(carrier); };
  }, [phase]);

  useEffect(() => {
    if (phase === "torn" && restoreFocus.current) {
      restoreFocus.current = false;
      printKey.current?.focus({ preventScroll: true });
    }
  }, [phase]);

  function print() {
    playSound("feed");
    setReceipt(children);
    setPhase("feeding");
  }

  function tear(focusPrint: boolean) {
    if (phase !== "ready") return;
    playSound("tear");
    restoreFocus.current = focusPrint;
    setPhase("tearing");
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (phase !== "ready" || !event.isPrimary || event.button !== 0) return;
    const target = event.target instanceof Element ? event.target : null;
    const control = target?.closest("button, a, input, select, textarea, [contenteditable], [role='button']");
    if (control && !control.classList.contains("sk-receipt-tear")) return;

    suppressClick.current = false;
    const bounds = event.currentTarget.getBoundingClientRect();
    const side = rip.current.progress > 0
      ? rip.current.side
      : event.clientX < bounds.left + bounds.width / 2 ? -1 : 1;
    gesture.current = {
      pointer: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      side,
      initialProgress: rip.current.progress,
    };
    (control ?? event.currentTarget).setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const start = gesture.current;
    const carrier = motion.current;
    if (start?.pointer !== event.pointerId || !carrier) return;

    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    const animate = canAnimate();

    if (start.detachedAt) {
      if (animate) gsap.to(carrier, {
        x: gsap.utils.clamp(-54, 54, event.clientX - start.detachedAt.x),
        y: gsap.utils.clamp(10, 76, 13 + event.clientY - start.detachedAt.y),
        rotation: start.side * 5,
        duration: .13,
        ease: "power2.out",
        overwrite: true,
      });
      return;
    }

    const distance = Math.hypot(x, Math.max(0, y));
    if (distance > 6 && !suppressClick.current) {
      suppressClick.current = true;
      playSound("rustle");
    }
    const progress = Math.max(
      rip.current.progress,
      Math.min(1, start.initialProgress + (distance - tearStart) / (tearDistance - tearStart)),
    );
    if (!start.ripSoundPlayed && progress > rip.current.progress) {
      start.ripSoundPlayed = true;
      playSound("tear");
    }
    rip.current = { progress, side: start.side };
    const exposed = `${(1 - progress) * 100}%`;

    if (progress >= 1) {
      restoreFocus.current = event.currentTarget.contains(document.activeElement);
      start.detachedAt = { x: event.clientX, y: event.clientY };
      gsap.set(carrier, {
        y: 13,
        rotation: animate ? start.side * 5 : 0,
        skewX: 0,
        scaleY: 1,
        "--sk-receipt-rip-left": "0%",
        "--sk-receipt-rip-right": "0%",
      });
      setPhase("loose");
      return;
    }

    if (animate) gsap.to(carrier, {
      transformOrigin: start.side === 1 ? "0% 0%" : "100% 0%",
      rotation: start.side * (Math.min(distance / tearStart, 1) * 1.4 + progress * 7),
      skewX: gsap.utils.clamp(-6, 6, x * .07),
      "--sk-receipt-crease": Math.min(.58, distance / 120),
      "--sk-receipt-rip-left": start.side === 1 ? exposed : "0%",
      "--sk-receipt-rip-right": start.side === -1 ? exposed : "0%",
      duration: .12,
      ease: "power2.out",
      overwrite: true,
    });
  }

  function releaseDrag(event: PointerEvent<HTMLDivElement>) {
    const start = gesture.current;
    if (start?.pointer !== event.pointerId) return;
    gesture.current = null;
    if (start.detachedAt) {
      setPhase("tearing");
      return;
    }

    const carrier = motion.current;
    if (!carrier || !canAnimate()) return;
    const exposed = `${(1 - rip.current.progress) * 100}%`;
    gsap.to(carrier, {
      rotation: start.side * rip.current.progress * 3,
      skewX: 0,
      "--sk-receipt-crease": 0,
      "--sk-receipt-rip-left": start.side === 1 ? exposed : "0%",
      "--sk-receipt-rip-right": start.side === -1 ? exposed : "0%",
      duration: .3,
      ease: "power3.out",
      overwrite: true,
    });
  }

  const status = {
    idle: "Ready to print",
    pressing: "Printing receipt",
    feeding: "Printing receipt",
    ready: "Receipt ready to tear off",
    loose: "Receipt detached",
    tearing: "Receipt detached",
    torn: "Receipt detached",
  }[phase];

  return (
    <div className="sk-receipt-printer" data-sk-root="" data-phase={phase} role="group" aria-label={label}>
      <div className="sk-receipt-roll-bay" ref={rollBay} aria-hidden="true">
        <div className="sk-receipt-leader" />
        <div className="sk-receipt-spool" />
      </div>
      <div className="sk-receipt-controls">
        <div className="sk-receipt-console">
          <button ref={printKey} type="button" className="sk-receipt-print" disabled={!canPrint} onClick={print}>
            Print
          </button>
          <span className="sk-receipt-light" aria-hidden="true" />
        </div>
      </div>
      <div className="sk-receipt-cutter" aria-hidden="true">
        <div className="sk-receipt-slot">
          <span className="sk-receipt-roll" />
        </div>
      </div>
      {phase !== "idle" && phase !== "pressing" && phase !== "torn" && (
        <div className="sk-receipt-sheet-motion" ref={motion}>
          <div
            className="sk-receipt-sheet"
            ref={sheet}
            inert={phase === "feeding" || phase === "tearing"}
            onPointerDown={startDrag}
            onPointerMove={moveDrag}
            onPointerUp={releaseDrag}
            onPointerCancel={releaseDrag}
            onLostPointerCapture={releaseDrag}
          >
            <div className="sk-receipt-content">{receipt}</div>
            <div className="sk-receipt-grip">
              {(phase === "ready" || phase === "loose") && (
                <button
                  type="button"
                  className="sk-receipt-tear"
                  data-sound="off"
                  onClick={(event) => {
                    if (!suppressClick.current || event.detail === 0) tear(true);
                  }}
                >
                  Tear off
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      <span className="sk-receipt-status" role="status">{status}</span>
    </div>
  );
}
