import { CameraView, useCameraPermissions, useMicrophonePermissions } from "expo-camera";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Alert,
} from "react-native";
import { useState, useRef } from "react";
import Slider from "@react-native-community/slider";
import { addMedia } from "@/store/mediaStore";

export default function CameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [micPermission, requestMicPermission] = useMicrophonePermissions();

  const cameraRef = useRef(null);

  const [facing, setFacing] = useState("back");
  const [flash, setFlash] = useState("off");
  const [torch, setTorch] = useState(false);
  const [mode, setMode] = useState("picture");
  const [zoom, setZoom] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [savedBadge, setSavedBadge] = useState("");

  const showBadge = (text) => {
    setSavedBadge(text);
    setTimeout(() => setSavedBadge(""), 2000);
  };

  const switchCamera = () => {
    setFacing((current) => (current === "back" ? "front" : "back"));
    setTorch(false);
    setFlash("off");
  };

  const switchFlash = () => {
    if (flash === "off") {
      setFlash("on");
    } else if (flash === "on") {
      setFlash("auto");
    } else {
      setFlash("off");
    }
  };

  const switchTorch = () => {
    setTorch((current) => !current);
  };

  const takePhoto = async () => {
    if (!cameraRef.current) return;

    const photo = await cameraRef.current.takePictureAsync({
      quality: 0.8,
    });

    if (photo) {
      addMedia({
        type: "photo",
        uri: photo.uri,
        width: photo.width,
        height: photo.height,
        capturedAt: new Date().toLocaleTimeString(),
      });
      showBadge("📷 Photo saved to Gallery");
    }
  };

  const recordVideo = async () => {
    if (!cameraRef.current) return;

    if (!micPermission || !micPermission.granted) {
      const micRes = await requestMicPermission();
      if (!micRes.granted) {
        Alert.alert("Microphone Required", "Microphone permission is required to record video.");
        return;
      }
    }

    setIsRecording(true);
    const video = await cameraRef.current.recordAsync();

    if (video) {
      addMedia({
        type: "video",
        uri: video.uri,
        capturedAt: new Date().toLocaleTimeString(),
      });
      showBadge("🎥 Video saved to Gallery");
    }
    setIsRecording(false);
  };

  const stopVideo = () => {
    if (!cameraRef.current || !isRecording) return;

    cameraRef.current.stopRecording();
    setIsRecording(false);
  };

  const activatePhotoMode = () => {
    if (isRecording) stopVideo();
    setMode("picture");
  };

  const activateVideoMode = () => {
    setMode("video");
  };

  if (!permission) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadingText}>Loading camera...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.title}>Camera Permission Needed</Text>

        <Pressable style={styles.permissionButton} onPress={requestPermission}>
          <Text style={styles.buttonText}>Grant Permission</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.cameraContainer}>
        <CameraView
          style={styles.camera}
          ref={cameraRef}
          facing={facing}
          mode={mode}
          zoom={zoom}
          flash={flash}
          enableTorch={torch}
          autofocus="on"
        />

        <View style={styles.topControls}>
          <Pressable style={styles.controlButton} onPress={switchCamera}>
            <Text style={styles.controlText}>Flip Camera</Text>
          </Pressable>

          <Pressable style={styles.controlButton} onPress={switchFlash}>
            <Text style={styles.controlText}>Flash: {flash.toUpperCase()}</Text>
          </Pressable>

          <Pressable style={styles.controlButton} onPress={switchTorch}>
            <Text style={styles.controlText}>
              Torch: {torch ? "ON" : "OFF"}
            </Text>
          </Pressable>
        </View>

        <View style={styles.zoomContainer}>
          <View style={styles.zoomHeader}>
            <Text style={styles.zoomTitle}>Zoom</Text>

            <Text style={styles.zoomValue}>{(zoom * 100).toFixed(0)}%</Text>
          </View>

          <Slider
            style={styles.zoomSlider}
            minimumValue={0}
            maximumValue={1}
            value={zoom}
            minimumTrackTintColor="#00ff88"
            maximumTrackTintColor="rgba(255,255,255,0.35)"
            onValueChange={setZoom}
          />
        </View>

        <View style={styles.modeContainer}>
          <Pressable
            style={
              mode === "picture" ? styles.activeModeButton : styles.modeButton
            }
            onPress={activatePhotoMode}
          >
            <Text style={styles.modeText}>Photo</Text>
          </Pressable>

          <Pressable
            style={
              mode === "video" ? styles.activeModeButton : styles.modeButton
            }
            onPress={activateVideoMode}
          >
            <Text style={styles.modeText}>Video</Text>
          </Pressable>
        </View>

        <View style={styles.captureContainer}>
          {mode === "picture" && (
            <Pressable style={styles.captureButton} onPress={takePhoto}>
              <View style={styles.captureInner} />
            </Pressable>
          )}

          {mode === "video" && (
            <>
              <Pressable style={styles.videoButton} onPress={recordVideo}>
                <View style={styles.videoInner} />
              </Pressable>

              <Pressable style={styles.stopButton} onPress={stopVideo}>
                <Text style={styles.stopText}>STOP</Text>
              </Pressable>
            </>
          )}
        </View>

        {savedBadge !== "" && (
          <View style={styles.savedBadge}>
            <Text style={styles.savedBadgeText}>{savedBadge}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },

  cameraContainer: {
    flex: 1,
    overflow: "hidden",
    backgroundColor: "#000",
  },

  camera: {
    flex: 1,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#050505",
  },

  loadingText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },

  permissionContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 30,
    backgroundColor: "#080808",
  },

  title: {
    color: "#fff",
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 20,
    textAlign: "center",
  },

  permissionButton: {
    backgroundColor: "#4ADE3A",
    paddingHorizontal: 28,
    paddingVertical: 15,
    borderRadius: 14,
    shadowColor: "#4ADE3A",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 8,
  },

  buttonText: {
    color: "#000",
    fontSize: 16,
    fontWeight: "700",
  },

  topControls: {
    position: "absolute",
    top: 45,
    left: 14,
    right: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },

  controlButton: {
    flex: 1,
    minHeight: 48,
    paddingHorizontal: 10,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: "rgba(10,10,10,0.78)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
    justifyContent: "center",
    alignItems: "center",
  },

  controlText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
  },

  zoomContainer: {
    position: "absolute",
    left: 18,
    right: 18,
    bottom: 215,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 15,
    backgroundColor: "rgba(10,10,10,0.82)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
  },

  zoomHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 2,
  },

  zoomTitle: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },

  zoomValue: {
    color: "#4ADE3A",
    fontSize: 14,
    fontWeight: "700",
  },

  zoomSlider: {
    width: "100%",
    height: 40,
  },

  modeContainer: {
    position: "absolute",
    bottom: 130,
    left: 20,
    right: 20,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 35,
  },

  modeButton: {
    minWidth: 120,
    paddingVertical: 11,
    paddingHorizontal: 25,
    borderRadius: 14,
    backgroundColor: "rgba(10,10,10,0.75)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
    alignItems: "center",
  },

  activeModeButton: {
    minWidth: 120,
    paddingVertical: 11,
    paddingHorizontal: 25,
    borderRadius: 14,
    backgroundColor: "rgba(10,10,10,0.85)",
    borderWidth: 2,
    borderColor: "#4ADE3A",
    alignItems: "center",
    shadowColor: "#4ADE3A",
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },

  modeText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },

  captureContainer: {
    position: "absolute",
    bottom: 25,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 25,
  },

  captureButton: {
    width: 82,
    height: 82,
    borderRadius: 41,
    borderWidth: 5,
    borderColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
    shadowColor: "#fff",
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },

  captureInner: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: "#fff",
  },

  videoButton: {
    width: 82,
    height: 82,
    borderRadius: 41,
    borderWidth: 5,
    borderColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
    shadowColor: "#ff3030",
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },

  videoInner: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: "#ff3030",
  },

  stopButton: {
    position: "absolute",
    right: 25,
    minWidth: 78,
    height: 50,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: "rgba(10,10,10,0.85)",
    borderWidth: 1,
    borderColor: "#ff3030",
    justifyContent: "center",
    alignItems: "center",
  },

  stopText: {
    color: "#ff3030",
    fontSize: 15,
    fontWeight: "800",
  },

  savedBadge: {
    position: "absolute",
    bottom: 180,
    alignSelf: "center",
    backgroundColor: "rgba(0,0,0,0.82)",
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },

  savedBadgeText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
});
