import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Linking,
  Pressable,
  SafeAreaView,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import * as Location from "expo-location";

export default function LocationScreen() {
  const [permission, setPermission] = useState(false);
  const [location, setLocation] = useState(null);
  const [lastLocation, setLastLocation] = useState(null);
  const [address, setAddress] = useState("");
  const [searchText, setSearchText] = useState("");
  const [searchedLocation, setSearchedLocation] = useState(null);
  const [heading, setHeading] = useState(0);
  const [tracking, setTracking] = useState(false);
  const [history, setHistory] = useState([]);
  const [distance, setDistance] = useState(null);

  const [isCompassActive, setIsCompassActive] = useState(false);

  const locationWatcher = useRef(null);
  const compassWatcher = useRef(null);

  const requestPermission = async () => {
    const result = await Location.requestForegroundPermissionsAsync();

    if (result.status === "granted") {
      setPermission(true);
      Alert.alert("Success", "Location permission granted");
    } else {
      setPermission(false);
      Alert.alert("Permission Required", "Please allow location permission.");
    }
  };

  const getCurrentLocation = async () => {
    if (!permission) {
      await requestPermission();
      return;
    }

    const result = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

    setLocation(result);
    addToHistory(result);

    getAddress(result.coords.latitude, result.coords.longitude);
  };

  const getLastKnownLocation = async () => {
    if (!permission) {
      await requestPermission();
      return;
    }

    const result = await Location.getLastKnownPositionAsync();

    if (result) {
      setLastLocation(result);
    } else {
      Alert.alert("No Location", "No last known location available.");
    }
  };

  const refreshLocation = async () => {
    await getCurrentLocation();
  };

  const getHighAccuracyLocation = async () => {
    if (!permission) {
      await requestPermission();
      return;
    }

    const result = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Highest,
    });

    setLocation(result);
    addToHistory(result);

    getAddress(result.coords.latitude, result.coords.longitude);
  };

  const getAddress = async (latitude, longitude) => {
    const result = await Location.reverseGeocodeAsync({
      latitude: latitude,
      longitude: longitude,
    });

    if (result.length > 0) {
      const item = result[0];

      const fullAddress = [
        item.name,
        item.street,
        item.city,
        item.region,
        item.postalCode,
        item.country,
      ]
        .filter(Boolean)
        .join(", ");

      setAddress(fullAddress);
    }
  };

  const startTracking = async () => {
    if (!permission) {
      await requestPermission();
      return;
    }

    setTracking(true);

    locationWatcher.current = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        distanceInterval: 10,
        timeInterval: 5000,
      },
      (newLocation) => {
        setLocation(newLocation);

        addToHistory(newLocation);

        getAddress(newLocation.coords.latitude, newLocation.coords.longitude);
      },
    );
  };

  const stopTracking = () => {
    if (locationWatcher.current) {
      locationWatcher.current.remove();
      locationWatcher.current = null;
    }

    setTracking(false);
  };

  const startCompass = async () => {
    compassWatcher.current = await Location.watchHeadingAsync((data) => {
      setHeading(data.trueHeading);
    });
    setIsCompassActive(true);
  };

  const stopCompass = () => {
    if (compassWatcher.current) {
      compassWatcher.current.remove();
      compassWatcher.current = null;
    }

    setHeading(0);
    setIsCompassActive(false);
  };

  const searchLocation = async () => {
    if (searchText.trim() === "") {
      Alert.alert("Enter Address", "Please enter an address.");
      return;
    }

    const result = await Location.geocodeAsync(searchText);

    if (result.length === 0) {
      Alert.alert("Not Found", "Location could not be found.");
      return;
    }

    setSearchedLocation(result[0]);
  };

  const calculateDistance = () => {
    if (!location || !searchedLocation) {
      Alert.alert(
        "Distance",
        "Get current location and search an address first.",
      );
      return;
    }

    const lat1 = location.coords.latitude;
    const lon1 = location.coords.longitude;

    const lat2 = searchedLocation.latitude;
    const lon2 = searchedLocation.longitude;

    const earthRadius = 6371;

    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRadians(lat1)) *
        Math.cos(toRadians(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const aClamped = Math.min(1, Math.max(0, a));
    const c = 2 * Math.atan2(Math.sqrt(aClamped), Math.sqrt(1 - aClamped));

    const result = earthRadius * c;

    setDistance(result.toFixed(2));
  };

  const openGoogleMaps = () => {
    if (!location) {
      Alert.alert("Location Required", "Get your current location first.");
      return;
    }

    const latitude = location.coords.latitude;
    const longitude = location.coords.longitude;

    const url =
      `https://www.google.com/maps/search/?api=1` +
      `&query=${latitude},${longitude}`;

    Linking.openURL(url);
  };

  const shareCoordinates = async () => {
    if (!location) {
      Alert.alert("Location Required", "Get your current location first.");
      return;
    }

    const latitude = location.coords.latitude;
    const longitude = location.coords.longitude;

    await Share.share({
      message:
        `My Location\n\n` +
        `Latitude: ${latitude}\n` +
        `Longitude: ${longitude}`,
    });
  };

  const addToHistory = (newLocation) => {
    const item = {
      latitude: newLocation.coords.latitude,
      longitude: newLocation.coords.longitude,
      accuracy: newLocation.coords.accuracy,
      time: new Date().toLocaleTimeString(),
    };

    setHistory((oldHistory) => {
      return [item, ...oldHistory].slice(0, 10);
    });
  };

  const checkPermission = async () => {
    const result = await Location.getForegroundPermissionsAsync();

    if (result.status === "granted") {
      setPermission(true);
    }
  };

  useEffect(() => {
    checkPermission();

    return () => {
      if (locationWatcher.current) {
        locationWatcher.current.remove();
      }

      if (compassWatcher.current) {
        compassWatcher.current.remove();
      }
    };
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <Text style={styles.title}>Location Screen</Text>

        <Text style={styles.subtitle}>React Native + Expo SDK 54</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Location Permission</Text>

          <Text style={styles.status}>
            {permission ? "Permission Granted" : "Permission Not Granted"}
          </Text>

          <Button
            title="Request Location Permission"
            onPress={requestPermission}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Location</Text>

          <Button title="Fetch Current Location" onPress={getCurrentLocation} />

          <Button
            title="Fetch Last Known Location"
            onPress={getLastKnownLocation}
          />

          <Button title="Refresh Current Location" onPress={refreshLocation} />

          <Button
            title="Use High Accuracy Location"
            onPress={getHighAccuracyLocation}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Current Location</Text>

          {location ? (
            <>
              <Text>Latitude: {location.coords.latitude}</Text>

              <Text>Longitude: {location.coords.longitude}</Text>

              <Text>
                Accuracy:{" "}
                {location.coords.accuracy
                  ? `${location.coords.accuracy.toFixed(2)} meters`
                  : "Not available"}
              </Text>

              <Text>
                Altitude:{" "}
                {location.coords.altitude
                  ? `${location.coords.altitude.toFixed(2)} meters`
                  : "Not available"}
              </Text>

              <Text>
                Speed:{" "}
                {location.coords.speed
                  ? `${location.coords.speed.toFixed(2)} m/s`
                  : "Not available"}
              </Text>

              <Text>
                Heading:{" "}
                {location.coords.heading
                  ? `${location.coords.heading.toFixed(2)}°`
                  : "Not available"}
              </Text>

              <Text>Time: {new Date(location.timestamp).toLocaleString()}</Text>
            </>
          ) : (
            <Text>No current location.</Text>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Accuracy Indicator</Text>

          {location ? (
            <Text style={styles.accuracy}>
              {location.coords.accuracy <= 20
                ? "Excellent"
                : location.coords.accuracy <= 100
                  ? "Good"
                  : "Poor"}
            </Text>
          ) : (
            <Text>No accuracy information.</Text>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Current Address</Text>

          <Text>{address || "Address not available"}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Live Location Tracking</Text>

          <Text style={styles.status}>
            {tracking ? "Live Tracking: ON" : "Live Tracking: OFF"}
          </Text>

          {!tracking ? (
            <Button
              title="Start Live Location Tracking"
              onPress={startTracking}
            />
          ) : (
            <Button
              title="Stop Live Location Tracking"
              onPress={stopTracking}
            />
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Compass</Text>

          <Text style={styles.compass}>{Math.round(heading)}°</Text>

          <Text style={styles.direction}>{getDirection(heading)}</Text>

          {!isCompassActive ? (
            <Button title="Start Compass" onPress={startCompass} />
          ) : (
            <Button title="Stop Compass" onPress={stopCompass} />
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Search Location by Address</Text>

          <TextInput
            style={styles.input}
            placeholder="Enter address"
            value={searchText}
            onChangeText={setSearchText}
          />

          <Button title="Search Location" onPress={searchLocation} />

          {searchedLocation && (
            <View style={styles.result}>
              <Text>Latitude: {searchedLocation.latitude}</Text>

              <Text>Longitude: {searchedLocation.longitude}</Text>
            </View>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Distance Calculator</Text>

          <Button title="Calculate Distance" onPress={calculateDistance} />

          {distance && <Text style={styles.distance}>{distance} km</Text>}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Maps</Text>

          <Button title="Open in Google Maps" onPress={openGoogleMaps} />

          <Button title="Share Coordinates" onPress={shareCoordinates} />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Last Known Location</Text>

          {lastLocation ? (
            <>
              <Text>Latitude: {lastLocation.coords.latitude}</Text>

              <Text>Longitude: {lastLocation.coords.longitude}</Text>

              <Text>Accuracy: {lastLocation.coords.accuracy} meters</Text>
            </>
          ) : (
            <Text>No last known location.</Text>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Recent Location History</Text>

          {history.length === 0 ? (
            <Text>No location history.</Text>
          ) : (
            history.map((item, index) => (
              <View key={index} style={styles.historyItem}>
                <Text>Latitude: {item.latitude}</Text>

                <Text>Longitude: {item.longitude}</Text>

                <Text>Accuracy: {item.accuracy} meters</Text>

                <Text>Time: {item.time}</Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Button({ title, onPress }) {
  return (
    <Pressable style={styles.button} onPress={onPress}>
      <Text style={styles.buttonText}>{title}</Text>
    </Pressable>
  );
}

function toRadians(number) {
  return (number * Math.PI) / 180;
}

function getDirection(degrees) {
  if (degrees < 22.5) {
    return "North";
  }

  if (degrees < 67.5) {
    return "North East";
  }

  if (degrees < 112.5) {
    return "East";
  }

  if (degrees < 157.5) {
    return "South East";
  }

  if (degrees < 202.5) {
    return "South";
  }

  if (degrees < 247.5) {
    return "South West";
  }

  if (degrees < 292.5) {
    return "West";
  }

  if (degrees < 337.5) {
    return "North West";
  }

  return "North";
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },

  content: {
    padding: 16,
    paddingBottom: 40,
  },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#222",
  },

  subtitle: {
    color: "#777",
    marginBottom: 20,
  },

  card: {
    backgroundColor: "white",
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 12,
    color: "#222",
  },

  status: {
    marginBottom: 8,
    color: "#555",
  },

  button: {
    backgroundColor: "#2563EB",
    padding: 14,
    borderRadius: 8,
    marginTop: 10,
    alignItems: "center",
  },

  buttonText: {
    color: "white",
    fontSize: 15,
    fontWeight: "bold",
  },

  accuracy: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#16A34A",
  },

  compass: {
    fontSize: 40,
    fontWeight: "bold",
    textAlign: "center",
    color: "#2563EB",
  },

  direction: {
    textAlign: "center",
    fontSize: 18,
    marginBottom: 10,
  },

  input: {
    borderWidth: 1,
    borderColor: "#CCC",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },

  result: {
    backgroundColor: "#F1F5F9",
    padding: 12,
    marginTop: 12,
    borderRadius: 8,
  },

  distance: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#2563EB",
    textAlign: "center",
    marginTop: 15,
  },

  historyItem: {
    borderBottomWidth: 1,
    borderBottomColor: "#DDD",
    paddingVertical: 10,
  },
});
