import { createAudioPlayer, type AudioPlayer } from "expo-audio";
import { File, Paths } from "expo-file-system";
import { useCallback, useEffect, useRef } from "react";
import { Platform } from "react-native";
import { receiptSamples } from "./skeuo-receipt-samples";

type ReceiptSound = keyof typeof receiptSamples;

function cachedSampleUri(kind: ReceiptSound): string {
  const sample = receiptSamples[kind];
  const file = new File(Paths.cache, `skeuo-receipt-${kind}-v1.m4a`);
  if (!file.exists || file.size !== Math.floor(sample.replace(/=+$/, "").length * 3 / 4)) {
    file.write(sample, { encoding: "base64" });
  }
  return file.uri;
}

export function useReceiptSound(enabled: boolean) {
  const players = useRef<Partial<Record<ReceiptSound, AudioPlayer>>>({});
  const webPlayers = useRef<Partial<Record<ReceiptSound, HTMLAudioElement>>>({});

  useEffect(() => {
    if (!enabled) return;
    const active = players.current;
    const web = webPlayers.current;
    return () => {
      for (const player of Object.values(active)) player.remove();
      for (const player of Object.values(web)) {
        player.pause();
        player.removeAttribute("src");
        player.load();
      }
      players.current = {};
      webPlayers.current = {};
    };
  }, [enabled]);

  return useCallback((kind: ReceiptSound) => {
    if (!enabled) return;

    try {
      if (Platform.OS === "web") {
        const player = webPlayers.current[kind] ??= new Audio(`data:audio/mp4;base64,${receiptSamples[kind]}`);
        player.currentTime = 0;
        void player.play().catch(() => {});
        return;
      }

      const existing = players.current[kind];
      const player = existing ?? (players.current[kind] = createAudioPlayer({ uri: cachedSampleUri(kind) }));
      if (existing) void player.seekTo(0).catch(() => {});
      player.play();
    } catch {
      // Audio availability is independent of printing and tearing.
    }
  }, [enabled]);
}
