import React, { useState, useEffect, useRef } from "react";
import {
  StyleSheet,
  Text,
  View,
  Button,
  Dimensions,
  Animated,
  Easing,
} from "react-native";
import { Camera, CameraView } from "expo-camera";
import { useDispatch } from "react-redux";
import { searchByQR } from "@/utilities/apiCall";
import Toast from "react-native-toast-message";
import { useRouter } from "expo-router";
import { Entypo } from "@expo/vector-icons";
import { TouchableOpacity } from "react-native";
import { Colors } from "@/constants/Colors";

const { width, height } = Dimensions.get("window");
const QR_FRAME_SIZE = 250;

export default function ScanQR({ showScanner, onClose, apiCall }: any) {
  const dispatch = useDispatch();
  const router = useRouter();
  const [hasPermission, setHasPermission] = useState(null);
  const [scanned, setScanned] = useState(false);
  const [scannedData, setScannedData] = useState("");
  const scanLineAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (showScanner) {
      openCamera();
    }
  }, [showScanner]);

  useEffect(() => {
    // Animation loop for scan line
    Animated.loop(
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
    ).start();
  }, [scanLineAnim]);

  const openCamera = async () => {
    const { status } = await Camera.requestCameraPermissionsAsync();
    setHasPermission(status === "granted");
  };

  const handleBarcodeScanned = async ({ type, data }) => {
    setScanned(true);
    setScannedData(data);
    apiCall(data);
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
      <TouchableOpacity
        onPress={() => onClose()}
        style={{ position: "absolute", top: 20, right: 20, zIndex: 3 }}
      >
        <Entypo name="circle-with-cross" size={48} color="black" />
      </TouchableOpacity>
      <CameraView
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
                        outputRange: [0, QR_FRAME_SIZE - 2], // -2 for border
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
          {scanned && (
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
    height: "100%",
    position: "absolute",
    top: 0,
    right: 0,
    zIndex: 1,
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
    bottom: 200,
    overflow: "hidden",
  },
  message: {
    flex: 1,
    textAlign: "center",
    textAlignVertical: "center",
    fontSize: 18,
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
});
