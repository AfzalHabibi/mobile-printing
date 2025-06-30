import Loader from "@/components/Loader";
import { useColorScheme } from "@/hooks/useColorScheme";
import store from "@/redux/redux";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import "react-native-reanimated";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { Provider as ReduxProvider, useSelector } from "react-redux";

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [loaded] = useFonts({
    KabytaRegular: require("../assets/fonts/Kabyta-Regular.ttf"),
    KabytaBold: require("../assets/fonts/Kabyta-Bold.ttf"),
    KabytaLight: require("../assets/fonts/Kabyta-Light.ttf"),
    KabytaSemiBold: require("../assets/fonts/Kabyta-SemiBold.ttf"),
    InterRegular: require("../assets/fonts/Inter_18pt-Regular.ttf"),
    InterBold: require("../assets/fonts/Inter_18pt-Bold.ttf"),
    InterLight: require("../assets/fonts/Inter_18pt-Light.ttf"),
    InterSemiBold: require("../assets/fonts/Inter_18pt-SemiBold.ttf"),
  });

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <ReduxProvider store={store}>
        <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
          <StatusBar
            style={colorScheme === "dark" ? "light" : "dark"}
            backgroundColor={colorScheme === "dark" ? "#000" : "#fff"}
          />
          <AppStack />
        </ThemeProvider>
      </ReduxProvider>
    </SafeAreaProvider>
  );
}

function AppStack() {
  const status = useSelector((state: any) => state.loading.status);

  const toastConfig = {
    success: ({ text1, text2 }) => (
      <View
        style={{
          backgroundColor: "black",
          padding: 16,
          borderRadius: 12,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          width: "90%",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 5,
          transform: [{ scale: 1 }],
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Text style={{ fontSize: 14, marginRight: 8 }}>✅</Text>
          <View style={{ flexShrink: 1 }}>
            <Text
              style={{
                color: "#fff",
                fontSize: 16,
                fontWeight: "600",
              }}
            >
              {text1 || "Success!"}
            </Text>
            {text2 && (
              <Text
                style={{
                  color: "#e5e7eb",
                  fontSize: 14,
                  fontWeight: "400",
                }}
              >
                {text2}
              </Text>
            )}
          </View>
        </View>
      </View>
    ),
    error: ({ text1, text2 }) => (
      <View
        style={{
          backgroundColor: "black",
          padding: 16,
          borderRadius: 12,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          width: "90%",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.7,
          shadowRadius: 8,
          elevation: 5,
          transform: [{ scale: 1 }],
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Text style={{ fontSize: 14, marginRight: 8 }}>❌</Text>
          <View style={{ flexShrink: 1 }}>
            <Text
              style={{
                color: "#fff",
                fontSize: 16,
                fontWeight: "600",
              }}
            >
              {text1 || "Something went wrong!"}
            </Text>
            {text2 && (
              <Text
                style={{
                  color: "#e5e7eb",
                  fontSize: 14,
                  fontWeight: "400",
                }}
              >
                {text2}
              </Text>
            )}
          </View>
        </View>
      </View>
    ),
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: DarkTheme.colors.card },
          headerTintColor: DarkTheme.colors.text,
          contentStyle: { backgroundColor: DarkTheme.colors.background },
        }}
      >
        <Stack.Screen name="login/index" options={{ headerShown: false }} />
        <Stack.Screen name="signup/index" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="profile" options={{ headerShown: false }} />
        <Stack.Screen name="notification/index" options={{ headerShown: false }} />
        <Stack.Screen name="+not-found" />
      </Stack>
      <Toast config={toastConfig} />
      {status && <Loader />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: DarkTheme.colors.background, // Ensure background fills entire screen
  },
});