import React, { memo, useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
  type ViewProps,
  type ViewStyle,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Path } from "react-native-svg";
import { useSkeuo } from "./theme";
import { useReceiptSound } from "./skeuo-receipt-sound";

export type SkeuoReceiptPrinterProps = {
  /** Receipt content, captured when printing starts. */
  children: ReactNode;
  label?: string;
  /** Print once per activation, waiting for the printer to become available. */
  autoPrint?: boolean;
  /** Play recorded feed, paper movement, and tear sounds. */
  sound?: boolean;
};

type Phase = "idle" | "pressing" | "feeding" | "ready" | "loose" | "tearing" | "torn";
type Side = -1 | 1;
type Point = { x: number; y: number };
type Pull = Point & {
  side: Side;
  initialProgress: number;
  detachedAt?: Point;
  rustled: boolean;
  ripped: boolean;
};

const paper = "#fcf9ef";
const paperTop = "#e9e4d7";
const slotTop = 177;
const tearStart = 24;
const tearDistance = 68;
const tearTestId = "skeuo-receipt-tear";
const fill = StyleSheet.absoluteFillObject;
const webPaperStyle = { touchAction: "none", cursor: "grab", userSelect: "none" } as unknown as ViewStyle;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const statusText: Record<Phase, string> = {
  idle: "Ready to print",
  pressing: "Printing receipt",
  feeding: "Printing receipt",
  ready: "Receipt ready to tear off",
  loose: "Receipt detached",
  tearing: "Receipt detached",
  torn: "Receipt detached",
};

export function SkeuoReceiptPrinter({
  children,
  label = "Receipt printer",
  autoPrint = false,
  sound = false,
}: SkeuoReceiptPrinterProps) {
  const { colors, dark } = useSkeuo();
  const playSound = useReceiptSound(sound);
  const reduceMotion = useReceiptReducedMotion();
  const [phase, setPhase] = useState<Phase>("idle");
  const currentPhase = useRef<Phase>("idle");
  const [receipt, setReceipt] = useState<ReactNode>(null);
  const [width, setWidth] = useState(0);
  const [sheetHeight, setSheetHeight] = useState(0);
  const [rip, setRip] = useState({ progress: 0, side: 1 as Side });
  const tearProgress = useRef(0);
  const tearSide = useRef<Side>(1);
  const pull = useRef<Pull | null>(null);
  const pointerId = useRef<number | null>(null);
  const autoStarted = useRef(false);
  const printKey = useRef<View>(null);
  const paperView = useRef<View>(null);
  const restoreFocus = useRef(false);

  const [motion] = useState(() => ({
    feed: new Animated.Value(0),
    x: new Animated.Value(0),
    y: new Animated.Value(0),
    angle: new Animated.Value(0),
    skew: new Animated.Value(0),
    crease: new Animated.Value(0),
    opacity: new Animated.Value(1),
  }));
  const canPrint = phase === "idle" || phase === "torn";
  const hasPaper = phase !== "idle" && phase !== "pressing" && phase !== "torn";
  const paperInteractive = phase === "ready" || phase === "loose";
  const sideInset = clamp(width * .04 + 2, 13, 22);
  const stockWidth = Math.max(0, (width - sideInset * 2 - 18) * .86);
  const highlight = dark ? "#ffffff23" : "#ffffff";
  const accentFace = dark ? "#bbcec2" : "#487b68";
  const accentEdge = dark ? "#6f8a79" : "#294b3e";
  const accentBase = dark ? "#4d6558" : "#213c32";

  const transition = useCallback((next: Phase) => {
    currentPhase.current = next;
    setPhase(next);
  }, []);

  const startPrint = useCallback((automatic: boolean) => {
    if (currentPhase.current !== "idle" && currentPhase.current !== "torn") return false;
    tearProgress.current = 0;
    tearSide.current = 1;
    setRip({ progress: 0, side: 1 });
    setSheetHeight(0);
    setReceipt(children);
    motion.feed.setValue(0);
    motion.x.setValue(0);
    motion.y.setValue(0);
    motion.angle.setValue(0);
    motion.skew.setValue(0);
    motion.crease.setValue(0);
    motion.opacity.setValue(1);
    if (!automatic) playSound("feed");
    transition(automatic ? "pressing" : "feeding");
    return true;
  }, [children, motion, playSound, transition]);

  useEffect(() => {
    if (!autoPrint) {
      autoStarted.current = false;
      return;
    }
    if (!canPrint || autoStarted.current) return;
    const timer = setTimeout(() => {
      autoStarted.current = startPrint(true);
    }, 0);
    return () => clearTimeout(timer);
  }, [autoPrint, canPrint, startPrint]);

  useEffect(() => {
    if (phase !== "pressing") return;
    const timer = setTimeout(() => {
      playSound("feed");
      transition("feeding");
    }, reduceMotion ? 0 : 170);
    return () => clearTimeout(timer);
  }, [phase, playSound, reduceMotion, transition]);

  useEffect(() => {
    if (phase !== "feeding" || !sheetHeight) return;
    const feed = Animated.timing(motion.feed, {
      toValue: 1, duration: reduceMotion ? 0 : 850, easing: Easing.inOut(Easing.cubic), useNativeDriver: false,
    });
    feed.start(({ finished }) => { if (finished) transition("ready"); });
    return () => feed.stop();
  }, [phase, sheetHeight, motion, reduceMotion, transition]);

  useEffect(() => {
    if (phase !== "tearing") return;

    const finish = () => {
      setReceipt(null);
      transition("torn");
    };
    const direction = tearSide.current;
    const fall = reduceMotion
      ? Animated.timing(motion.opacity, { toValue: 0, duration: 0, useNativeDriver: true })
      : Animated.parallel([
        Animated.timing(motion.x, { toValue: direction * 32, duration: 460, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
        Animated.timing(motion.y, { toValue: clamp(sheetHeight * .9, 120, 260), duration: 460, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
        Animated.timing(motion.angle, { toValue: direction * 13, duration: 460, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
        Animated.sequence([
          Animated.delay(190),
          Animated.timing(motion.opacity, { toValue: 0, duration: 230, easing: Easing.in(Easing.quad), useNativeDriver: true }),
        ]),
      ]);
    fall.start(({ finished }) => { if (finished) finish(); });
    return () => fall.stop();
  }, [phase, sheetHeight, motion, reduceMotion, transition]);

  const status = statusText[phase];
  useEffect(() => {
    if (Platform.OS === "ios" && status !== statusText.idle) {
      AccessibilityInfo.announceForAccessibility(status);
    }
  }, [status]);

  useEffect(() => {
    if (phase === "torn" && restoreFocus.current) {
      restoreFocus.current = false;
      printKey.current?.focus();
    }
  }, [phase]);

  function startPull(point: Point, center?: number) {
    if (currentPhase.current !== "ready" || pull.current) return;
    const start: Pull = {
      ...point,
      side: tearProgress.current > 0 ? tearSide.current : point.x < (center ?? point.x) ? -1 : 1,
      initialProgress: tearProgress.current,
      rustled: false,
      ripped: false,
    };
    pull.current = start;
    if (start.initialProgress) return;
    if (center === undefined) {
      paperView.current?.measure((_x, _y, measuredWidth, _height, pageX) => {
        if (pull.current === start && !start.ripped) {
          start.side = point.x < pageX + measuredWidth / 2 ? -1 : 1;
          setRip({ progress: 0, side: start.side });
        }
      });
    } else {
      setRip({ progress: 0, side: start.side });
    }
  }

  function movePull(point: Point) {
    const start = pull.current;
    if (!start) return;

    if (start.detachedAt) {
      if (!reduceMotion) {
        motion.x.setValue(clamp(point.x - start.detachedAt.x, -54, 54));
        motion.y.setValue(clamp(13 + point.y - start.detachedAt.y, 10, 76));
      }
      return;
    }

    const dx = point.x - start.x;
    const dy = point.y - start.y;
    const distance = Math.hypot(dx, Math.max(0, dy));
    if (distance > 6 && !start.rustled) {
      start.rustled = true;
      playSound("rustle");
    }
    const progress = clamp(start.initialProgress + (distance - tearStart) / (tearDistance - tearStart), tearProgress.current, 1);
    if (progress > tearProgress.current) {
      if (!start.ripped) {
        start.ripped = true;
        playSound("tear");
      }
      tearProgress.current = progress;
      tearSide.current = start.side;
      setRip({ progress, side: start.side });
    }

    if (progress === 1) {
      start.detachedAt = point;
      if (!reduceMotion) {
        motion.y.setValue(13);
        motion.angle.setValue(start.side * 5);
        motion.skew.setValue(0);
      }
      transition("loose");
    } else if (!reduceMotion) {
      motion.angle.setValue(start.side * (Math.min(distance / tearStart, 1) * 1.4 + progress * 7));
      motion.skew.setValue(clamp(dx * .07, -6, 6));
      motion.crease.setValue(Math.min(.58, distance / 120));
    }
  }

  function endPull() {
    const start = pull.current;
    pull.current = null;
    if (!start) return;
    if (start.detachedAt) {
      transition("tearing");
    } else if (!reduceMotion) {
      motion.angle.setValue(start.side * tearProgress.current * 3);
      motion.skew.setValue(0);
      motion.crease.setValue(0);
    }
  }

  function tearOff() {
    if (currentPhase.current !== "ready" || pull.current?.rustled) return;
    restoreFocus.current = Platform.OS === "web";
    playSound("tear");
    setRip({ progress: 1, side: tearSide.current });
    transition("tearing");
  }

  const webDrag = Platform.OS === "web" ? {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (!event.isPrimary || event.button !== 0 || currentPhase.current !== "ready") return;
      const control = (event.target as Element).closest("button,a,input,select,textarea,[contenteditable],[role=button]");
      if (control && control.getAttribute("data-testid") !== tearTestId) return;
      const bounds = event.currentTarget.getBoundingClientRect();
      pointerId.current = event.pointerId;
      startPull({ x: event.clientX, y: event.clientY }, bounds.left + bounds.width / 2);
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const start = pull.current;
      if (!start || pointerId.current !== event.pointerId) return;
      if (!start.rustled && Math.hypot(event.clientX - start.x, Math.max(0, event.clientY - start.y)) > 6) {
        event.currentTarget.setPointerCapture(event.pointerId);
      }
      movePull({ x: event.clientX, y: event.clientY });
    },
    onPointerUp: finishPointer,
    onPointerCancel: finishPointer,
    onLostPointerCapture(event: PointerEvent<HTMLElement>) {
      // Touch starts with implicit capture on the child that was touched.
      if (event.target === event.currentTarget) finishPointer(event);
    },
    onPointerLeave(event: PointerEvent<HTMLElement>) {
      if (!event.currentTarget.hasPointerCapture(event.pointerId)) finishPointer(event);
    },
  } as unknown as Pick<ViewProps, "onPointerDown" | "onPointerMove" | "onPointerUp" | "onPointerCancel" | "onPointerLeave"> : {};

  function finishPointer(event: PointerEvent<HTMLElement>) {
    if (pointerId.current !== event.pointerId) return;
    pointerId.current = null;
    endPull();
  }

  const nativeDrag: ViewProps = Platform.OS === "web" ? {} : {
    onStartShouldSetResponderCapture(event) {
      const { pageX, pageY } = event.nativeEvent;
      startPull({ x: pageX, y: pageY });
      return false;
    },
    onStartShouldSetResponder: () => currentPhase.current === "ready",
    onMoveShouldSetResponderCapture(event) {
      const start = pull.current;
      if (!start) return false;
      const { pageX, pageY } = event.nativeEvent;
      return Math.hypot(pageX - start.x, Math.max(0, pageY - start.y)) > 6;
    },
    onResponderMove(event: GestureResponderEvent) {
      if (event.nativeEvent.touches.length === 1) {
        movePull({ x: event.nativeEvent.pageX, y: event.nativeEvent.pageY });
      }
    },
    onResponderRelease: endPull,
    onResponderTerminate: endPull,
    onTouchEnd: endPull,
    onTouchCancel: endPull,
  };

  const paperHeight = motion.feed.interpolate({ inputRange: [0, 1], outputRange: [0, sheetHeight] });
  const spoolTravel = motion.feed.interpolate({ inputRange: [0, 1], outputRange: [0, 36] });
  const angle = motion.angle.interpolate({ inputRange: [-15, 15], outputRange: ["-15deg", "15deg"] });
  const skew = motion.skew.interpolate({ inputRange: [-6, 6], outputRange: ["-6deg", "6deg"] });

  return (
    <View accessibilityLabel={label} role="group" style={styles.printer} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      <View pointerEvents="none" style={[styles.housingBase, { backgroundColor: colors.base, borderColor: colors.edge }]} />
      <View pointerEvents="none" style={[styles.housing, { borderColor: colors.edge }]}>
        <LinearGradient colors={[colors.raised, dark ? "#242320" : "#f2f0e9", colors.base]} style={fill} locations={[0, .65, 1]} />
        <LinearGradient colors={[highlight, "#ffffff00", "#0000001c"]} locations={[0, .2, 1]} start={{ x: 0, y: .3 }} end={{ x: 1, y: .7 }} style={fill} />
        <View style={[styles.housingRim, { borderTopColor: highlight }]} />
      </View>
      <View pointerEvents="none" style={[styles.bay, { left: sideInset, right: sideInset, shadowColor: colors.base }]}>
        <LinearGradient colors={["#202723", "#485149", "#222a24"]} locations={[0, .66, 1]} style={fill} />
        <LinearGradient colors={["#94866d", "#f7f1e2", "#b4ac98"]} style={[styles.leader, { width: stockWidth }]} />
        <View style={[styles.spool, { width: stockWidth }]}>
          <LinearGradient
            colors={["#ac9c7b", "#e7dcc5", "#fff8e9", "#f4ead7", "#ddceb0", "#b6a383", "#908265"]}
            locations={[0, .1, .24, .49, .72, .89, 1]}
            style={fill}
          />
          <Animated.View style={[styles.spoolMarks, { transform: [{ translateY: spoolTravel }] }]}>
            {Array.from({ length: 13 }, (_, index) => <View key={index} style={index === 7 ? styles.spoolSeam : styles.spoolLine} />)}
          </Animated.View>
          <View style={styles.spoolEdges} />
        </View>
        <LinearGradient colors={["#ffffff22", "#ffffff00", "#10181044"]} locations={[0, .36, 1]} style={fill} />
      </View>

      <View style={styles.console}>
        <View pointerEvents="none" style={[styles.keyBase, { backgroundColor: accentBase, borderColor: accentEdge }]} />
        <Pressable
          ref={printKey}
          accessibilityRole="button"
          accessibilityState={{ disabled: !canPrint }}
          disabled={!canPrint}
          onPress={() => startPrint(false)}
          style={({ pressed }) => [
            styles.printKey,
            { borderColor: accentEdge, opacity: !canPrint && phase !== "pressing" ? .68 : 1 },
            !reduceMotion && (pressed || phase === "pressing") && styles.pressed,
          ]}
        >
          <LinearGradient colors={[accentFace, colors.accent]} start={{ x: 0, y: 0 }} end={{ x: .55, y: .85 }} style={fill} />
          <Text style={[styles.printText, { color: colors.accentInk }]}>Print</Text>
        </Pressable>
        <View pointerEvents="none" style={[styles.light, { shadowColor: colors.base }]}>
          <LinearGradient colors={["#e6f6bf", "#76a15a"]} style={fill} />
        </View>
      </View>

      <View pointerEvents="none" style={[styles.cutter, { left: sideInset, right: sideInset, borderColor: colors.edge }]}>
        <LinearGradient colors={[colors.raised, colors.base]} style={fill} />
        <View style={[styles.slot, { borderColor: colors.base }]}>
          <LinearGradient colors={["#090b09", "#30342e", "#11130f"]} style={fill} />
          <LinearGradient colors={["#8d8576", paperTop]} style={[styles.slotPaper, { width: stockWidth }]} />
        </View>
        <View style={styles.cutterTeeth}>
          <PaperEdge width={stockWidth} color="#d4d2c8" up />
        </View>
      </View>

      {hasPaper && stockWidth > 0 && (
        <Animated.View
          pointerEvents={paperInteractive ? "auto" : "none"}
          importantForAccessibility={paperInteractive ? "auto" : "no-hide-descendants"}
          aria-hidden={!paperInteractive}
          style={[styles.feed, { width: stockWidth }, phase === "feeding" && { height: paperHeight, overflow: "hidden" }]}
        >
          <Animated.View style={[
            phase === "feeding" && styles.feedingSheet,
            { opacity: motion.opacity, transform: [{ translateX: motion.x }, { translateY: motion.y }, { rotate: angle }, { skewX: skew }] },
            { transformOrigin: rip.side === 1 ? "left top" : "right top" },
          ]}>
            <View
              ref={paperView}
              onLayout={(event) => setSheetHeight(event.nativeEvent.layout.height)}
              {...nativeDrag}
              {...webDrag}
              style={Platform.OS === "web" ? webPaperStyle : undefined}
            >
              <View pointerEvents="none" style={[
                styles.ripEdge,
                { width: stockWidth * rip.progress, [rip.side === 1 ? "right" : "left"]: 0 },
              ]}>
                <View style={{ position: "absolute", [rip.side === 1 ? "right" : "left"]: 0 }}>
                  <PaperEdge width={stockWidth} color={paperTop} up />
                </View>
              </View>
              <View style={styles.paper}>
                <LinearGradient pointerEvents="none" colors={[paperTop, paper]} style={styles.paperLead} />
                <Animated.View pointerEvents="none" style={[fill, { opacity: motion.crease }]}>
                  <LinearGradient colors={["#fff0", "#84755455", "#fff"]} locations={[.28, .66, 1]} start={{ x: 0, y: 0 }} end={{ x: 1, y: .45 }} style={fill} />
                </Animated.View>
                <View>{receipt}</View>
                <View style={styles.grip}>
                  <Pressable testID={tearTestId} accessibilityRole="button" onPress={tearOff} disabled={!paperInteractive} style={styles.tearKey}>
                    <Text style={styles.tearText}>Tear off</Text>
                  </Pressable>
                </View>
              </View>
              <PaperEdge width={stockWidth} color={paper} />
            </View>
          </Animated.View>
        </Animated.View>
      )}
      <Text accessibilityLiveRegion="polite" aria-live="polite" style={styles.status}>{status}</Text>
    </View>
  );
}

function useReceiptReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    Platform.OS === "web" && typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false,
  );

  useEffect(() => {
    if (Platform.OS === "web") {
      const query = window.matchMedia("(prefers-reduced-motion: reduce)");
      const update = () => setReduced(query.matches);
      query.addEventListener("change", update);
      return () => query.removeEventListener("change", update);
    }

    let mounted = true;
    const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduced);
    void AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (mounted) setReduced(value);
    }).catch(() => {});
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);
  return reduced;
}

const PaperEdge = memo(function PaperEdge({ width, color, up = false }: { width: number; color: string; up?: boolean }) {
  if (!width) return null;
  const base = up ? 4 : 0;
  const tip = up ? 0 : 4;
  const teeth = Math.floor(width / 6);
  const path = Array.from({ length: teeth }, (_, index) => `L${index * 6 + 3} ${tip}L${index * 6 + 6} ${base}`).join("");
  return (
    <Svg pointerEvents="none" width={width} height={4} viewBox={`0 0 ${width} 4`}>
      <Path d={`M0 ${base}${path}H${width}Z`} fill={color} />
    </Svg>
  );
});

const styles = StyleSheet.create({
  printer: { width: "100%", maxWidth: 360, alignSelf: "center", minHeight: 218, paddingTop: slotTop, paddingBottom: 24 },
  housingBase: { position: "absolute", top: 4, left: 0, right: 0, height: 213, borderWidth: 1, borderRadius: 28, boxShadow: "0 10px 18px #00000023" },
  housing: { position: "absolute", top: 0, left: 0, right: 0, height: 213, borderWidth: 1, borderRadius: 28, overflow: "hidden" },
  housingRim: { ...fill, borderRadius: 27, borderTopWidth: 2, borderBottomWidth: 4, borderBottomColor: "#00000014" },
  bay: { position: "absolute", top: 13, height: 91, alignItems: "center", borderWidth: 1, borderColor: "#1d241f", borderRadius: 17, borderBottomLeftRadius: 10, borderBottomRightRadius: 10, overflow: "hidden", boxShadow: "0 1px 0 2px #2328222c" },
  leader: { position: "absolute", top: 56, bottom: 0, borderColor: "#9c90776b", borderLeftWidth: 1, borderRightWidth: 1 },
  spool: { position: "absolute", top: 6, height: 65, borderRadius: 3, borderWidth: 1, borderColor: "#b1a187", overflow: "hidden", boxShadow: "0 4px 7px #211b1688" },
  spoolMarks: { position: "absolute", top: -38, left: 0, right: 0, gap: 8 },
  spoolLine: { height: 1, backgroundColor: "#83734f16" },
  spoolSeam: { height: 2, borderTopWidth: 1, borderTopColor: "#77674632", backgroundColor: "#fff8ea70" },
  spoolEdges: { ...fill, borderLeftWidth: 2, borderRightWidth: 2, borderColor: "#fff8df5c" },
  console: { position: "absolute", top: 113, alignSelf: "center" },
  keyBase: { ...fill, top: 4, bottom: -4, borderRadius: 9, borderWidth: 1, boxShadow: "0 3px 6px #00000028" },
  printKey: { minWidth: 90, minHeight: 42, borderRadius: 9, borderWidth: 1, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  pressed: { transform: [{ translateY: 3 }] },
  printText: { fontSize: 12, fontWeight: "700", letterSpacing: 1, textTransform: "uppercase" },
  light: { position: "absolute", right: -26, top: 15, width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: "#3e5241", overflow: "hidden", boxShadow: "0 0 0 2px #53624d36" },
  cutter: { position: "absolute", top: 165, height: 28, paddingHorizontal: 8, paddingTop: 3, borderRadius: 12, borderWidth: 1, overflow: "hidden", zIndex: 2, boxShadow: "0 2px 3px #00000037" },
  slot: { height: 21, borderRadius: 6, borderWidth: 2, overflow: "hidden", alignItems: "center" },
  slotPaper: { position: "absolute", top: 6, bottom: -1 },
  cutterTeeth: { position: "absolute", bottom: 3, left: 0, right: 0, alignItems: "center" },
  feed: { alignSelf: "center", zIndex: 1 },
  feedingSheet: { position: "absolute", bottom: 0, left: 0, right: 0 },
  paper: { backgroundColor: paper, paddingTop: 23, paddingHorizontal: 18, borderLeftWidth: 1, borderRightWidth: 1, borderLeftColor: "#ffffffcc", borderRightColor: "#776c4925", boxShadow: "0 5px 9px #22201924" },
  paperLead: { position: "absolute", top: 0, left: 0, right: 0, height: 25 },
  ripEdge: { position: "absolute", top: -4, height: 4, overflow: "hidden" },
  grip: { alignItems: "flex-end" },
  tearKey: { minHeight: 44, minWidth: 56, justifyContent: "center", alignItems: "flex-end" },
  tearText: { color: "#40574a", fontSize: 11, textDecorationLine: "underline" },
  status: { position: "absolute", width: 1, height: 1, overflow: "hidden", opacity: 0 },
});
