"use client"

import { ThemedText } from "@/components/ThemedText"
import { Colors } from "@/constants/Colors"
import { AntDesign, FontAwesome5, Octicons } from "@expo/vector-icons"
import FontAwesome from "@expo/vector-icons/FontAwesome"
import { useRouter } from "expo-router"
import type React from "react"
import { Pressable, StatusBar, StyleSheet, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useSelector } from "react-redux"

type MainHeaderProps = {
  title?: string // Optional title (e.g., "Welcome, User" or "Detail")
  subtitle?: string // Optional subtitle (e.g., "Your cart items")
  showBackButton?: boolean // Show back button (for screens like detail)
  showIcons?: boolean // Show search and cart icons
  refresh?: boolean
  callData?: () => void
  showProfile?: boolean // Show profile icon
  page?: string
  // New props for status bar customization
  statusBarBackgroundColor?: string
  statusBarOpacity?: number
  statusBarStyle?: "default" | "light-content" | "dark-content"
}

export const MainHeader: React.FC<MainHeaderProps> = ({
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
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const cartDetail = useSelector((state: any) => state.cart.detail)
  // const STATUS_BAR_HEIGHT = Platform.OS === 'android' ? StatusBar.currentHeight : 0;


  return (
    <>
      {/* Status Bar Configuration */}
      <StatusBar barStyle={statusBarStyle} backgroundColor="#1a1a1a" translucent={true} />

      {/* Status Bar Background */}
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

      {/* Header Container with padding for status bar */}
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
              <Pressable onPress={() => router.back()} style={({ pressed }) => [pressed && { opacity: 0.7 }]}>
                <AntDesign name="arrowleft" size={24} color="#ED602D" />
              </Pressable>
            )}
            <View style={{ flexDirection: "column", alignItems: "flex-start", justifyContent: "center" }}>
              {title && (
                <ThemedText type="title" style={[styles.title, showBackButton && { marginLeft: 10, marginBottom: 0 }]}>
                  {title}
                </ThemedText>
              )}

              {subtitle && (
                <ThemedText
                  type="default"
                  style={{
                    fontSize: 8,
                    color: "#ccc",
                    marginTop: 0,
                    marginLeft: 10,
                    padding: 0,
                    lineHeight: 8,
                  }}
                >
                  {subtitle}
                </ThemedText>
              )}
            </View>
          </View>
          {showIcons && (
            <View style={styles.iconsContainer}>
              <Pressable
                onPress={() =>
                  router.push({
                    pathname: `/(tabs)/${page}/detail`,
                    params: {
                      id: null,
                      name: null,
                      type: "new",
                    },
                  })
                }
                style={({ pressed }) => [{ marginRight: 5 }, pressed && { opacity: 0.7 }]}
              >
                <Octicons name="diff-added" size={24} color={Colors.dark.tint} />
              </Pressable>
            </View>
          )}

          {refresh && (
            <View>
              <Pressable onPress={() => callData && callData()} style={{ marginRight: 5 }}>
                <FontAwesome name="refresh" size={20} color={Colors.dark.tint} />
              </Pressable>
            </View>
          )}

          {showProfile && (
            <View>
              <Pressable onPress={() => router.push("/profile")} style={{ marginRight: 5 }}>
                <FontAwesome5 name="user-circle" size={20} color={Colors.dark.tint} />
              </Pressable>
            </View>
          )}
        </View>
      </View>
    </>
  )
}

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
    width: "100%",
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
    flex: 1, // Allow leftContainer to take available space but not overflow
  },
  title: {
    flexShrink: 1, // Allow title to shrink if needed
    flexWrap: "wrap", // Enable text wrapping
    fontSize: 20,
    color: "#fff",
    marginBottom: 0,
    lineHeight: 24,
  },
  iconsContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
});
