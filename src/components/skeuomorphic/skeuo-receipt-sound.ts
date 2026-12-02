"use client";

import { useCallback, useEffect, useRef } from "react";
import { receiptSamples } from "./skeuo-receipt-samples";

type ReceiptSound = keyof typeof receiptSamples;

export function useReceiptSound(enabled: boolean) {
  const audio = useRef<AudioContext | null>(null);
  const samples = useRef<Partial<Record<ReceiptSound, Promise<AudioBuffer>>>>({});

  useEffect(() => () => {
    const context = audio.current;
    audio.current = null;
    samples.current = {};
    if (context && context.state !== "closed") void context.close().catch(() => {});
  }, [enabled]);

  return useCallback((kind: ReceiptSound) => {
    if (!enabled || typeof AudioContext === "undefined") return;

    try {
      const context = audio.current ??= new AudioContext();
      const requestedAt = performance.now();
      const resumed = context.resume();
      const sample = samples.current[kind] ??= context.decodeAudioData(
        Uint8Array.from(atob(receiptSamples[kind]), (character) => character.charCodeAt(0)).buffer,
      );

      void Promise.all([resumed, sample]).then(([, buffer]) => {
        if (audio.current !== context || context.state !== "running" || performance.now() - requestedAt > 250) return;
        const source = context.createBufferSource();
        source.buffer = buffer;
        source.connect(context.destination);
        source.onended = () => source.disconnect();
        source.start();
      }).catch(() => {
        if (samples.current[kind] === sample) delete samples.current[kind];
      });
    } catch {
      // The printer still works when the environment blocks audio.
    }
  }, [enabled]);
}
