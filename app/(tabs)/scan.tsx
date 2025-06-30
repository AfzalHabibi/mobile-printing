import { searchBySerialNumber } from "@/utilities/apiCall";
import { useFocusEffect } from "@react-navigation/native";
import { Camera, CameraView } from "expo-camera";
import { useRouter } from "expo-router";
import React, { useCallback, useRef, useState } from "react";
import {
  Animated,
  Button,
  Dimensions,
  Easing,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Toast from "react-native-toast-message";
import { useDispatch } from "react-redux";

const { width, height } = Dimensions.get("window");
const QR_FRAME_SIZE = 250;

export default function App() {
  const dispatch = useDispatch();
  const router = useRouter();
  const [hasPermission, setHasPermission] = useState(null);
  const [scanned, setScanned] = useState(false);
  const [error, setError] = useState(false);
  const [scannedData, setScannedData] = useState("");
  const scanLineAnim = useRef(new Animated.Value(0)).current; // Animation value
  const cameraRef = useRef(null); // Reference to CameraView
  const animationLoopRef = useRef(null); // Reference to store the animation loop

  // Request camera permissions
  const requestPermissions = useCallback(async () => {
    const { status } = await Camera.requestCameraPermissionsAsync();
    setHasPermission(status === "granted");
  }, []);

  // Initialize camera and permissions when screen is focused
  useFocusEffect(
    useCallback(() => {
      console.log("zee start --->");
      // Reset states
      setScanned(false);
      setScannedData("");
      setError(false);
      setHasPermission(null); // Reset permission to trigger recheck

      // Request permissions
      requestPermissions();

      // Stop any existing animation and reset
      if (animationLoopRef.current) {
        animationLoopRef.current.stop();
      }
      scanLineAnim.setValue(0);

      // Start animation after a small delay to ensure cleanup is complete
      const startAnimation = () => {
        const animation = Animated.loop(
          Animated.sequence([
            Animated.timing(scanLineAnim, {
              toValue: 1,
              duration: 1800,
              easing: Easing.linear,
              useNativeDriver: true,
            }),
            Animated.timing(scanLineAnim, {
              toValue: 0,
              duration: 1800,
              easing: Easing.linear,
              useNativeDriver: true,
            }),
          ])
        );
        animationLoopRef.current = animation;
        animation.start();
      };

      // Use setTimeout to ensure animation starts after component is ready
      const timeoutId = setTimeout(startAnimation, 100);

      // Cleanup when screen is unfocused
      return () => {
        console.log("zee close screen");
        clearTimeout(timeoutId);
        if (animationLoopRef.current) {
          animationLoopRef.current.stop(); // Stop the animation loop
          animationLoopRef.current = null; // Clear reference
        }
        scanLineAnim.setValue(0); // Reset animation value
      };
    }, [scanLineAnim, requestPermissions])
  );

  const handleBarcodeScanned = async ({ type, data }) => {
    setError(false);
    setScanned(true);
    setScannedData(data);
    const response = await searchBySerialNumber(dispatch, {
      tracking_number: data,
    });
    if (response) {
      Toast.show({
        type: "success",
        text1: "Scan Success",
        text2: "Data Fetched Successfully.",
      });
      router.push({
        pathname: "/(tabs)/inventory/detail-log",
        params: { id: response?.tracking_number, name: response?.status },
      });
    } else {
      Toast.show({
        type: "error",
        text1: "Incorrect Scan",
        text2: "No Matching data Found in our App",
      });
      setError(true);
    }
  };

  if (hasPermission === null) {
    return <Text style={styles.message}>Requesting camera permission...</Text>;
  }

  if (hasPermission === false) {
    return (
      <Text style={styles.message}>
        No access to camera. Please grant permission.
      </Text>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing="back"
        barcodeScannerSettings={{
          barcodeTypes: ["qr"],
        }}
        onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
      />
      {/* Overlay for QR scanning */}
      <View style={styles.overlay}>
        {/* Top overlay */}
        <View style={styles.topOverlay} />
        {/* Middle section with transparent QR frame */}
        <View style={styles.middleOverlay}>
          <View style={styles.sideOverlay} />
          <View style={styles.qrFrame}>
            {/* Corner markers */}
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
            {/* Animated scan line */}
            <Animated.View
              style={[
                styles.scanLine,
                {
                  transform: [
                    {
                      translateY: scanLineAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, QR_FRAME_SIZE - 2],
                      }),
                    },
                  ],
                },
              ]}
            />
          </View>
          <View style={styles.sideOverlay} />
        </View>
        {/* Bottom overlay */}
        <View style={styles.bottomOverlay}>
          {error && (
            <View style={styles.buttonContainer}>
              <Button
                title="Try Again"
                onPress={() => setScanned(false)}
                color="black"
              />
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

// Styles remain unchanged
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
  },
  camera: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  topOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
  },
  middleOverlay: {
    flexDirection: "row",
    height: QR_FRAME_SIZE,
  },
  sideOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
  },
  qrFrame: {
    width: QR_FRAME_SIZE,
    height: QR_FRAME_SIZE,
    borderWidth: 2,
    borderColor: "black",
    backgroundColor: "transparent",
    position: "relative",
  },
  corner: {
    width: 20,
    height: 20,
    borderColor: "black",
    position: "absolute",
  },
  topLeft: {
    borderTopWidth: 3,
    borderLeftWidth: 3,
    top: -2,
    left: -2,
  },
  topRight: {
    borderTopWidth: 3,
    borderRightWidth: 3,
    top: -2,
    right: -2,
  },
  bottomLeft: {
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    bottom: -2,
    left: -2,
  },
  bottomRight: {
    borderBottomWidth: 3,
    borderRightWidth: 3,
    bottom: -2,
    right: -2,
  },
  bottomOverlay: {
    flex: 1,
    marginTop: 0,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  buttonContainer: {
    position: "absolute",
    alignSelf: "center",
    borderColor: "#ED602D",
    borderWidth: 1,
    borderRadius: 5,
    overflow: "hidden",
    bottom: 200,
  },
  scanLine: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: "#ED602D",
    opacity: 0.8,
    borderRadius: 2,
  },
  message: {
    flex: 1,
    textAlign: "center",
    textAlignVertical: "center",
    fontSize: 18,
  },
});
