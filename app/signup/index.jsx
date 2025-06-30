import React, { useEffect, useState } from "react";
import {
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  Image, // Added ImageBackground
  View, // Added View
  TouchableWithoutFeedback, // Added TouchableWithoutFeedback
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons"; // Import Icon for eye toggle
import * as Yup from "yup";
import { login, signup } from "../../utilities/apiCall";
import { useDispatch } from "react-redux";
import { useNavigation } from "@react-navigation/native";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { ThemedButton } from "@/components/ThemedButton";
import backgroundImage from "@/assets/images/auth-background.jpg";
import logo from "@/assets/images/login-screen-icon.png";
import { Colors } from "@/constants/Colors";
import { ThemedTextInput } from "@/components/ThemedTextInput";
import { useRouter } from "expo-router";

// Define Yup validation schema
const validationSchema = Yup.object().shape({
  first_name: Yup.string()
    .min(2, "First name must be at least 2 characters")
    .required("First name is required"),
  last_name: Yup.string()
    .min(2, "Last name must be at least 2 characters")
    .required("Last name is required"),
  email: Yup.string()
    .email("Invalid email format")
    .required("Email is required"),
  password: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .required("Password is required"),
  confirm_password: Yup.string()
    .oneOf([Yup.ref("password"), null], "Passwords must match")
    .required("Re-entering password is required"),
});

const Login = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const router = useRouter(); // Import useRouter from next/router

  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  const [form, setForm] = useState({
    email: "",
    password: "",
    confirm_password: "",
    first_name: "",
    last_name: "",
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false); // State for password visibility
  const [showConfirmPassword, setShowConfirmPassword] = useState(false); // State for confirm password visibility

  const handleChange = (name, value) => {
    setForm({ ...form, [name]: value });
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async () => {
    try {
      await validationSchema.validate(form, { abortEarly: false });
      const response = await signup(dispatch, form);
      if (response) {
        navigation.navigate("(tabs)");
        Toast.show({
          type: "success",
          text1: "Success 👋",
          text2: "Account created successfully",
        });
      } else {
        Toast.show({
          type: "error",
          text1: "Error 👋",
          text2: "Invalid email or password",
        });
      }
    } catch (validationErrors) {
      const newErrors = {};
      validationErrors.inner.forEach((error) => {
        newErrors[error.path] = error.message;
      });
      setErrors(newErrors);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword((prev) => !prev);
  };

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }}>
      <ImageBackground source={backgroundImage} style={styles.background}>
        <ThemedView style={styles.backgroundWrapper}>
          <ThemedView style={styles.container}>
            <Image source={logo} style={styles.logo} />
          </ThemedView>
          <ThemedText type="title">Signup</ThemedText>
          <ThemedView style={styles.containerLeft}>
            <ThemedTextInput
              labelText="First Name"
              placeholder="Enter First Name"
              value={form.first_name}
              onChangeText={(value) => handleChange("first_name", value)}
              keyboardType="default"
              autoCapitalize="none"
              autoCorrect={false}
              errorMessage={errors.first_name}
            />

            <ThemedTextInput
              labelText="Last Name"
              placeholder="Enter Last Name"
              value={form.last_name}
              onChangeText={(value) => handleChange("last_name", value)}
              keyboardType="default"
              autoCapitalize="none"
              autoCorrect={false}
              errorMessage={errors.last_name}
            />

            <ThemedTextInput
              labelText="Email Address"
              placeholder="email@company.com"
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
              <View style={{ position: "absolute", right: 15, top: 64 }}>
                <TouchableWithoutFeedback onPress={togglePasswordVisibility}>
                  <Icon
                    name={showPassword ? "visibility" : "visibility-off"}
                    size={24}
                    color={"#ED602D"}
                  />
                </TouchableWithoutFeedback>
              </View>
            </View>

            <View style={{ position: "relative" }}>
              <ThemedTextInput
                labelText="Re Enter Password"
                placeholder="Re Enter Password"
                value={form.confirm_password}
                onChangeText={(value) =>
                  handleChange("confirm_password", value)
                }
                keyboardType="default"
                autoCapitalize="none"
                autoCorrect={false}
                errorMessage={errors.confirm_password}
                secureTextEntry={!showConfirmPassword} // Toggle visibility
              />
              <View style={{ position: "absolute", right: 15, top: 64 }}>
                <TouchableWithoutFeedback
                  onPress={toggleConfirmPasswordVisibility}
                >
                  <Icon
                    name={showConfirmPassword ? "visibility" : "visibility-off"}
                    size={24}
                    color={"#ED602D"}
                  />
                </TouchableWithoutFeedback>
              </View>
            </View>

            <ThemedButton
              labelText="Signup"
              labelTextType="defaultSemiBold"
              style={{ marginTop: 16 }}
              onPress={handleSubmit}
            />

            {/* <TouchableOpacity>
              <ThemedText
                type="link"
                onPress={() => router.push("/login")}
                style={{
                  marginTop: 8,
                  marginBottom: 15,
                  color: "#ED602D",
                  textDecorationLine: "underline",
                  textAlign: "center",
                }}
              >
                Login
              </ThemedText>
            </TouchableOpacity> */}
            <TouchableOpacity
              style={{
                display: "flex",
                justifyContent: "center",
                borderRadius: 3,
                width: "100%",
                borderColor: Colors.dark.tint,
                borderWidth: 1,
                marginTop: 20,
              }}
              onPress={() => router.push("/login")}
            >
              <ThemedText
                style={{
                  color: "#fff",
                  backgroundColor: "black",
                  justifyContent: "center",
                  alignItems: "center",
                  textAlign: "center",
                  paddingVertical: 15,
                  opacity: 0.5,
                }}
              >
                Login
              </ThemedText>
            </TouchableOpacity>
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
    paddingBottom: 50,
    paddingTop: 140,
    alignItems: "center",
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0, 0, 0, 0.5)", // Semi-transparent background
  },
  container: {
    width: "90%",
    alignItems: "center",
    backgroundColor: "transparent",
  },
  containerLeft: {
    width: "90%",
    backgroundColor: "transparent",
  },
  logo: {
    width: 210,
    marginBottom: 48,
    resizeMode: "contain",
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
