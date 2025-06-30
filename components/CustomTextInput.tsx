import React from "react";
import { ThemedView } from "./ThemedView";
import { StyleSheet, Text, TextInput } from "react-native";
import { Colors } from "@/constants/Colors";

const CustomTextInput = ({
  label,
  value,
  onChangeText,
  placeholder,
  multiline = false,
  disabled = false,
  textAreaHeight = 96,
}: any) => {
  return (
    <ThemedView style={styles.formGroup}>
      <Text style={styles.label}>{label}</Text>
      <ThemedView style={styles.pickerContainer}>
        <TextInput
          style={[
            multiline
              ? [styles.textArea, { height: textAreaHeight }]
              : [styles.input],
            { backgroundColor: disabled ? "#505050" : "black" },
          ]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#929DAB"
          multiline={multiline}
          editable={!disabled}
        />
      </ThemedView>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  formGroup: {
    marginBottom: 16,
  },
  textArea: {
    textAlignVertical: "top",
    borderRadius: 4,
    paddingVertical: 15,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#292E36",
    color: "#929DAB",
    fontSize: 18,
  },
  input: {
    lineHeight: 24,
    borderRadius: 4,
    paddingVertical: 15,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#292E36",
    color: "#929DAB",
    fontSize: 18,
    height: 52,
  },
  label: {
    fontSize: 14,
    marginBottom: 8,
    color: "#929DAB",
  },
  pickerContainer: {
    borderRadius: 4,
    overflow: "hidden",
  },
});

export default CustomTextInput;
