"use client";
import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { SkeuoSoundProvider, type SkeuoSelectionSound } from "./skeuomorphic/skeuo-sound-provider";
import { Icon } from "./icons";
import { playButtonSound, playKnobTurnSound, playRimTurnSound, preloadButtonSound, preloadRimSound } from "@/lib/button-sound";

export const SOUND_KEY = "skeuomorphism-sound";
let fallbackEnabled = true;
function soundSnapshot() {
  try { return localStorage.getItem(SOUND_KEY) !== "off"; } catch { return fallbackEnabled; }
}
function subscribeSound(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener("skeuomorphism-sound-change", listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener("skeuomorphism-sound-change", listener);
  };
}
const serverSoundSnapshot = () => false;

export function useInterfaceSoundEnabled() {
  return useSyncExternalStore(subscribeSound, soundSnapshot, serverSoundSnapshot);
}
const playSelectionSound: SkeuoSelectionSound = (control, checked, index) => {
  if (control === "radio") return playKnobTurnSound("clockwise");
  playButtonSound(checked ? "down" : "up", index);
};

export function ButtonSoundEffects({ children }: {children: ReactNode}) {
  const enabled = useInterfaceSoundEnabled();
  useEffect(() => { if (enabled) { preloadButtonSound(); preloadRimSound(); } }, [enabled]);
  return <SkeuoSoundProvider enabled={enabled} onSound={playButtonSound} onTurnSound={playRimTurnSound}
    onKnobSound={playKnobTurnSound} onSelectionSound={playSelectionSound}>{children}</SkeuoSoundProvider>;
}
export function SoundToggle({ className = "docs-theme-toggle" }: { className?: string } = {}) {
  const enabled = useInterfaceSoundEnabled();
  return <button type="button" className={className} data-sound="off" aria-label={enabled ? "Mute interface sounds" : "Enable interface sounds"} aria-pressed={enabled} onClick={() => { const next = !enabled; fallbackEnabled = next; try { localStorage.setItem(SOUND_KEY, next ? "on" : "off"); } catch {} window.dispatchEvent(new Event("skeuomorphism-sound-change")); }}><Icon name={enabled ? "volume" : "muted"} size={17} /></button>;
}
