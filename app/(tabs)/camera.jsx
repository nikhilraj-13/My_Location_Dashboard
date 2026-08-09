import { CameraView, useCameraPermissions } from "expo-camera";
import {
  View,
  Text,
  StyleSheet,
  Image,
  Pressable,
  ScrollView,
} from "react-native";
import { useState, useRef } from "react";
import Slider from "@react-native-community/slider";

export default function CameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();

  const cameraRef = useRef(null);

  const [facing, setFacing] = useState("back");
  const [flash, setFlash] = useState("off");
  const [torch, setTorch] = useState(false);
  const [mode, setMode] = useState("picture");
  const [zoom, setZoom] = useState(0);
  const [media, setMedia] = useState(null);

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
      setMedia({
        type: "photo",
        uri: photo.uri,
        width: photo.width,
        height: photo.height,
      });
    }
  };

  const recordVideo = async () => {
    if (!cameraRef.current) return;

    const video = await cameraRef.current.recordAsync();

    if (video) {
      setMedia({
        type: "video",
        uri: video.uri,
      });
    }
  };

  const stopVideo = () => {
    if (!cameraRef.current) return;

    cameraRef.current.stopRecording();
  };

  const activatePhotoMode = () => {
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

        {media && (
          <View style={styles.mediaBox}>
            <Text style={styles.mediaTitle}>Captured {media.type}</Text>

            {media.type === "photo" && (
              <Image source={{ uri: media.uri }} style={styles.previewImage} />
            )}

            <ScrollView>
              <Text style={styles.uriText}>URI:</Text>

              <Text style={styles.mediaText}>{media.uri}</Text>

              {media.width && (
                <Text style={styles.mediaText}>
                  Size: {media.width} × {media.height}
                </Text>
              )}
            </ScrollView>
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

  mediaBox: {
    position: "absolute",
    left: 12,
    right: 12,
    bottom: 170,
    maxHeight: 250,
    padding: 12,
    borderRadius: 15,
    backgroundColor: "rgba(5,5,5,0.94)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
  },

  mediaTitle: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "700",
    marginBottom: 10,
  },

  previewImage: {
    width: 100,
    height: 100,
    borderRadius: 12,
    marginBottom: 8,
  },

  uriText: {
    color: "#4ADE3A",
    fontSize: 13,
    fontWeight: "700",
  },

  mediaText: {
    color: "#ddd",
    fontSize: 12,
    marginTop: 5,
    lineHeight: 17,
  },
});
