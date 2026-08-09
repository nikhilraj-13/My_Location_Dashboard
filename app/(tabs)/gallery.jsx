import { VideoView, useVideoPlayer } from "expo-video";
import {
  View,
  Text,
  StyleSheet,
  Image,
  FlatList,
  Pressable,
  SafeAreaView,
} from "react-native";
import { useState } from "react";
import { useMediaStore } from "@/store/mediaStore";

function VideoItem({ uri }) {
  const player = useVideoPlayer({ uri }, (p) => {
    p.loop = false;
  });

  return (
    <VideoView
      player={player}
      style={styles.mediaThumbnail}
      allowsFullscreen
      allowsPictureInPicture={false}
      contentFit="cover"
    />
  );
}

export default function GalleryScreen() {
  const media = useMediaStore();
  const [selected, setSelected] = useState(null);

  if (media.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.title}>Gallery</Text>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🖼️</Text>
          <Text style={styles.emptyText}>No media yet.</Text>
          <Text style={styles.emptySubtext}>
            Capture a photo or video from the Camera tab.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (selected) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.detailHeader}>
          <Pressable onPress={() => setSelected(null)} style={styles.backButton}>
            <Text style={styles.backText}>← Back</Text>
          </Pressable>
          <Text style={styles.detailType}>
            {selected.type === "photo" ? "📷 Photo" : "🎥 Video"}
          </Text>
        </View>

        {selected.type === "photo" ? (
          <Image
            source={{ uri: selected.uri }}
            style={styles.fullImage}
            resizeMode="contain"
          />
        ) : (
          <VideoItem uri={selected.uri} />
        )}

        <View style={styles.detailInfo}>
          <Text style={styles.infoLabel}>Captured At</Text>
          <Text style={styles.infoValue}>{selected.capturedAt}</Text>

          {selected.width ? (
            <>
              <Text style={styles.infoLabel}>Dimensions</Text>
              <Text style={styles.infoValue}>
                {selected.width} × {selected.height}
              </Text>
            </>
          ) : null}

          <Text style={styles.infoLabel}>URI</Text>
          <Text style={styles.infoUri} numberOfLines={3}>
            {selected.uri}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Gallery</Text>
      <Text style={styles.subtitle}>{media.length} item{media.length !== 1 ? "s" : ""} captured</Text>

      <FlatList
        data={media}
        keyExtractor={(_, index) => String(index)}
        numColumns={2}
        contentContainerStyle={styles.grid}
        columnWrapperStyle={styles.row}
        renderItem={({ item }) => (
          <Pressable style={styles.gridItem} onPress={() => setSelected(item)}>
            {item.type === "photo" ? (
              <Image
                source={{ uri: item.uri }}
                style={styles.mediaThumbnail}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.videoThumb}>
                <Text style={styles.videoIcon}>🎥</Text>
              </View>
            )}
            <View style={styles.itemMeta}>
              <Text style={styles.itemType}>
                {item.type === "photo" ? "📷" : "🎥"} {item.type}
              </Text>
              <Text style={styles.itemTime}>{item.capturedAt}</Text>
            </View>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#222",
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  subtitle: {
    fontSize: 14,
    color: "#777",
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: 80,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#777",
    textAlign: "center",
    paddingHorizontal: 40,
  },
  grid: {
    paddingHorizontal: 10,
    paddingBottom: 30,
  },
  row: {
    gap: 10,
    marginBottom: 10,
  },
  gridItem: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    overflow: "hidden",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  mediaThumbnail: {
    width: "100%",
    height: 160,
    backgroundColor: "#000",
  },
  videoThumb: {
    width: "100%",
    height: 160,
    backgroundColor: "#111",
    justifyContent: "center",
    alignItems: "center",
  },
  videoIcon: {
    fontSize: 48,
  },
  itemMeta: {
    padding: 8,
  },
  itemType: {
    fontSize: 13,
    fontWeight: "600",
    color: "#333",
    textTransform: "capitalize",
  },
  itemTime: {
    fontSize: 11,
    color: "#888",
    marginTop: 2,
  },
  // Detail view
  detailHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 16,
  },
  backButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: "#2563EB",
    borderRadius: 8,
  },
  backText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },
  detailType: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#222",
  },
  fullImage: {
    width: "100%",
    height: 320,
    backgroundColor: "#000",
  },
  detailInfo: {
    padding: 16,
    backgroundColor: "#fff",
    margin: 12,
    borderRadius: 12,
  },
  infoLabel: {
    fontSize: 11,
    color: "#777",
    textTransform: "uppercase",
    marginTop: 10,
    marginBottom: 3,
  },
  infoValue: {
    fontSize: 15,
    color: "#222",
    fontWeight: "600",
  },
  infoUri: {
    fontSize: 11,
    color: "#555",
    lineHeight: 16,
  },
});
