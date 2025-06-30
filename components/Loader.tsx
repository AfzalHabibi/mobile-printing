import { Colors } from "@/constants/Colors";
import React from "react";
import { View, ActivityIndicator, StyleSheet } from "react-native";

const Loader = () => {
  return (
    <View style={styles.overlay}>
      <ActivityIndicator size="large" color={Colors.dark.tint} />
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    width: "100%",
    height: "100%",
    flex: 1,
    position: "absolute",
    top: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
});

export default Loader;
