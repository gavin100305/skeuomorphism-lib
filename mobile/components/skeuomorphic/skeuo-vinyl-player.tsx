import { createElement, useEffect, useRef, useState } from "react";
import { Animated, Easing, Platform, Pressable, ScrollView, StyleSheet, Text, View, type GestureResponderEvent, type ViewStyle } from "react-native";
import Slider from "@react-native-community/slider";
import { type AudioPlayer, type AudioSource, useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { LinearGradient } from "expo-linear-gradient";
import { useReducedMotion } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { useFeedback, useSkeuo } from "./theme";
import { armLength, pivot, record, VinylArm, VinylDeck, VinylDisc } from "./skeuo-vinyl-deck";

export type VinylTrack = {
  id: string;
  title: string;
  artist?: string;
  src: NonNullable<AudioSource>;
  labelColor?: string;
};

export type SkeuoVinylPlayerProps = {
  tracks: readonly VinylTrack[];
  label?: string;
};

type Point = { x: number; y: number };
type Box = Point & { width: number; height: number };
type Flight = { track: VinylTrack; from: Box; to: Box; hiding: number };
const parkedAngle = 1;
const leadInAngle = 29;
const webDrag: ViewStyle & { touchAction: string } = { touchAction: "none", cursor: "pointer" };
const motionCurve = Easing.bezier(.42, 0, .25, 1);

function measure(view: View | null | undefined) {
  return new Promise<Box | null>((resolve) => {
    if (!view) return resolve(null);
    view.measureInWindow((x, y, width, height) => resolve(width && height ? { x, y, width, height } : null));
  });
}

function setMuted(player: AudioPlayer, muted: boolean) {
  player.muted = muted;
}

function formatTime(seconds: number) {
  const elapsed = Math.max(0, Math.floor(seconds));
  return `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, "0")}`;
}

export function SkeuoVinylPlayer({ tracks, ...props }: SkeuoVinylPlayerProps) {
  if (!tracks.length) return null;
  const playlist = JSON.stringify(tracks.map(({ id, src }) => [id, src]));
  return <Turntable key={playlist} tracks={tracks} {...props} />;
}

function Turntable({ tracks, label = "Vinyl player" }: SkeuoVinylPlayerProps) {
  const { colors: c, dark } = useSkeuo();
  const reducedMotion = useReducedMotion();
  const player = useAudioPlayer(tracks[0].src, { updateInterval: 100 });
  const status = useAudioPlayerStatus(player);
  const stage = useRef<View>(null);
  const disc = useRef<View>(null);
  const rack = useRef<View>(null);
  const slots = useRef(new Map<number, View>());
  const active = useRef(true);
  const changing = useRef(false);
  const ended = useRef(false);
  const drag = useRef<{ start: Point; tip: Point; wasPlaying: boolean } | null>(null);
  const [index, setIndex] = useState(0);
  const [width, setWidth] = useState(0);
  const [deckWidth, setDeckWidth] = useState(0);
  const [cueStart, setCueStart] = useState(leadInAngle);
  const [cue, setCue] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [flight, setFlight] = useState<Flight | null>(null);
  const [error, setError] = useState(false);
  const [seeking, setSeeking] = useState<number | null>(null);
  const [sliderFocused, setSliderFocused] = useState(false);
  const [spin] = useState(() => new Animated.Value(0));
  const [arm] = useState(() => new Animated.Value(parkedAngle));
  const [travel] = useState(() => new Animated.Value(0));
  const track = tracks[index];
  const color = track.labelColor ?? c.accent;
  const duration = !busy && Number.isFinite(status.duration) ? status.duration : 0;
  const elapsed = duration ? Math.min(status.currentTime, duration) : 0;
  const needleDown = status.playing && cue === null && !busy;
  const angle = cue ?? (needleDown ? cueStart + Math.max(0, 44 - cueStart) * elapsed / (duration || 1) : parkedAngle);
  const unit = deckWidth / 100;
  const sideBySide = width > 542;

  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      arm.stopAnimation();
      travel.stopAnimation();
    };
  }, [arm, travel]);

  useEffect(() => {
    if (!needleDown || reducedMotion) return;
    let running = true;
    function rotate(from: number) {
      if (!running) return;
      spin.setValue(from % 1);
      Animated.timing(spin, { toValue: 1, duration: 1800 * (1 - from % 1), easing: Easing.linear, useNativeDriver: true, isInteraction: false })
        .start(({ finished }) => { if (finished) rotate(0); });
    }
    spin.stopAnimation(rotate);
    return () => { running = false; spin.stopAnimation(); };
  }, [needleDown, reducedMotion, spin]);

  useEffect(() => {
    if (busy) return;
    if (cue !== null || reducedMotion) {
      arm.setValue(angle);
      return;
    }
    const animation = Animated.timing(arm, { toValue: angle, duration: needleDown && elapsed < .2 ? 700 : needleDown ? 150 : 500, easing: motionCurve, useNativeDriver: true, isInteraction: false });
    animation.start();
    return () => animation.stop();
  }, [angle, arm, busy, cue, elapsed, needleDown, reducedMotion]);

  function pause() {
    player.pause();
  }

  function play() {
    if (changing.current) return;
    setError(false);
    if (error) player.replace(track.src);
    if (ended.current || (player.duration > 0 && player.currentTime >= player.duration)) {
      ended.current = false;
      void player.seekTo(0).catch(() => setError(true));
    }
    player.play();
  }

  function animate(value: Animated.Value, toValue: number, duration: number) {
    return new Promise<void>((resolve) => Animated.timing(value, {
      toValue, duration, easing: motionCurve, useNativeDriver: true, isInteraction: false,
    }).start(() => resolve()));
  }

  async function selectTrack(next: number, resume = status.playing) {
    if (changing.current || drag.current || next === index) return;
    setError(false);
    setCueStart(leadInAngle);
    setSeeking(null);
    if (reducedMotion) {
      player.pause();
      player.replace(tracks[next].src);
      setIndex(next);
      if (resume) player.play();
      return;
    }

    changing.current = true;
    setBusy(true);
    player.pause();
    player.replace(tracks[next].src);
    // Start within the transport gesture on web, then unmute when the needle lands.
    setMuted(player, resume);
    if (resume) player.play();
    await animate(arm, parkedAngle, 720);
    if (!active.current) return;
    const [area, platter, rackArea, outgoing, incoming] = await Promise.all([
      measure(stage.current), measure(disc.current), measure(rack.current),
      measure(slots.current.get(index)), measure(slots.current.get(next)),
    ]);
    if (!active.current) return;

    const fly = async (item: VinylTrack, slot: Box | null, inserting: boolean) => {
      if (!area || !platter || !slot || !rackArea ||
        slot.x < rackArea.x - 1 || slot.x + slot.width > rackArea.x + rackArea.width + 1 ||
        slot.y < rackArea.y - 1 || slot.y + slot.height > rackArea.y + rackArea.height + 1) return;
      const relative = (box: Box) => ({ ...box, x: box.x - area.x, y: box.y - area.y });
      travel.setValue(0);
      setFlight({ track: item, from: relative(inserting ? slot : platter), to: relative(inserting ? platter : slot), hiding: inserting ? next : index });
      await animate(travel, 1, 700);
    };
    await fly(track, outgoing, false);
    if (!active.current) return;
    setFlight(null);
    setIndex(next);
    spin.setValue(0);
    await fly(tracks[next], incoming, true);
    if (!active.current) return;
    setFlight(null);
    if (resume) {
      await animate(arm, leadInAngle, 720);
      if (!active.current) return;
      if (player.isLoaded) await player.seekTo(0).catch(() => {});
      if (!active.current) return;
      setMuted(player, false);
      if (!player.playing) player.play();
    }
    changing.current = false;
    setBusy(false);
  }

  useEffect(() => {
    const subscription = player.addListener("playbackStatusUpdate", (nextStatus) => {
      if (!nextStatus.didJustFinish) {
        ended.current = false;
      } else if (!changing.current && !ended.current) {
        ended.current = true;
        if (index + 1 < tracks.length) void selectTrack(index + 1, true);
      }
    });
    return () => subscription.remove();
  });

  function beginCue(event: GestureResponderEvent) {
    const radians = angle * Math.PI / 180;
    const { pageX, pageY } = event.nativeEvent;
    const wasPlaying = player.playing;
    drag.current = {
      wasPlaying,
      start: { x: pageX, y: pageY },
      tip: { x: pivot.x - armLength * Math.sin(radians), y: pivot.y + armLength * Math.cos(radians) },
    };
    if (wasPlaying) player.pause();
    setCue(angle);
  }

  function moveCue(event: GestureResponderEvent) {
    const held = drag.current;
    if (!held || !unit) return null;
    const { pageX, pageY } = event.nativeEvent;
    const dx = pageX - held.start.x;
    const dy = pageY - held.start.y;
    const x = held.tip.x + dx / unit;
    const y = held.tip.y + dy / unit;
    const nextAngle = Math.max(-9, Math.min(65, Math.atan2(pivot.x - x, y - pivot.y) * 180 / Math.PI));
    const radians = nextAngle * Math.PI / 180;
    const tipX = pivot.x - armLength * Math.sin(radians);
    const tipY = pivot.y + armLength * Math.cos(radians);
    setCue(nextAngle);
    return {
      angle: nextAngle,
      moved: Math.hypot(dx, dy) > 4,
      landed: Math.hypot(x - record.x, y - record.y) <= record.radius &&
        Math.hypot(tipX - record.x, tipY - record.y) <= record.radius,
    };
  }

  function finishCue(event?: GestureResponderEvent) {
    const held = drag.current;
    if (!held) return;
    const drop = event && moveCue(event);
    drag.current = null;
    setCue(null);
    if (drop?.moved && drop.landed) {
      setCueStart(drop.angle);
      play();
    } else if (drop?.moved) {
      setCueStart(leadInAngle);
    } else if (held.wasPlaying) {
      play();
    }
  }

  function seek(position: number) {
    void player.seekTo(position).catch(() => setError(true)).finally(() => setSeeking(null));
  }

  const surround = { borderColor: dark ? "#101713" : "#aab2a8", backgroundColor: dark ? "#242e27" : "#dde1da", boxShadow: `inset 0 2px 5px #18281f55, inset 0 -1px ${dark ? "#59675d" : "#fff"}` };
  const slotSize = sideBySide ? 42 : 31;
  const slotWidth = Math.max(70, Math.min(140, Math.floor((width - 60) / 3)));
  const timeline = Math.min(seeking ?? elapsed, duration);
  const progress = timeline / (duration || 1);
  const angleTransform = arm.interpolate({ inputRange: [-9, 65], outputRange: ["-9deg", "65deg"] });

  return (
    <View accessibilityLabel={label} onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)} style={[styles.shell, {
      maxWidth: tracks.length > 1 ? 840 : 540,
      padding: sideBySide ? 20 : 12,
      borderColor: c.edge, backgroundColor: c.surface,
      boxShadow: `inset 0 2px ${dark ? "#ffffff24" : "#fff"}, inset 0 -3px ${c.base}, 0 4px ${c.base}, 0 5px ${c.edge}, 0 8px 12px #0002`,
    }]}>
      <LinearGradient pointerEvents="none" colors={[c.raised, dark ? "#2b2620" : "#f0eee7"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[StyleSheet.absoluteFill, { borderRadius: 20 }]} />
      <View ref={stage} collapsable={false}
        style={{ gap: 12, flexDirection: sideBySide && tracks.length > 1 ? "row" : "column" }}>
        <View onLayout={({ nativeEvent }) => setDeckWidth(nativeEvent.layout.width)}
          style={{ flex: sideBySide && tracks.length > 1 ? 2.25 : undefined, aspectRatio: 1.28 }}>
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            <VinylDeck dark={dark} playing={needleDown} />
          </View>
          {unit > 0 && <>
            <View ref={disc} collapsable={false} pointerEvents="none" style={{
              position: "absolute", left: (record.x - record.radius) * unit, top: (record.y - record.radius) * unit,
              width: record.radius * 2 * unit, height: record.radius * 2 * unit, opacity: flight ? 0 : 1,
            }}>
              <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] }) }] }]}>
                <VinylDisc color={color} />
              </Animated.View>
              <View style={{
                position: "absolute", left: "48.55%", top: "48.55%", width: "2.9%", aspectRatio: 1,
                borderRadius: 100, backgroundColor: "#bac7bf", boxShadow: "inset 1px 1px #edf2ef, 0 1px 2px #000a",
              }} />
            </View>
            <Animated.View style={{
              position: "absolute", left: pivot.x * unit - Math.max(22, 5 * unit), top: (pivot.y - 6.5) * unit,
              width: Math.max(44, 10 * unit), height: 61 * unit, alignItems: "center",
              transformOrigin: `50% ${6.5 * unit}px`, transform: [{ rotate: angleTransform }],
            }} pointerEvents={busy ? "none" : "box-none"}>
              <View style={{ width: 10 * unit, height: "100%" }} pointerEvents="none">
                <VinylArm />
              </View>
              <View
                testID="vinyl-tonearm"
                style={[StyleSheet.absoluteFill, Platform.OS === "web" && webDrag]}
                onStartShouldSetResponder={() => !changing.current && !drag.current}
                onResponderGrant={beginCue}
                onResponderMove={moveCue}
                onResponderRelease={finishCue}
                onResponderTerminationRequest={() => false}
                onResponderTerminate={() => finishCue()}
              />
            </Animated.View>
          </>}
        </View>

        {tracks.length > 1 && (
          <View ref={rack} collapsable={false} style={[styles.rack, surround, sideBySide && { flex: 1 }]}>
            <Text style={[styles.rackTitle, { color: c.muted }]}>Records</Text>
            <ScrollView horizontal={!sideBySide} showsHorizontalScrollIndicator={false} style={sideBySide ? { maxHeight: deckWidth / 1.28 - 46 } : undefined}
              contentContainerStyle={{ gap: 7, paddingBottom: 3, paddingHorizontal: 1 }}>
              {tracks.map((item, slot) => (
                <Pressable key={item.id} accessibilityRole="button" accessibilityLabel={`Load ${item.title}`}
                  accessibilityState={{ selected: slot === index, disabled: busy || slot === index }}
                  disabled={busy || slot === index} onPress={() => void selectTrack(slot)}
                  style={[styles.slot, {
                    flexDirection: sideBySide ? "row" : "column",
                    width: sideBySide ? undefined : slotWidth,
                    backgroundColor: slot === index ? c.surface : c.raised, borderColor: c.edge,
                    boxShadow: slot === index ? "inset 0 2px 5px #18281f55" : "0 2px 3px #18281f30",
                  }]}>
                  <View collapsable={false} ref={(node) => { if (node) slots.current.set(slot, node); else slots.current.delete(slot); }}
                    style={{ width: slotSize, height: slotSize, borderRadius: slotSize / 2, backgroundColor: c.well, boxShadow: "inset 0 3px 4px #18281f55" }}>
                    {slot !== index && flight?.hiding !== slot && <VinylDisc color={item.labelColor ?? c.accent} />}
                  </View>
                  <Text style={{ color: slot === index ? c.accent : c.ink, fontSize: sideBySide ? 12 : 11, textAlign: sideBySide ? "left" : "center",
                    width: sideBySide ? undefined : "100%", flexShrink: sideBySide ? 1 : 0 }}>{item.title}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}
        {flight && (
          <Animated.View pointerEvents="none" style={{
            position: "absolute", zIndex: 2, left: flight.from.x, top: flight.from.y,
            width: flight.from.width, height: flight.from.height,
            transform: [
              { translateX: travel.interpolate({ inputRange: [0, 1], outputRange: [0, flight.to.x + (flight.to.width - flight.from.width) / 2 - flight.from.x] }) },
              { translateY: travel.interpolate({ inputRange: [0, .5, 1], outputRange: [0, (flight.to.y + (flight.to.height - flight.from.height) / 2 - flight.from.y) / 2 - 12, flight.to.y + (flight.to.height - flight.from.height) / 2 - flight.from.y] }) },
              { scale: travel.interpolate({ inputRange: [0, 1], outputRange: [1, flight.to.width / flight.from.width] }) },
            ],
          }}>
            <VinylDisc color={flight.track.labelColor ?? c.accent} />
          </Animated.View>
        )}
      </View>

      <View style={[styles.transport, { borderColor: c.edge, backgroundColor: c.surface, boxShadow: "inset 0 2px 5px #18281f22" }]}>
        <View accessibilityLiveRegion="polite" style={{ flex: 1, gap: 3 }}>
          <Text style={{ color: c.ink, fontWeight: "600", fontSize: 16 }}>{track.title}</Text>
          {track.artist && <Text style={{ color: c.muted, fontSize: 12 }}>{track.artist}</Text>}
        </View>
        <View style={styles.buttons}>
          <TransportButton label="Previous track" kind="previous" disabled={tracks.length < 2 || busy}
            onPress={() => void selectTrack((index + tracks.length - 1) % tracks.length)} />
          <TransportButton label={status.playing ? "Pause" : "Play"} kind={status.playing ? "pause" : "play"}
            accent disabled={busy} onPress={status.playing ? pause : play} />
          <TransportButton label="Next track" kind="next" disabled={tracks.length < 2 || busy}
            onPress={() => void selectTrack((index + 1) % tracks.length)} />
        </View>
      </View>
      <View style={styles.timeline}>
        <Text style={[styles.time, { color: c.muted }]}>{formatTime(timeline)}</Text>
        <View style={[styles.trackHousing, { borderColor: sliderFocused ? c.accent : c.edge, backgroundColor: c.base }]}>
          <View pointerEvents="none" style={[styles.trackRail, { backgroundColor: c.well, borderColor: c.edge }]}>
            <View style={{ height: "100%", width: `${100 * progress}%`, backgroundColor: c.accent }} />
          </View>
          <View pointerEvents="none" style={styles.thumbTravel}>
            <LinearGradient colors={[c.raised, c.base]} style={[styles.thumb, {
              left: `${100 * progress}%`, borderColor: c.edge,
            }]}>
              {[0, 1, 2].map((ridge) => (
                <View key={ridge} style={{ width: 1, height: 9, backgroundColor: c.edge }} />
              ))}
            </LinearGradient>
          </View>
          {Platform.OS === "web" ? createElement("input", {
            type: "range", "aria-label": "Playback position", "aria-valuetext": `${formatTime(timeline)} of ${formatTime(duration)}`,
            min: 0, max: duration || 1, step: .1, value: timeline, disabled: busy || !duration,
            onChange: (event) => {
              const value = Number(event.currentTarget.value);
              setSeeking(value);
              seek(value);
            },
            onFocus: () => setSliderFocused(true),
            onBlur: () => setSliderFocused(false),
            style: { position: "relative", width: "100%", height: 40, margin: 0, opacity: 0 },
          }) : (
            <Slider
              accessibilityLabel="Playback position" accessibilityValue={{ text: `${formatTime(timeline)} of ${formatTime(duration)}` }}
              disabled={busy || !duration} maximumValue={duration || 1} value={elapsed} step={.1}
              onValueChange={setSeeking} onSlidingComplete={seek}
              minimumTrackTintColor="transparent" maximumTrackTintColor="transparent" thumbTintColor="transparent"
              style={{ height: 40 }}
            />
          )}
        </View>
        <Text style={[styles.time, { color: c.muted }]}>{formatTime(duration)}</Text>
      </View>
      {(error || /failed|error/i.test(status.playbackState)) && (
        <Text accessibilityRole="alert" style={{ color: c.muted, fontSize: 12 }}>This track couldn’t play. Try again or choose another track.</Text>
      )}
    </View>
  );
}

function TransportButton({ label, disabled, accent, kind, onPress }: {
  label: string;
  disabled: boolean;
  accent?: boolean;
  kind: "play" | "pause" | "previous" | "next";
  onPress: () => void;
}) {
  const { colors: c } = useSkeuo();
  const feedback = useFeedback();
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }}
      disabled={disabled} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      onPress={() => { feedback(); onPress(); }}
      style={({ pressed }) => [styles.key, {
        opacity: disabled ? .48 : 1,
        borderColor: focused ? c.accent : c.edge,
        backgroundColor: accent ? c.accent : c.base,
        transform: [{ translateY: pressed ? 2 : 0 }],
        boxShadow: pressed ? "inset 0 2px 3px #18281f44" : `0 2px ${c.base}, 0 3px ${c.edge}`,
      }]}
    >
      <LinearGradient pointerEvents="none" colors={accent ? [c.accent, c.accent] : [c.raised, c.surface]}
        style={[StyleSheet.absoluteFill, { borderRadius: 7, alignItems: "center", justifyContent: "center" }]}>
        <TransportIcon kind={kind} color={accent ? c.accentInk : c.ink} />
      </LinearGradient>
    </Pressable>
  );
}

function TransportIcon({ kind, color }: { kind: "play" | "pause" | "previous" | "next"; color: string }) {
  if (kind === "play" || kind === "pause") return (
    <Svg width={20} height={20} viewBox="0 0 24 24" accessible={false}>
      <Path fill={color} d={kind === "play" ? "M8 4.5 20 12 8 19.5Z" : "M7 5h3.5v14H7Zm6.5 0H17v14h-3.5Z"} />
    </Svg>
  );
  return (
    <Svg width={17} height={17} viewBox="0 0 24 24" accessible={false}>
      <Path d={kind === "previous" ? "M18 5 8 12l10 7V5ZM5 5v14" : "M6 5l10 7-10 7V5Zm13 0v14"}
        stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  shell: { width: "100%", alignSelf: "center", borderRadius: 20, borderWidth: 1, gap: 16 },
  rack: { borderWidth: 1, borderRadius: 12, padding: 8, gap: 7, minWidth: 0 },
  rackTitle: { fontSize: 12, fontWeight: "600" },
  slot: { borderRadius: 8, borderWidth: 1, padding: 6, alignItems: "center", justifyContent: "center", gap: 5 },
  transport: { flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 10, borderWidth: 1, padding: 8 },
  key: { width: 44, minHeight: 44, borderRadius: 8, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  buttons: { flexDirection: "row", gap: 5, flexShrink: 0 },
  timeline: { flexDirection: "row", alignItems: "center", gap: 9 },
  time: { fontSize: 11, fontVariant: ["tabular-nums"] },
  trackHousing: { flex: 1, borderRadius: 8, borderWidth: 1, paddingHorizontal: 4, boxShadow: "inset 0 2px 5px #18281f44" },
  trackRail: { position: "absolute", left: 14, right: 14, top: 17, height: 7, borderRadius: 4, borderWidth: 1, overflow: "hidden" },
  thumbTravel: { position: "absolute", left: 14, right: 14, top: 12 },
  thumb: { position: "absolute", width: 23, height: 16, marginLeft: -11.5, flexDirection: "row", gap: 2, alignItems: "center", justifyContent: "center", borderWidth: 1, borderRadius: 4, boxShadow: "0 2px 3px #18281f55" },
});
