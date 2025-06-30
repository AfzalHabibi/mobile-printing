import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { FontAwesome, Ionicons } from "@expo/vector-icons";

type HeaderProps = {
  title: string;
  onBack: () => void;
};

export const Header: React.FC<HeaderProps> = ({ title, onBack }) => {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#1a1a2e",  borderBottomWidth: 1, borderBottomColor: "#272727" }}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.title}>{title}</Text>
      </View>
      <FontAwesome
        name="shopping-cart"
        size={18}
        color="#1B51B3"
        style={{ marginRight: 15 }}
      />
    </View>  
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
  },
  title: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    marginLeft: 10,
  },
});