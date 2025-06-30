"use client";

import { ThemedText } from "@/components/ThemedText";
import { Colors } from "@/constants/Colors";
import { AntDesign, FontAwesome, FontAwesome5, Octicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useCallback } from "react";
import { Pressable, StatusBar, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSelector } from "react-redux";

// Define TypeScript interfaces
interface CartDetail {
  items?: any[];
}

interface RootState {
  cart: {
    detail: CartDetail;
  };
}

interface MainHeaderProps {
  title?: string;
  subtitle?: string;
  showBackButton?: boolean;
  showIcons?: boolean;
  refresh?: boolean;
  callData?: () => void;
  showProfile?: boolean;
  page?: string;
  statusBarBackgroundColor?: string;
  statusBarOpacity?: number;
  statusBarStyle?: "default" | "light-content" | "dark-content";
}

export const MainHeader: React.FC<MainHeaderProps> = React.memo(
  ({
    title,
    subtitle,
    showBackButton = false,
    showIcons = true,
    refresh = false,
    showProfile = false,
    callData,
    page,
    statusBarBackgroundColor = "#1a1a1a",
    statusBarOpacity = 1,
    statusBarStyle = "light-content",
  }) => {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const cartDetail = useSelector((state: RootState) => state.cart.detail);

    const handleBack = useCallback(() => {
      router.back();
    }, [router]);

    const handleAddNew = useCallback(() => {
      router.push({
        pathname: `/(tabs)/${page}/detail`,
        params: {
          id: null,
          name: null,
          type: "new",
        },
      });
    }, [router, page]);

    const handleProfile = useCallback(() => {
      router.push("/profile");
    }, [router]);

    const handleRefresh = useCallback(() => {
      callData?.();
    }, [callData]);

    return (
      <>
        <StatusBar barStyle={statusBarStyle} translucent />
        <View
          style={[
            styles.statusBarBackground,
            {
              height: insets.top,
              backgroundColor: statusBarBackgroundColor,
              opacity: statusBarOpacity,
            },
          ]}
        />
        <View
          style={[
            styles.headerWrapper,
            {
              paddingTop: insets.top,
              backgroundColor: statusBarBackgroundColor,
              opacity: statusBarOpacity,
            },
          ]}
        >
          <View style={styles.container}>
            <View style={styles.leftContainer}>
              {showBackButton && (
                <Pressable
                  onPress={handleBack}
                  style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
                  accessibilityLabel="Go back"
                >
                  <AntDesign name="arrowleft" size={24} color="#ED602D" />
                </Pressable>
              )}
              <View style={styles.textContainer}>
                {title && (
                  <ThemedText
                    type="title"
                    style={[
                      styles.title,
                      showBackButton && styles.titleWithBackButton,
                    ]}
                    numberOfLines={2}
                    ellipsizeMode="tail"
                  >
                    {title}
                  </ThemedText>
                )}
                {subtitle && (
                  <ThemedText type="default" style={styles.subtitle}>
                    {subtitle}
                  </ThemedText>
                )}
              </View>
            </View>
            <View style={styles.rightContainer}>
              {showIcons && (
                <Pressable
                  onPress={handleAddNew}
                  style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
                  accessibilityLabel="Add new item"
                >
                  <Octicons name="diff-added" size={24} color={Colors.dark.tint} />
                </Pressable>
              )}
              {refresh && (
                <Pressable
                  onPress={handleRefresh}
                  style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
                  accessibilityLabel="Refresh"
                >
                  <FontAwesome name="refresh" size={20} color={Colors.dark.tint} />
                </Pressable>
              )}
              {showProfile && (
                <Pressable
                  onPress={handleProfile}
                  style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
                  accessibilityLabel="View profile"
                >
                  <FontAwesome5 name="user-circle" size={20} color={Colors.dark.tint} />
                </Pressable>
              )}
            </View>
          </View>
        </View>
      </>
    );
  }
);

const styles = StyleSheet.create({
  statusBarBackground: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 999,
  },
  headerWrapper: {
    width: "100%",
    backgroundColor: Colors.dark.background,
    zIndex: 100,
  },
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: Colors.dark.background,
    borderBottomWidth: 1,
    borderBottomColor: "#222",
  },
  leftContainer: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  textContainer: {
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "center",
    flex: 1,
    marginLeft: 10,
  },
  title: {
    fontSize: 20,
    color: "#fff",
    lineHeight: 24,
    maxWidth: "90%",
  },
  titleWithBackButton: {
    marginLeft: 10,
  },
  subtitle: {
    fontSize: 12,
    color: "#ccc",
    marginTop: 4,
  },
  rightContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconButton: {
    padding: 4,
  },
  pressed: {
    opacity: 0.7,
  },
});