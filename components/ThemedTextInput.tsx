import { useState } from "react";
import { TextInput, StyleSheet, type TextInputProps, View } from "react-native";
import { useThemeColor } from "@/hooks/useThemeColor";
import { ThemedText } from "@/components/ThemedText";

export type ThemedTextInputProps = TextInputProps & {
  labelText: string;
  lightColor?: string;
  darkColor?: string;
  errorMessage?: string; // New prop for handling errors
};

export function ThemedTextInput({
  style,
  lightColor,
  darkColor,
  labelText,
  errorMessage,
  ...otherProps
}: ThemedTextInputProps) {
  const [isFocused, setIsFocused] = useState(true);

  const themeBorderColor = useThemeColor(
    { light: lightColor, dark: darkColor },
    "border"
  );

  const errorColor = "#e50"; // You can theme this too if you want
  
  const inputBorderColor = errorMessage
    ? errorColor // If there's an error, make the border red
    : isFocused
    ? "#292E36" // Optional: different border when focused
    : themeBorderColor;

  return (
    <View style={{ marginTop: 16 }}>
      <ThemedText type="label">{labelText}</ThemedText>
      
      <TextInput
        style={[
          styles.input,
          { borderColor: inputBorderColor },
          style,
        ]}
        placeholderTextColor="#979797"
        {...otherProps}
      />

      {errorMessage && (
        <ThemedText type="subtitle" style={styles.errorText}>
          {errorMessage}
        </ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    height: 50,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
    marginTop: 6,
    color: "#929DAB", // Text color
    backgroundColor: "black", // Background inside input
  },
  errorText: {
    color: "#e50",
    marginTop: 4,
    fontSize: 14,
  },
});
