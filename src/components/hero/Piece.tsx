import { memo, useEffect, useRef, type ReactNode } from "react";
import { cubicBezier, motion, spring, useDragControls, useMotionValue } from "framer-motion";
import type { Bounds, Desk, PieceSpec, Slot } from "./usePieceLayout";

export const SETTLE = 0.28;
const ease = cubicBezier(0.22, 1, 0.36, 1);
const settleSpring = { type: "spring", stiffness: 120, damping: 18, mass: 1 } as const;

type Timing = { intro: number; bounce: number; arcHeight: number };
type Props = {
  piece: PieceSpec;
  slot: Slot;
  origin: Desk["origin"];
  exclusion: Bounds;
  quick: boolean;
  reduced: boolean;
  duration: number;
  timing: Timing;
  children: ReactNode;
};

const transform = (x: number, y: number, angle = 0, scale = 1) =>
  `translate3d(${x}px, ${y}px, 0) rotate(${angle}deg) scale(${scale})`;

export const Piece = memo(function Piece({ piece, slot, origin, exclusion, quick, reduced, duration, timing, children }: Props) {
  const sampleWidth = piece.sampleWidth ?? piece.width;
  const sampleScale = piece.width / sampleWidth;
  const drag = useDragControls();
  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);
  const dragging = useRef(false);
  const anchor = useRef<HTMLDivElement>(null);
  const flight = useRef<HTMLDivElement>(null);
  const shadow = useRef<HTMLDivElement>(null);
  const sample = useRef<HTMLDivElement>(null);
  const hasLanded = useRef(false);

  useEffect(() => {
    const preview = sample.current;
    if (!preview) return;
    const removeTabStops = () => {
      preview.querySelectorAll<HTMLElement>("button, input, [tabindex]").forEach((control) => {
        if (control.tabIndex !== -1) control.tabIndex = -1;
      });
    };
    removeTabStops();
    const observer = new MutationObserver(removeTabStops);
    observer.observe(preview, { subtree: true, childList: true, attributes: true, attributeFilter: ["tabindex"] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const node = flight.current;
    const ground = shadow.current;
    const wrapper = anchor.current;
    if (!node || !ground || !wrapper) return;
    const rest = transform(0, 0, slot.angle);
    const restShadow = transform(0, 3);
    const finish = () => {
      node.style.transform = rest;
      node.style.opacity = "1";
      ground.style.transform = restShadow;
      ground.style.opacity = "0.52";
      wrapper.dataset.landed = "true";
      hasLanded.current = true;
    };
    if (reduced || hasLanded.current) {
      dragX.jump(0);
      dragY.jump(0);
      finish();
      return;
    }

    wrapper.dataset.landed = "false";
    const x = origin.x - slot.x;
    const y = origin.y - slot.y;
    const spin = slot.spin * (quick ? 0.23 : 1);
    const arc = slot.distance * timing.arcHeight * (quick ? 0.4 : 1) * (1.12 - piece.weight * 0.22);
    const rebound = timing.bounce * (1 - piece.weight * 0.72) * (quick ? 0.45 : 1);
    const start = { transform: transform(x, y, slot.angle - spin, 0.6), opacity: 0 };
    const startShadow = { transform: transform(x + 5, y + 10, 0, 1.35), opacity: 0 };
    const lead = quick ? timing.intro / 3 : timing.intro;
    const launch = lead + slot.delay * (quick ? 0.32 : 1);
    const flightEnd = launch + duration;
    const total = flightEnd + SETTLE;
    const pose = (at: number, values: Keyframe) => ({ ...values, offset: at / total });
    // Fade the specimen itself near the copy. The mat and heading stay unobscured.
    const visibleAt = (dx: number, dy: number, scale: number) => {
      const px = slot.x + dx;
      const py = slot.y + dy;
      const gapX = Math.max(exclusion.left - px, px - exclusion.right, 0);
      const gapY = Math.max(exclusion.top - py, py - exclusion.bottom, 0);
      const radius = Math.min(piece.width, piece.height) * slot.scale * scale / 2;
      return Math.max(0, Math.min(1, (Math.hypot(gapX, gapY) - radius * 0.58) / 28));
    };
    dragX.jump(0);
    dragY.jump(0);

    // Sample Motion's spring once so the complete flight can run on the compositor.
    const landing = spring({ keyframes: [0, 0], velocity: -rebound * 26, stiffness: 120, damping: 18, mass: 1 });
    const landingFrames = Array.from({ length: 7 }, (_, index) => {
      const time = SETTLE * (index + 1) / 7;
      const lift = index === 6 ? 0 : Math.max(-rebound, Math.min(0, landing.next(time * 1000).value));
      return pose(flightEnd + time, { transform: transform(0, lift, slot.angle), opacity: 1 });
    });
    // Bake the arc and easing into transform keyframes so no JS runs between frames.
    const flightFrames = [0, 0.04, 0.08, 0.12, 0.17, 0.23, 0.30, 0.37, 0.45, 0.52, 0.60, 0.70, 0.80, 0.90, 1]
      .map((time) => {
        const progress = ease(time);
        const phase = time <= 0.45 ? time / 0.9 : 0.5 + (time - 0.45) / 1.1;
        const lift = Math.sin(phase * Math.PI);
        const peak = quick ? 1.02 : 1.06;
        const scale = time <= 0.45 ? 0.6 + (peak - 0.6) * ease(time / 0.45)
          : 1 + (peak - 1) * (1 - (time - 0.45) / 0.55) ** 2;
        const dx = x * (1 - progress);
        const dy = y * (1 - progress) - arc * lift;
        return pose(launch + duration * time, {
          transform: transform(dx, dy, slot.angle - spin * (1 - progress), scale),
          opacity: Math.min(1, time * 8, visibleAt(dx, dy, scale) + Math.max(0, (time - 0.85) / 0.15)),
        });
      });
    const disc = node.animate([
      pose(0, start),
      ...flightFrames,
      ...landingFrames,
    ], { duration: total * 1000, fill: "both" });
    const cast = ground.animate([
      pose(0, startShadow),
      pose(launch, startShadow),
      pose(launch + duration * 0.25, { transform: transform(x * (1 - ease(0.25)) + 7, y * (1 - ease(0.25)) + 11, 0, 1.34), opacity: 0.18 * visibleAt(x * (1 - ease(0.25)), y * (1 - ease(0.25)), 1) }),
      pose(launch + duration * 0.75, { transform: transform(3, 9, 0, 1.2), opacity: 0.26 * visibleAt(3, 9, 1) }),
      pose(flightEnd, { transform: restShadow, opacity: 0.52 }),
      pose(total, { transform: restShadow, opacity: 0.52 }),
    ], { duration: total * 1000, fill: "both" });

    let active = true;
    void disc.finished.then(() => {
      if (!active) return;
      finish();
      disc.cancel();
      cast.cancel();
    }, () => {});
    return () => {
      active = false;
      disc.cancel();
      cast.cancel();
    };
  }, [slot, origin, exclusion, quick, reduced, duration, timing, piece, dragX, dragY]);

  return (
    <div ref={anchor} className="desk-piece-anchor" data-piece={piece.id} data-landed="false"
      style={{ left: slot.left, top: slot.top, width: piece.width * slot.scale, height: piece.height * slot.scale }}>
      <div className="desk-piece-parallax" style={{ "--desk-depth": reduced ? 0 : 3 + piece.weight * 7 } as React.CSSProperties}>
        <motion.div className="desk-piece-drag" style={{ x: dragX, y: dragY }}
          drag dragControls={drag} dragListener={false} dragConstraints={slot.dragBounds}
          dragElastic={reduced ? 0 : 0.1} dragMomentum={!reduced}
          dragTransition={{ power: 0.15, timeConstant: 300, bounceStiffness: 120, bounceDamping: 18 }}
          onDragStart={() => { dragging.current = true; anchor.current?.setAttribute("data-dragging", ""); }}
          onDragEnd={() => { anchor.current?.removeAttribute("data-dragging"); }}
          onPointerDown={(event) => {
            dragging.current = false;
            if (anchor.current?.dataset.landed !== "true" || (event.target as Element).closest(".sk-rotary-control, .sk-timer-dial, input[type='range']")) return;
            drag.start(event);
          }}
          onClickCapture={(event) => {
            if (!dragging.current) return;
            event.preventDefault();
            event.stopPropagation();
          }}
          whileDrag={reduced ? undefined : { scale: 1.04 }}
          transition={reduced ? { duration: 0 } : settleSpring}>
          <div ref={shadow} className="desk-piece-shadow"><i /></div>
          <div ref={flight} className="desk-piece-flight">
            <div ref={sample} className="desk-piece-sample" onFocusCapture={(event) => event.target.blur()}
              style={{
                width: sampleWidth,
                height: piece.height / sampleScale,
                transform: `translate3d(-50%, -50%, 0) scale(${slot.scale * sampleScale})`,
              }}>
              {children}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
});
