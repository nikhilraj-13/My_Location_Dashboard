import { CameraView, useCameraPermissions } from "expo-camera";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Alert,
  ScrollView,
} from "react-native";
import { useState, useRef } from "react";

export default function ScannerScreen() {
  const [permission, requestPermission] = useCameraPermissions();

  const cameraRef = useRef(null);

  const [scanned, setScanned] = useState(false);
  const [scannedData, setScannedData] = useState(null);

  const handleBarcodeScanned = ({ type, data }) => {
    if (scanned) return;

    setScanned(true);

    setScannedData({
      type,
      data,
    });

    Alert.alert("Code Scanned", data);
  };

  const scanAgain = () => {
    setScanned(false);
    setScannedData(null);
  };

  if (!permission) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadingText}>
          Loading camera...
        </Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.title}>
          Camera Permission Needed
        </Text>

        <Pressable
          style={styles.permissionButton}
          onPress={requestPermission}
        >
          <Text style={styles.buttonText}>
            Grant Permission
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing="back"
        autofocus="on"
        barcodeScannerSettings={{
          barcodeTypes: [
            "qr",
            "ean13",
            "ean8",
            "upc_a",
            "upc_e",
            "code39",
            "code93",
            "code128",
            "codabar",
            "itf14",
            "datamatrix",
            "pdf417",
            "aztec",
          ],
        }}
        onBarcodeScanned={
          scanned ? undefined : handleBarcodeScanned
        }
      />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          Scan QR or Barcode
        </Text>

        <Text style={styles.headerSubtitle}>
          Point your camera at a code to scan
        </Text>
      </View>

      <View style={styles.scannerContainer}>
        <View style={styles.scannerBox}>
          <View style={styles.cornerTopLeft} />
          <View style={styles.cornerTopRight} />
          <View style={styles.cornerBottomLeft} />
          <View style={styles.cornerBottomRight} />

          {!scanned && (
            <View style={styles.scanLine} />
          )}
        </View>

        <Text style={styles.scanText}>
          {scanned
            ? "Code detected"
            : "Place the code inside the box"}
        </Text>
      </View>

      <View style={styles.bottomContainer}>
        <Pressable style={styles.galleryButton}>
          <Text style={styles.galleryButtonText}>
            Upload From Gallery
          </Text>
        </Pressable>

        <Pressable style={styles.scanButton}>
          <View style={styles.scanButtonInner} />
        </Pressable>
      </View>

      {scannedData && (
        <View style={styles.resultBox}>
          <View style={styles.resultHeader}>
            <Text style={styles.resultTitle}>
              Scan Result
            </Text>

            <Pressable onPress={scanAgain}>
              <Text style={styles.closeText}>
                ×
              </Text>
            </Pressable>
          </View>

          <Text style={styles.resultLabel}>
            Type
          </Text>

          <Text style={styles.resultText}>
            {scannedData.type}
          </Text>

          <Text style={styles.resultLabel}>
            Data
          </Text>

          <ScrollView style={styles.dataScroll}>
            <Text style={styles.resultText}>
              {scannedData.data}
            </Text>
          </ScrollView>

          <Pressable
            style={styles.scanAgainButton}
            onPress={scanAgain}
          >
            <Text style={styles.scanAgainText}>
              Scan Again
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },

  camera: {
    flex: 1,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#111",
  },

  loadingText: {
    color: "#fff",
    fontSize: 18,
  },

  permissionContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 30,
    backgroundColor: "#111",
  },

  title: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
  },

  permissionButton: {
    backgroundColor: "#2196F3",
    paddingHorizontal: 25,
    paddingVertical: 14,
    borderRadius: 8,
  },

  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },

  header: {
    position: "absolute",
    top: 50,
    left: 20,
    right: 20,
    alignItems: "center",
  },

  headerTitle: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "bold",
  },

  headerSubtitle: {
    color: "#ddd",
    fontSize: 14,
    marginTop: 6,
  },

  scannerContainer: {
    position: "absolute",
    top: "25%",
    left: 0,
    right: 0,
    alignItems: "center",
  },

  scannerBox: {
    width: 260,
    height: 260,
    position: "relative",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.5)",
  },

  cornerTopLeft: {
    position: "absolute",
    top: -2,
    left: -2,
    width: 40,
    height: 40,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderColor: "#00ff88",
  },

  cornerTopRight: {
    position: "absolute",
    top: -2,
    right: -2,
    width: 40,
    height: 40,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderColor: "#00ff88",
  },

  cornerBottomLeft: {
    position: "absolute",
    bottom: -2,
    left: -2,
    width: 40,
    height: 40,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderColor: "#00ff88",
  },

  cornerBottomRight: {
    position: "absolute",
    bottom: -2,
    right: -2,
    width: 40,
    height: 40,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderColor: "#00ff88",
  },

  scanLine: {
    position: "absolute",
    left: 10,
    right: 10,
    top: "50%",
    height: 2,
    backgroundColor: "#00ff88",
  },

  scanText: {
    color: "#fff",
    fontSize: 14,
    marginTop: 20,
  },

  bottomContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 30,
    alignItems: "center",
  },

  galleryButton: {
    backgroundColor: "#fff",
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 25,
    marginBottom: 25,
  },

  galleryButtonText: {
    color: "#222",
    fontSize: 14,
    fontWeight: "600",
  },

  scanButton: {
    width: 75,
    height: 75,
    borderRadius: 40,
    borderWidth: 4,
    borderColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },

  scanButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#fff",
  },

  resultBox: {
    position: "absolute",
    left: 15,
    right: 15,
    bottom: 30,
    backgroundColor: "#fff",
    padding: 18,
    borderRadius: 15,
  },

  resultHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },

  resultTitle: {
    color: "#222",
    fontSize: 20,
    fontWeight: "bold",
  },

  closeText: {
    color: "#555",
    fontSize: 28,
  },

  resultLabel: {
    color: "#777",
    fontSize: 12,
    marginTop: 5,
    marginBottom: 3,
    textTransform: "uppercase",
  },

  resultText: {
    color: "#222",
    fontSize: 14,
    marginBottom: 8,
  },

  dataScroll: {
    maxHeight: 70,
  },

  scanAgainButton: {
    backgroundColor: "#2196F3",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },

  scanAgainText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "bold",
  },
});