import React from "react";
import { Text, TextInput, View, TextInputProps } from "react-native";
import { useSkeuo } from "./theme";
import { styles } from "./styles";
import { SkeuoText } from "./skeuo-text";
export function SkeuoInput({
  label,
  error,
  style,
  ...props
}: TextInputProps & { label: string; error?: string }) {
  const { colors, dark } = useSkeuo();
  const [focused, setFocused] = React.useState(false);
  return (
    <View style={styles.stack}>
      <SkeuoText>{label}</SkeuoText>
      <TextInput
        {...props}
        accessibilityLabel={props.accessibilityLabel ?? label}
        placeholderTextColor={colors.muted}
        underlineColorAndroid={props.underlineColorAndroid ?? "transparent"}
        onFocus={(e) => {
          setFocused(true);
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          props.onBlur?.(e);
        }}
        style={[
          styles.input,
          {
            color: colors.ink,
            backgroundColor: colors.well,
            borderColor: focused ? colors.accent : colors.edge,
            boxShadow: dark
              ? "inset 0 5px 9px #000000b3, inset 1px 0 3px #00000066, inset 0 -1px #ffffff14, 0 1px #ffffff1e"
              : "inset 0 4px 7px #0000002e, inset 1px 0 3px #00000012, inset 0 -1px #ffffff99, 0 1px #ffffff",
          },
          props.multiline && { minHeight: 104, textAlignVertical: "top" },
          style,
        ]}
      />
      {error && (
        <Text accessibilityRole="alert" style={{ color: colors.ink }}>
          Error: {error}
        </Text>
      )}
    </View>
  );
}
