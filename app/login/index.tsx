import backgroundImage from "@/assets/images/auth-background.jpg";
import logo from "@/assets/images/login-screen-icon.png";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useNavigation } from "@react-navigation/native";
import React, { useEffect, useState } from "react";
import {
  Alert,
  BackHandler,
  Image,
  ImageBackground,
  ScrollView,
  StyleSheet,
  TouchableOpacity, // Added View
  TouchableWithoutFeedback, // Added ImageBackground
  View,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons"; // Import Icon for eye toggle
import { useDispatch } from "react-redux";
import * as Yup from "yup";
import { login } from "../../utilities/apiCall";

import app from "@/app.json";
import CustomDropDown from "@/components/CustomDropDown";
import { ThemedButton } from "@/components/ThemedButton";
import { ThemedTextInput } from "@/components/ThemedTextInput";
import { changeUrl } from "@/utilities/axiosInstance";
import { useRouter } from "expo-router";
import Toast from "react-native-toast-message";

// Define Yup validation schema
const validationSchema = Yup.object().shape({
  email: Yup.string()
    .email("Invalid email format")
    .required("Email is required"),
  password: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .required("Password is required"),
});

const Login = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const navigation = useNavigation();

  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState<any>({});
  const [showPassword, setShowPassword] = useState(false); // State for password visibility
  const [modalVisible, setModalVisible] = useState(false); // State for modal visibility
  const [modalInput, setModalInput] = useState(""); // State for modal input

  useEffect(() => {
    // Handle Android back button
    const backAction = () => {
      Alert.alert(
        "Exit App",
        "Are you sure you want to exit?",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Yes", onPress: () => BackHandler.exitApp() },
        ],
        { cancelable: false }
      );
      return true;
    };

    // Handle iOS swipe-back
    const unsubscribe = navigation.addListener("beforeRemove", (e) => {
      if (e.data.action.type === "GO_BACK") {
        e.preventDefault(); // Prevent default back navigation
        Alert.alert(
          "Exit App",
          "Are you sure you want to exit?",
          [
            { text: "Cancel", style: "cancel" },
            { text: "Yes", onPress: () => BackHandler.exitApp() },
          ],
          { cancelable: false }
        );
      }
    });

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => {
      backHandler.remove();
      unsubscribe();
    };
  }, [navigation]);

  const handleChange = (name: any, value: any) => {
    setForm({ ...form, [name]: value });
    setErrors((prev: any) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async () => {
    try {
      await validationSchema.validate(form, { abortEarly: false });
      const response = await login(dispatch, form);
      if (response) {
        // navigation.navigate("(tabs)");
        router.push("/(tabs)");
        Toast.show({
          type: "success", // or 'error' | 'info'
          text1: "Login Success",
          text2: "You have successfully logged in.",
        });
      } else {
        Toast.show({
          type: "error",
          text1: "Error 👋",
          text2: "Invalid email or password",
        });
      }
    } catch (validationErrors: any) {
      const newErrors: any = {};
      validationErrors.inner.forEach((error: any) => {
        newErrors[error.path] = error.message;
      });
      setErrors(newErrors);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  const items = [
    { id: "", name: "Select Base URL" },
    {
      id: "https://smartinventory-api.cognitivebeam.com",
      name: "DEV",
    },
    {
      id: "https://smartinventory-api-qa.cognitivebeam.com",
      name: "QA",
    },
    {
      id: "https://smartinventory-api-live.cognitivebeam.com",
      name: "LIVE",
    },
  ];

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }}>
      <ImageBackground source={backgroundImage} style={styles.background}>
        <ThemedView style={styles.backgroundWrapper}>
          <ThemedView style={styles.container}>
            <TouchableOpacity
              // onLongPress={() => setModalVisible(true)}
              activeOpacity={0.8}
            >
              <Image source={logo} style={styles.logo} />
            </TouchableOpacity>
            <ThemedText
              style={{ marginLeft: 130, color: "#929DAB", fontSize: 12 }}
            >
              V {app?.expo?.version}
            </ThemedText>
          </ThemedView>
          {/* Modal for input on long press */}
          {modalVisible && (
            <View
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: "rgba(0,0,0,0.5)",
                justifyContent: "center",
                alignItems: "center",

                zIndex: 10,
              }}
            >
              <View
                style={{
                  backgroundColor: "#ccc",
                  borderWidth: 1,
                  borderRadius: 12,
                  marginRight: 16,
                  padding: 24,
                  width: "80%",
                }}
              >
                <ThemedText
                  type="title"
                  style={{ marginBottom: 16, color: "black" }}
                >
                  Enter Base URL
                </ThemedText>
                <CustomDropDown
                  placeholder="Select Base URL"
                  items={items}
                  value={modalInput}
                  setValue={(value: any) => setModalInput(value)}
                />
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    gap: 12,
                  }}
                >
                  <TouchableOpacity
                    style={{
                      backgroundColor: "transparent",
                      borderWidth: 1,
                      borderColor: "#ED602D",
                      paddingVertical: 10,
                      paddingHorizontal: 24,
                      borderRadius: 6,
                    }}
                    onPress={() => {
                      setModalVisible(false);
                      setModalInput("");
                    }}
                  >
                    <ThemedText style={{ color: "black" }}>Cancel</ThemedText>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={{
                      backgroundColor: "#ED602D",
                      paddingVertical: 10,
                      paddingHorizontal: 24,
                      borderRadius: 6,
                    }}
                    onPress={() => {
                      if (modalInput.length <= 10) {
                        Alert.alert(
                          "Validation Error",
                          "Base URL must be longer than 10 characters."
                        );
                        return;
                      }
                      setModalVisible(false);
                      setModalInput("");
                      changeUrl(modalInput);
                      Toast.show({
                        type: "success",
                        text1: "Base URL Changed",
                        text2: `Base URL changed to ${modalInput}`,
                      });
                    }}
                  >
                    <ThemedText style={{ color: "#fff" }}>Submit</ThemedText>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
          <ThemedText type="title">Login</ThemedText>
          <ThemedView style={styles.containerLeft}>
            <ThemedTextInput
              labelText="Email Address"
              placeholder="support@voyager.com"
              value={form.email}
              onChangeText={(value) => handleChange("email", value)}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              errorMessage={errors.email}
            />

            <View style={{ position: "relative" }}>
              <ThemedTextInput
                labelText="Password"
                placeholder="Password"
                value={form.password}
                onChangeText={(value) => handleChange("password", value)}
                keyboardType="default"
                autoCapitalize="none"
                autoCorrect={false}
                errorMessage={errors.password}
                secureTextEntry={!showPassword} // Toggle visibility
              />
              <View style={{ position: "absolute", right: 13, top: 62 }}>
                <TouchableWithoutFeedback onPress={togglePasswordVisibility}>
                  <Icon
                    name={showPassword ? "visibility" : "visibility-off"}
                    size={24}
                    color={"#ED602D"}
                  />
                </TouchableWithoutFeedback>
              </View>
            </View>

            <ThemedButton
              labelText="Login"
              labelTextType="defaultSemiBold"
              style={{ marginTop: 16 }}
              onPress={handleSubmit}
            />

            {/* <ThemedText
              type="default"
              style={{
                marginTop: 16,
                justifyContent: "center",
                alignItems: "center",
                textAlign: "center",
                paddingVertical: 15,
              }}
            >
              Don't have an account?{"   "}
              <ThemedView
                style={{
                  // color: Colors.dark.orange,

                  backgroundColor: Colors.dark.transparent,
                  borderBottomWidth: 1,
                  borderBottomColor: "#ED602D",
                }}
              >
                <ThemedText onPress={() => router.push("/signup")}>
                  Sign Up
                </ThemedText>
              </ThemedView>
            </ThemedText> */}
          </ThemedView>
        </ThemedView>
      </ImageBackground>
    </ScrollView>
  );
};

export default Login;

const styles = StyleSheet.create({
  background: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  backgroundWrapper: {
    flex: 1,
    paddingTop: 80,
    alignItems: "center",
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0, 0, 0, 0.5)", // Semi-transparent background
  },
  container: {
    width: "90%",
    alignItems: "center",
    backgroundColor: "transparent",

    marginBottom: 48,
  },
  containerLeft: {
    width: "90%",
    backgroundColor: "transparent",
  },
  logo: {
    width: 210,
    resizeMode: "contain",
    height: 130,
  },
  button: {
    backgroundColor: "#1B51B3",
    paddingVertical: 15,
    borderRadius: 5,
    width: "100%",
    marginTop: 10,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
