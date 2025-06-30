import React from "react";
import { ThemedView } from "./ThemedView";
import { StyleSheet, Text, TouchableOpacity } from "react-native";
import { Colors } from "@/constants/Colors";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import { Ionicons } from "@expo/vector-icons";
import moment from "moment";

const CustomDateTimePicker = ({
  label,
  value,
  setValue,
  disabled = false,
}: any) => {
  const [showDatePicker, setShowDatePicker] = React.useState(false);

  return (
    <ThemedView style={styles.formGroup}>
      <Text style={styles.label}>{label}</Text>
      <ThemedView style={styles.pickerContainer}>
        <TouchableOpacity
          style={[
            styles.input,
            { backgroundColor: disabled ? "#505050" : "black" },
          ]}
          onPress={() => !disabled && setShowDatePicker(true)}
          disabled={disabled}
        >
          <Text style={styles.inputText}>
            {moment(value).format("DD/MM/YYYY")}
          </Text>
          <Ionicons
            name="calendar-outline"
            size={20}
            color={Colors.dark.tint}
          />
        </TouchableOpacity>
      </ThemedView>

      <DateTimePickerModal
        isDarkModeEnabled={true}
        themeVariant="dark"
        isVisible={showDatePicker}
        mode="date"
        onConfirm={(date: any) => {
          setShowDatePicker(false);
          if (!disabled) {
            setValue(date);
          }
        }}
        onCancel={() => setShowDatePicker(false)}
      />
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    marginBottom: 8,
    color: "#929DAB",
  },
  pickerContainer: {
    borderRadius: 4,
    overflow: "hidden",
    height: 52,
  },
  input: {
    paddingVertical: 15,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#292E36",
    color: "#929DAB",
    height: 52,
    fontSize: 18,
    borderRadius: 4,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  inputText: {
    color: "#929DAB",
    fontSize: 18,
  },
});

export default CustomDateTimePicker;
