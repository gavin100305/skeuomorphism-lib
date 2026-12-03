import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

export type Bounds = { left: number; top: number; right: number; bottom: number };
export type Desk = {
  width: number;
  height: number;
  pageX: number;
  pageY: number;
  exclusion: Bounds;
  origin: { x: number; y: number };
  seed: number;
  repeat: boolean;
};
export type Slot = {
  x: number;
  y: number;
  left: string;
  top: string;
  scale: number;
  angle: number;
  spin: number;
  delay: number;
  distance: number;
  dragBounds: Bounds;
};
export type PieceSpec = {
  id: string;
  width: number;
  height: number;
  sampleWidth?: number;
  weight: number;
  band: "left" | "right" | "top" | "bottom";
  anchor: readonly [number, number];
  mobile?: readonly [number, "top" | "bottom"];
};

export function usePieceLayout(
  mat: RefObject<HTMLElement | null>,
  copy: RefObject<HTMLDivElement | null>,
  key: RefObject<HTMLAnchorElement | null>,
) {
  const [desk, setDesk] = useState<Desk>();
  const busy = useRef(true);
  const pending = useRef<(() => void) | null>(null);
  const lock = useCallback(() => { busy.current = true; }, []);
  const unlock = useCallback(() => {
    busy.current = false;
    pending.current?.();
    pending.current = null;
  }, []);

  useEffect(() => {
    if (!mat.current || !copy.current || !key.current) return;
    const stage = mat.current;
    const content = copy.current;
    const source = key.current;
    const plate = stage.querySelector(".desk-woven-plate");
    const seed = crypto.getRandomValues(new Uint32Array(1))[0];
    let repeat = false;
    try { repeat = sessionStorage.getItem("skeuo-desk-seen") === "yes"; } catch {}
    let timer: number;
    let active = true;
    let lastMeasurement = "";

    const measure = () => {
      const frame = stage.getBoundingClientRect();
      const safe = content.getBoundingClientRect();
      const plateRect = plate?.getBoundingClientRect();
      const plateBounds = plateRect?.width ? plateRect : safe;
      const exclusion = {
        left: Math.min(safe.left - 12, plateBounds.left - 16) - frame.left,
        top: Math.min(safe.top - 12, plateBounds.top - 16) - frame.top,
        right: Math.max(safe.right + 12, plateBounds.right + 16) - frame.left,
        bottom: Math.max(safe.bottom + 12, plateBounds.bottom + 16) - frame.top,
      };
      const button = source.getBoundingClientRect();
      const measurement = [frame.width, frame.height, ...Object.values(exclusion)].join(",");
      if (measurement === lastMeasurement) return;
      lastMeasurement = measurement;
      setDesk({
        width: frame.width,
        height: frame.height,
        pageX: frame.left + window.scrollX,
        pageY: frame.top + window.scrollY,
        exclusion,
        origin: { x: button.left - frame.left + button.width / 2, y: button.top - frame.top + button.height / 2 },
        seed,
        repeat,
      });
    };

    void document.fonts.ready.then(() => { if (active) measure(); });
    const observed = new Map<Element, string>();
    const observer = new ResizeObserver((entries) => {
      let resized = false;
      for (const { target, contentRect } of entries) {
        const size = `${contentRect.width}x${contentRect.height}`;
        if (observed.has(target) && observed.get(target) !== size) resized = true;
        observed.set(target, size);
      }
      if (!resized) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (busy.current) pending.current = measure;
        else measure();
      }, 140);
    });
    [stage, content].forEach((element) => observer.observe(element));
    if (plate) observer.observe(plate);
    return () => {
      active = false;
      pending.current = null;
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [mat, copy, key]);

  return { desk, lock, unlock };
}

function seededRandom(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let value = Math.imul(seed ^ (seed >>> 15), seed | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

export function placePieces(
  desk: Desk, pieces: readonly PieceSpec[], spread: number, stagger: number, spinRange: readonly [number, number],
) {
  const { width, height, exclusion, seed } = desk;
  const mobile = width < 768;
  const random = seededRandom(seed);
  const occupied: { x: number; y: number; halfW: number; halfH: number }[] = [];
  const placed = pieces.map((piece) => {
    const horizontal = { left: mobile ? 12 : 30, right: width - (mobile ? 12 : 30) };
    const bottom = { top: exclusion.bottom + 8, bottom: height - 36 };
    const side = { top: 46, bottom: height - 36 };
    const sideBands = {
      left: { ...side, left: horizontal.left, right: exclusion.left - 8 },
      right: { ...side, left: exclusion.right + 8, right: horizontal.right },
      top: { top: 26, bottom: exclusion.top - 10, left: exclusion.left, right: exclusion.right },
      bottom: { ...bottom, left: exclusion.left - 4, right: exclusion.right + 4 },
    };
    const area = mobile
      ? { ...horizontal, ...(piece.mobile?.[1] === "top" ? { top: 23, bottom: exclusion.top - 6 } : bottom) }
      : sideBands[piece.band];
    const [u, v] = mobile ? [piece.mobile?.[0] ?? piece.anchor[0], 0.5] : piece.anchor;
    const angle = (random() < 0.5 ? -1 : 1) * (4 + random() * 10);
    const spin = (random() < 0.5 ? -1 : 1) * (spinRange[0] + random() * (spinRange[1] - spinRange[0]));
    const radians = Math.abs(angle * Math.PI / 180);
    const rotatedW = piece.width * Math.cos(radians) + piece.height * Math.sin(radians);
    const rotatedH = piece.height * Math.cos(radians) + piece.width * Math.sin(radians);
    const scale = Math.min(mobile ? clamp(width / 470, 0.58, 0.83) : clamp(width / 1270, 0.62, 1.1),
      (area.right - area.left - 8) / rotatedW, (area.bottom - area.top - 8) / rotatedH);
    const halfW = rotatedW * scale / 2 + 4;
    const halfH = rotatedH * scale / 2 + 4;
    const limits = { left: area.left + halfW, right: area.right - halfW, top: area.top + halfH, bottom: area.bottom - halfH };
    const centerX = area.left + (area.right - area.left) * u;
    const centerY = area.top + (area.bottom - area.top) * v;
    let best = { x: centerX, y: centerY, clearance: -Infinity };

    for (let attempt = 0; attempt < 24; attempt++) {
      const x = attempt < 16
        ? clamp(centerX + (random() - 0.5) * spread, limits.left, limits.right)
        : limits.left + random() * (limits.right - limits.left);
      const y = attempt < 16
        ? clamp(centerY + (random() - 0.5) * spread, limits.top, limits.bottom)
        : limits.top + random() * (limits.bottom - limits.top);
      const clearance = occupied.reduce((nearest, item) => Math.min(nearest, Math.max(
        Math.abs(x - item.x) - halfW - item.halfW,
        Math.abs(y - item.y) - halfH - item.halfH,
      )), Infinity);
      if (clearance > best.clearance) best = { x, y, clearance };
      if (clearance >= 4) break;
    }

    const x = Math.round(best.x);
    const y = Math.round(best.y);
    occupied.push({ x, y, halfW, halfH });
    const slot: Slot = {
      x, y, left: `${100 * x / width}%`, top: `${100 * y / height}%`,
      scale, angle, spin, delay: 0, distance: Math.hypot(x - desk.origin.x, y - desk.origin.y),
      dragBounds: { left: limits.left - x, right: limits.right - x, top: limits.top - y, bottom: limits.bottom - y },
    };
    return { piece, slot };
  });

  let delay = 0;
  for (const { slot } of [...placed].sort((a, b) => a.slot.distance - b.slot.distance)) {
    slot.delay = delay;
    delay += stagger * (0.93 + random() * 0.23);
  }
  return placed;
}
