import { StyleSheet, Text, View } from "react-native";
import { SkeuoButton } from "./skeuo-button";
import { useSkeuo } from "./theme";
export function SkeuoKeyButton({
  label,
  symbol = "⌘",
  onPress,
  disabled = false,
}: {
  label: string;
  symbol?: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  const { colors: c } = useSkeuo();
  return (
    <SkeuoButton
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={label}
    >
      <View style={styles.key}>
        <Text style={[styles.symbol, { color: c.ink }]}>{symbol}</Text>
        <Text style={[styles.label, { color: c.muted }]}>{label}</Text>
      </View>
    </SkeuoButton>
  );
}

const styles = StyleSheet.create({
  key: { minWidth: 52, alignItems: "center", gap: 5 },
  symbol: { fontSize: 26, lineHeight: 31, includeFontPadding: false },
  label: { fontSize: 11, lineHeight: 15, includeFontPadding: false },
});
