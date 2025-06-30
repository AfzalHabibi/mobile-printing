import React, { useState } from "react";
import { ThemedView } from "./ThemedView";
import { Picker } from "@react-native-picker/picker";
import { StyleSheet, Text, Platform } from "react-native";
import { Colors } from "@/constants/Colors";
import { Ionicons } from "@expo/vector-icons"; // Import Ionicons for the dropdown icon

const CustomDropDown = ({
  label,
  selectedValue,
  items,
  setValue,
  disabled = false,
  isSetValue = false,
}: any) => {
  const [internalValue, setInternalValue] = useState(selectedValue); // Internal state for iOS compatibility

  const handleValueChange = (itemValue: any) => {
    setInternalValue(itemValue); // Update internal state
    if (disabled) {
      if (isSetValue) {
        setValue(itemValue);
      }
    } else {
      setValue(itemValue);
    }
  };

  return (
    <ThemedView style={styles.formGroup}>
      <Text style={styles.label}>{label}</Text>
      <ThemedView style={styles.pickerContainer}>
        {Platform.OS === "ios" && (
          <Ionicons
            name="chevron-down"
            size={20}
            color={Colors.dark.tint}
            style={styles.dropdownIcon} // Position the icon
          />
        )}
        <Picker
          selectedValue={Platform.OS === "ios" ? internalValue : selectedValue} // Use internal state for iOS
          onValueChange={handleValueChange} // Use updated handler
          style={[
            styles.picker,
            { backgroundColor: disabled ? "#505050" : "black" },
            Platform.OS === "ios" && styles.iosPicker, // iOS-specific styles
          ]}
          itemStyle={Platform.OS === "ios" ? styles.iosItemStyle : undefined} // iOS-specific item styles
          mode="dropdown"
          dropdownIconColor={
            Platform.OS === "android" ? Colors.dark.tint : undefined
          } // Android-specific icon color
          enabled={!disabled} // Use `enabled` tied to `disabled`
        >
          {items?.map((item: any) => (
            <Picker.Item
              key={item?.id}
              label={item?.name ? item?.name : item?.first_name}
              value={item?.id}
              style={{
                color: "#929DAB",
                backgroundColor: disabled ? "#505050" : "black",
                width: "100%",
              }}
            />
          ))}
        </Picker>
      </ThemedView>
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
    position: "relative", // Required for positioning the icon
  },
  picker: {
    borderRadius: 4,
    paddingVertical: 15,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#292E36",
    color: "#929DAB",
    height: 52,
    fontSize: 18,
  },
  iosPicker: {
    height: 100, // Adjust height for iOS
    justifyContent: "center",
  },
  iosItemStyle: {
    fontSize: 16, // Adjust font size for iOS items
    color: "#929DAB",
  },
  dropdownIcon: {
    position: "absolute",
    right: 16, // Position the icon on the right
    top: "50%",
    transform: [{ translateY: -10 }], // Center the icon vertically
    zIndex: 1, // Ensure the icon is above the picker
  },
});

export default CustomDropDown;
