import app from "@/app.json";
import backgroundImage from "@/assets/images/auth-background.jpg";
import logo from "@/assets/images/login-screen-icon.png";
import CustomDropDown from "@/components/CustomDropDown";
import { ThemedButton } from "@/components/ThemedButton";
import { ThemedText } from "@/components/ThemedText";
import { ThemedTextInput } from "@/components/ThemedTextInput";
import { ThemedView } from "@/components/ThemedView";
import { login } from "@/utilities/apiCall";
import { changeUrl } from "@/utilities/axiosInstance";
import { useNavigation } from "@react-navigation/native";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  BackHandler,
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import Toast from "react-native-toast-message";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useDispatch } from "react-redux";
import * as Yup from "yup";

// Define Yup validation schema
const validationSchema = Yup.object().shape({
  email: Yup.string().email("Invalid email format").required("Email is required"),
  password: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .required("Password is required"),
});

// Define TypeScript interfaces
interface FormData {
  email: string;
  password: string;
}

interface Errors {
  email?: string;
  password?: string;
}

interface DropdownItem {
  id: string;
  name: string;
}

const Login = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const navigation = useNavigation();
  const [form, setForm] = useState<FormData>({ email: "", password: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalInput, setModalInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  useEffect(() => {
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

    const unsubscribe = navigation.addListener("beforeRemove", (e) => {
      if (e.data.action.type === "GO_BACK") {
        e.preventDefault();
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

    const backHandler = BackHandler.addEventListener("hardwareBackPress", backAction);

    return () => {
      backHandler.remove();
      unsubscribe();
    };
  }, [navigation]);

  const handleChange = useCallback((name: keyof FormData, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  }, []);

  const handleSubmit = useCallback(async () => {
    try {
      setIsLoading(true);
      await validationSchema.validate(form, { abortEarly: false });
      const response = await login(dispatch, form);
      if (response) {
        router.push("/(tabs)");
        Toast.show({
          type: "success",
          text1: "Login Success",
          text2: "You have successfully logged in.",
        });
      } else {
        Toast.show({
          type: "error",
          text1: "Login Failed",
          text2: "Invalid email or password",
        });
      }
    } catch (validationErrors: any) {
      const newErrors: Errors = {};
      validationErrors.inner.forEach((error: any) => {
        newErrors[error.path as keyof Errors] = error.message;
      });
      setErrors(newErrors);
      Toast.show({
        type: "error",
        text1: "Validation Error",
        text2: "Please check your input fields.",
      });
    } finally {
      setIsLoading(false);
    }
  }, [dispatch, form, router]);

  const togglePasswordVisibility = useCallback(() => {
    setShowPassword((prev) => !prev);
  }, []);

  const handleModalSubmit = useCallback(() => {
    if (modalInput.length <= 10) {
      Alert.alert("Validation Error", "Base URL must be longer than 10 characters.");
      return;
    }
    changeUrl(modalInput);
    setModalVisible(false);
    setModalInput("");
    Toast.show({
      type: "success",
      text1: "Base URL Changed",
      text2: `Base URL changed to ${modalInput}`,
    });
  }, [modalInput]);

  const dropdownItems: DropdownItem[] = [
    { id: "", name: "Select Base URL" },
    { id: "https://smartinventory-api.cognitivebeam.com", name: "DEV" },
    { id: "https://smartinventory-api-qa.cognitivebeam.com", name: "QA" },
    { id: "https://smartinventory-api-live.cognitivebeam.com", name: "LIVE" },
  ];

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <ImageBackground source={backgroundImage} style={styles.background}>
          <ThemedView style={styles.backgroundWrapper}>
            <ThemedView style={styles.container}>
              <TouchableOpacity
                onLongPress={() => setModalVisible(true)}
                activeOpacity={0.8}
              >
                <Image source={logo} style={styles.logo} />
              </TouchableOpacity>
              <ThemedText style={styles.versionText}>V {app.expo.version}</ThemedText>
            </ThemedView>

            {modalVisible && (
              <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                  <ThemedText type="title" style={styles.modalTitle}>
                    Select Base URL
                  </ThemedText>
                  <CustomDropDown
                    placeholder="Select Base URL"
                    items={dropdownItems}
                    value={modalInput}
                    setValue={setModalInput}
                  />
                  <View style={styles.modalButtons}>
                    <TouchableOpacity
                      style={styles.cancelButton}
                      onPress={() => {
                        setModalVisible(false);
                        setModalInput("");
                      }}
                    >
                      <ThemedText style={styles.buttonText}>Cancel</ThemedText>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.submitButton}
                      onPress={handleModalSubmit}
                    >
                      <ThemedText style={styles.buttonText}>Submit</ThemedText>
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
              <View style={styles.passwordContainer}>
                <ThemedTextInput
                  labelText="Password"
                  placeholder="Password"
                  value={form.password}
                  onChangeText={(value) => handleChange("password", value)}
                  keyboardType="default"
                  autoCapitalize="none"
                  autoCorrect={false}
                  errorMessage={errors.password}
                  secureTextEntry={!showPassword}
                />
                <TouchableWithoutFeedback onPress={togglePasswordVisibility}>
                  <Icon
                    name={showPassword ? "visibility" : "visibility-off"}
                    size={24}
                    color="#ED602D"
                    style={styles.eyeIcon}
                  />
                </TouchableWithoutFeedback>
              </View>
              <ThemedButton
                labelText={isLoading ? "Logging in..." : "Login"}
                labelTextType="defaultSemiBold"
                style={styles.loginButton}
                onPress={handleSubmit}
                disabled={isLoading}
              />
            </ThemedView>
          </ThemedView>
        </ImageBackground>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
  },
  background: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },
  backgroundWrapper: {
    flex: 1,
    paddingTop: 80,
    alignItems: "center",
    width: "100%",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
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
    height: 130,
    resizeMode: "contain",
  },
  versionText: {
    color: "#929DAB",
    fontSize: 12,
    marginTop: 8,
  },
  modalOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 24,
    width: "80%",
  },
  modalTitle: {
    marginBottom: 16,
    color: "black",
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: "#ED602D",
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 6,
  },
  submitButton: {
    backgroundColor: "#ED602D",
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 6,
  },
  buttonText: {
    color: "#fff",
  },
  passwordContainer: {
    position: "relative",
    marginTop: 16,
  },
  eyeIcon: {
    position: "absolute",
    right: 13,
    top: 62,
  },
  loginButton: {
    marginTop: 16,
  },
});

export default React.memo(Login);