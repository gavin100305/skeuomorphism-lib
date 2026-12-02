import { memo, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { useReducedMotion } from "framer-motion";
import { Icon } from "../icons";
import { SkeuoFocusTimer } from "../skeuomorphic/skeuo-focus-timer";
import { SkeuoVinylPlayer } from "../skeuomorphic/skeuo-vinyl-player";
import { vinylTracks } from "@/data/vinyl-tracks";
import { SkeuoRadioGroup } from "../skeuomorphic/skeuo-radio-group";
import { SkeuoButton } from "../skeuomorphic/skeuo-button";
import { SkeuoCheckbox } from "../skeuomorphic/skeuo-checkbox";
import { SkeuoInput } from "../skeuomorphic/skeuo-input";
import { SkeuoKeyButton } from "../skeuomorphic/skeuo-key-button";
import { SkeuoRotaryKnob } from "../skeuomorphic/skeuo-rotary-knob";
import { SkeuoSlider } from "../skeuomorphic/skeuo-slider";
import { SkeuoSurface } from "../skeuomorphic/skeuo-surface";
import { SkeuoSwitch } from "../skeuomorphic/skeuo-switch";
import { SkeuoTabs } from "../skeuomorphic/skeuo-tabs";
import { Piece, SETTLE } from "./Piece";
import type { BurstTimeline } from "./HeroArtwork";
import { placePieces, usePieceLayout, type PieceSpec } from "./usePieceLayout";

// Times are seconds. arcHeight is a fraction of travel, bounce is in pixels, spinRange is in degrees.
export const BURST = {
  burstDuration: 2.2,
  stagger: 0.066,
  arcHeight: 0.15,
  bounce: 3.5,
  spinRange: [90, 270] as const,
  intro: 0.3,
  quickDuration: 0.52,
  desktopCount: 14,
  mobileCount: 6,
  spread: 34,
};

const pieces: readonly PieceSpec[] = [
  { id: "vinyl", width: 226, height: 190, sampleWidth: 560, weight: 1, band: "left", anchor: [0.44, 0.29], mobile: [0.19, "top"] },
  { id: "timer", width: 147, height: 225, sampleWidth: 235, weight: 0.92, band: "right", anchor: [0.61, 0.70], mobile: [0.80, "bottom"] },
  { id: "knob", width: 112, height: 174, sampleWidth: 225, weight: 0.62, band: "top", anchor: [0.22, 0.43], mobile: [0.53, "bottom"] },
  { id: "switch", width: 80, height: 46, weight: 0.41, band: "right", anchor: [0.34, 0.18], mobile: [0.81, "top"] },
  { id: "key-green", width: 57, height: 54, weight: 0.16, band: "top", anchor: [0.49, 0.62], mobile: [0.54, "top"] },
  { id: "radio", width: 138, height: 111, sampleWidth: 222, weight: 0.53, band: "bottom", anchor: [0.84, 0.48], mobile: [0.16, "bottom"] },
  { id: "slider", width: 137, height: 69, weight: 0.43, band: "bottom", anchor: [0.19, 0.50] },
  { id: "tabs", width: 116, height: 50, weight: 0.35, band: "top", anchor: [0.83, 0.36] },
  { id: "key-arrow", width: 53, height: 51, weight: 0.13, band: "right", anchor: [0.20, 0.88] },
  { id: "key-dot", width: 48, height: 48, weight: 0.12, band: "left", anchor: [0.24, 0.08] },
  { id: "checkbox", width: 55, height: 51, weight: 0.34, band: "right", anchor: [0.11, 0.49] },
  { id: "input", width: 112, height: 48, weight: 0.33, band: "left", anchor: [0.37, 0.90] },
  { id: "surface", width: 69, height: 60, weight: 0.40, band: "bottom", anchor: [0.49, 0.26] },
  { id: "button", width: 54, height: 54, weight: 0.15, band: "left", anchor: [0.32, 0.67] },
];

const frequencies = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
];

const padTabs = [{ value: "a", label: "A", content: null }, { value: "b", label: "B", content: null }];

function Sample({ id }: { id: string }) {
  const [checked, setChecked] = useState(true);
  const [value, setValue] = useState(62);
  const [tab, setTab] = useState("a");
  const [frequency, setFrequency] = useState("weekly");

  switch (id) {
    case "vinyl":
      return <SkeuoVinylPlayer tracks={vinylTracks} />;
    case "timer":
      return <SkeuoFocusTimer />;
    case "knob":
      return <SkeuoRotaryKnob label="Volume" value={value} onValueChange={setValue} formatValue={(amount) => `${amount}%`} />;
    case "switch":
      return <SkeuoSwitch aria-label="Focus mode" checked={checked} onCheckedChange={setChecked} />;
    case "slider":
      return <SkeuoSlider aria-label="Desk slider" value={value} onValueChange={setValue} />;
    case "checkbox":
      return <SkeuoCheckbox label="" aria-label="Desk checkbox" checked={checked} onCheckedChange={setChecked} />;
    case "tabs":
      return <SkeuoTabs label="Desk tabs" items={padTabs} value={tab} onValueChange={setTab} />;
    case "input":
      return <SkeuoInput aria-label="Desk input specimen" value="matte" readOnly />;
    case "surface":
      return <SkeuoSurface className="desk-surface"><Icon name="layers" size={24} /></SkeuoSurface>;
    case "radio":
      return <SkeuoRadioGroup label="Frequency" options={frequencies} value={frequency} onValueChange={setFrequency} />;
    case "button":
      return <SkeuoButton square aria-label="Toggle checkmark" aria-pressed={checked}
        onClick={() => setChecked(!checked)}><Icon name={checked ? "check" : "plus"} size={18} /></SkeuoButton>;
    default:
      return <SkeuoKeyButton className="desk-stamp-key" tone={id === "key-green" ? "accent" : "neutral"}
        aria-label="Desk keycap" onClick={() => setChecked(!checked)}>
        {id === "key-green" ? <Icon name={checked ? "plus" : "minus"} size={22} />
          : id === "key-arrow" ? <Icon name={checked ? "diagonal" : "arrow"} size={20} /> : checked ? "⌘" : "⌥"}
      </SkeuoKeyButton>;
  }
}

const specimens = new Map(pieces.map(({ id }) => [id, <Sample key={id} id={id} />]));

type Props = {
  mat: RefObject<HTMLElement | null>;
  copy: RefObject<HTMLDivElement | null>;
  source: RefObject<HTMLAnchorElement | null>;
  press: () => void;
  burstRef: RefObject<BurstTimeline | null>;
};

export const HeroPieces = memo(function HeroPieces({ mat, copy, source, press, burstRef }: Props) {
  const { desk, lock, unlock } = usePieceLayout(mat, copy, source);
  const reduced = useReducedMotion() === true;
  const layer = useRef<HTMLDivElement>(null);
  const [seed, repeat] = [desk?.seed, desk?.repeat];
  const quick = Boolean(repeat);
  const slots = useMemo(() => {
    if (!desk) return [];
    const pool = desk.width < 768 ? pieces.filter((piece) => piece.mobile).slice(0, BURST.mobileCount) : pieces.slice(0, BURST.desktopCount);
    const placed = placePieces(desk, pool, BURST.spread * (desk.width < 768 ? 0.6 : 1), BURST.stagger, BURST.spinRange);
    const farthest = Math.max(1, ...placed.map(({ slot }) => slot.distance));
    return placed.map(({ piece, slot }) => ({
      piece, slot,
      duration: quick ? BURST.quickDuration : Math.min(
        0.9 + 0.23 * slot.distance / farthest + 0.26 * piece.weight,
        BURST.burstDuration - slot.delay - SETTLE,
      ),
    }));
  }, [desk, quick]);

  useEffect(() => {
    if (seed === undefined) return;
    try { sessionStorage.setItem("skeuo-desk-seen", "yes"); } catch {}
    const scene = mat.current;
    if (!scene) return;
    lock();
    const lead = quick ? BURST.intro / 3 : BURST.intro;
    const deadline = quick ? BURST.quickDuration + BURST.desktopCount * BURST.stagger * 0.38 + SETTLE : BURST.burstDuration;
    burstRef.current = { start: performance.now() + lead * 1000, duration: deadline * 1000 };
    scene.setAttribute("data-burst", "running");
    const pressTimer = reduced ? undefined : window.setTimeout(press, lead * 1000);
    const endTimer = window.setTimeout(() => {
      scene.setAttribute("data-burst", "landed");
      unlock();
    }, reduced ? 0 : (lead + deadline) * 1000 + 48);
    return () => {
      window.clearTimeout(pressTimer);
      window.clearTimeout(endTimer);
    };
  }, [seed, quick, reduced, press, mat, lock, unlock, burstRef]);

  useEffect(() => {
    const element = mat.current;
    const surface = layer.current;
    if (!element || !surface || !desk || reduced || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const pointer = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    let frame = 0;
    const update = () => {
      if (element.dataset.burst === "running") {
        frame = 0;
        pointer.x = target.x = 0;
        pointer.y = target.y = 0;
        surface.style.removeProperty("--desk-pointer-x");
        surface.style.removeProperty("--desk-pointer-y");
        return;
      }
      pointer.x += (target.x - pointer.x) * 0.18;
      pointer.y += (target.y - pointer.y) * 0.18;
      surface.style.setProperty("--desk-pointer-x", pointer.x.toFixed(3));
      surface.style.setProperty("--desk-pointer-y", pointer.y.toFixed(3));
      frame = Math.abs(target.x - pointer.x) + Math.abs(target.y - pointer.y) > 0.006 ? requestAnimationFrame(update) : 0;
    };
    const track = (event: PointerEvent) => {
      if (element.dataset.burst === "running" || event.pointerType !== "mouse") return;
      target.x = (event.pageX - desk.pageX) / desk.width * 2 - 1;
      target.y = (event.pageY - desk.pageY) / desk.height * 2 - 1;
      if (!frame) frame = requestAnimationFrame(update);
    };
    const reset = () => {
      target.x = 0;
      target.y = 0;
      if (!frame) frame = requestAnimationFrame(update);
    };
    element.addEventListener("pointermove", track);
    element.addEventListener("pointerleave", reset);
    return () => {
      cancelAnimationFrame(frame);
      surface.style.removeProperty("--desk-pointer-x");
      surface.style.removeProperty("--desk-pointer-y");
      element.removeEventListener("pointermove", track);
      element.removeEventListener("pointerleave", reset);
    };
  }, [desk, mat, reduced]);

  if (!desk) return null;
  return (
    <div ref={layer} className="desk-pieces" aria-hidden="true">
      {slots.map(({ piece, slot, duration }) => (
        <Piece key={piece.id} piece={piece} slot={slot} origin={desk.origin} exclusion={desk.copy} duration={duration}
          quick={quick} reduced={reduced} timing={BURST}>
          {specimens.get(piece.id)}
        </Piece>
      ))}
    </div>
  );
});
