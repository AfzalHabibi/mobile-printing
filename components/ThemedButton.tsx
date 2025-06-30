import {
  StyleProp,
  StyleSheet,
  type TouchableOpacityProps,
  TouchableOpacity,
  ViewStyle,
} from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { Colors } from "@/constants/Colors";

export type ThemedButtonProps = TouchableOpacityProps & {
  style?: StyleProp<ViewStyle>;
  labelText: string;
  lightColor?: string;
  darkColor?: string;
  labelTextType?:
    | "default"
    | "title"
    | "defaultSemiBold"
    | "subtitle"
    | "link"
    | "label"
    | "error";
  errorMessage?: string;
  type: "default" | "primary" | "secondary" | "tertiary";
};

export function ThemedButton({
  style,
  labelText,
  labelTextType = "default",
  type = "default",
  ...otherProps
}: ThemedButtonProps) {
  return (
    <TouchableOpacity
      style={[type === "default" ? styles.default : styles.primary, style]}
      {...otherProps}
    >
      <ThemedText style={{ color: "white" }}>{labelText}</ThemedText>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  default: {
    height: 50,
    borderWidth: 1,
    borderRadius: 4,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#ED602D",
  },
  primary: {
    height: 50,
    borderWidth: 1,
    borderRadius: 4,
    borderColor: "#ED602D",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.dark.transparent,
  },
});
