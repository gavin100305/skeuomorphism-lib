import { useEffect, useState } from "react";
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, View } from "react-native";
import * as Switch from "@rn-primitives/switch";
import { LinearGradient } from "expo-linear-gradient";
import { useFeedback, useSkeuo } from "./theme";
import { styles } from "./styles";
import type { ToggleProps } from "./types";
import { SkeuoText } from "./skeuo-text";

const slideEasing = Easing.bezier(0.2, 0.7, 0.25, 1);

export function SkeuoSwitch({
  label,
  checked,
  onCheckedChange,
  disabled,
}: ToggleProps) {
  const { colors, dark } = useSkeuo();
  const feedback = useFeedback();
  const [pressed, setPressed] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(true);
  const [position] = useState(() => new Animated.Value(checked ? 1 : 0));
  const highlight = dark ? "#ffffff1e" : "#fff";
  const shadow = dark ? "#00000099" : "#00000017";
  const keyEdge = dark ? "#484946" : "#c6c7c1";
  const keyBase = dark ? "#101110" : "#d0d1ca";
  const accentEdge = dark ? "#6f8a79" : "#294b3e";
  const isPressed = pressed && !disabled;

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (mounted) setReduceMotion(enabled);
    }).catch(() => {});
    const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduceMotion);
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    const target = checked ? 1 : 0;
    if (reduceMotion) {
      position.setValue(target);
      return;
    }
    const animation = Animated.timing(position, {
      toValue: target,
      duration: 300,
      easing: slideEasing,
      useNativeDriver: Platform.OS !== "web",
    });
    animation.start();
    return () => animation.stop();
  }, [checked, position, reduceMotion]);

  return (
    <View style={styles.row}>
      <View style={styles.label}>
        <SkeuoText>{label}</SkeuoText>
      </View>
      <Switch.Root
        accessibilityLabel={label}
        checked={checked}
        disabled={disabled}
        onCheckedChange={(value) => {
          feedback();
          onCheckedChange(value);
        }}
        onPressIn={() => setPressed(true)}
        onPressOut={() => setPressed(false)}
        style={StyleSheet.flatten([switchStyles.control, disabled && switchStyles.disabled])}
      >
        <View
          pointerEvents="none"
          style={[switchStyles.track, {
            backgroundColor: colors.well,
            borderColor: checked ? accentEdge : keyEdge,
            boxShadow: `0 1px ${highlight}, 0 3px ${colors.base}, 0 4px ${colors.edge}`,
          }]}
        >
          <Animated.View style={[switchStyles.trackFace, {
            backgroundColor: colors.accent,
            opacity: position.interpolate({ inputRange: [0, 1], outputRange: [0, 0.48] }),
          }]} />
          <View style={[switchStyles.trackFace, {
            boxShadow: `inset 0 4px 7px #00000055, inset 1px 1px 3px ${shadow}`,
          }]} />
          <Switch.Thumb asChild>
            <Animated.View style={StyleSheet.flatten([switchStyles.thumb, {
              top: isPressed ? 5 : 3,
              borderColor: keyEdge,
              backgroundColor: colors.raised,
              boxShadow: isPressed
                ? `0 1px ${keyBase}, 0 2px ${colors.edge}`
                : `0 3px ${keyBase}, 0 4px ${colors.edge}, 0 5px 4px #00000055`,
              transform: [{
                translateX: position.interpolate({ inputRange: [0, 1], outputRange: [0, 31] }),
              }],
            }])}>
              <LinearGradient
                colors={[colors.raised, colors.base]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[switchStyles.thumbFace, {
                  boxShadow: isPressed
                    ? `inset 0 1px ${highlight}`
                    : `inset 0 2px ${highlight}, inset 0 -2px ${colors.base}`,
                }]}
              />
              {[0, 1, 2].map((ridge) => (
                <View key={ridge} style={[switchStyles.ridge, {
                  backgroundColor: colors.edge,
                  boxShadow: `1px 0 ${highlight}`,
                }]} />
              ))}
            </Animated.View>
          </Switch.Thumb>
        </View>
      </Switch.Root>
    </View>
  );
}

const switchStyles = StyleSheet.create({
  control: { width: 72, minHeight: 48, justifyContent: "center", flexShrink: 0 },
  disabled: { opacity: 0.5 },
  track: { height: 37, borderWidth: 1, borderRadius: 8 },
  trackFace: { ...StyleSheet.absoluteFillObject, borderRadius: 7 },
  thumb: {
    position: "absolute",
    left: 4,
    width: 31,
    height: 27,
    borderWidth: 1,
    borderRadius: 5,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },
  thumbFace: { ...StyleSheet.absoluteFillObject, borderRadius: 4 },
  ridge: { width: 1, height: 11 },
});
