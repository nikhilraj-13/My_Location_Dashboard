import {View, Pressable, Text, Alert, StyleSheet, Button} from "react-native"
import * as Location from "expo-location"
import {useState} from "react"


export default function LocationScreen(){
    const [currLocation , setCurrLocation] = useState(null);
    const [prevLocation , setPrevLocation] = useState(null);
    const [address, setAddress] = useState(null);
    const requestPermission = async()=>{
        const status = await Location.requestForegroundPermissionsAsync()

        if(!status.granted){
            Alert.alert("permission denide")
            return;
        }
    }

    const getCurrentLocation = async()=>{
        const currentLocation = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced
        })
        if(currentLocation){
            console.log(currentLocation);
            setCurrLocation(currentLocation);
        }

        const Address = await Location.reverseGeocodeAsync({
            latitude:currentLocation.coords.latitude,
            longitude: currentLocation.coords.longitude,
        })

        if(Address){
            console.log(Address);
            setAddress(Address);
        }

    }

    const getLastLocation = async()=>{
        const LastLocation = await Location.getLastKnownPositionAsync()
        if(LastLocation){
            console.log(LastLocation);
            setPrevLocation(LastLocation);
        }
    }

    return(
        <View style={styles.container} >
            <Text style={styles.title}>My Location Dashboard</Text>
            <Button title="Request permission" onPress={requestPermission} />
            <View style={styles.spacing}/>
            <Button title="Current Location" onPress={getCurrentLocation} />
            <View style={styles.spacing}/>
            <Button title="Last Location" onPress={getLastLocation} />
            {
                currLocation && (
                    <View style={styles.card}>
                        <Text> Current Location</Text>
                        <Text style={styles.txt}><Text style={styles.label}>Latitude:</Text> {currLocation.coords.latitude}</Text>
                        <Text style={styles.txt}><Text style={styles.label}>Longitude:</Text> {currLocation.coords.longitude}</Text>
                        <Text style={styles.txt}><Text style={styles.label}>Accuracy:</Text> {currLocation.coords.accuracy}</Text>
                        <Text style={styles.txt}><Text style={styles.label}>Altitude:</Text> {currLocation.coords.altitude}</Text>
                        <Text style={styles.txt}><Text style={styles.label}>Heading:</Text> {currLocation.coords.heading}</Text>
                        <Text style={styles.txt}><Text style={styles.label}>Speed:</Text> {currLocation.coords.speed}</Text>
                    </View>
                )
            }

            {
                address && (
                    <View style={styles.card}>
                        <Text style={styles.heading}> Current Address </Text>
                        <Text style={styles.txt}><Text style={styles.label} >Name:</Text> {address[0].name}</Text>
                        <Text style={styles.txt}><Text style={styles.label}>Street:</Text> {address[0].street}</Text>
                        <Text style={styles.txt}><Text style={styles.label}>City:</Text> {address[0].city}</Text>
                        <Text style={styles.txt}><Text style={styles.label}>State:</Text> {address[0].region}</Text>
                        <Text style={styles.txt}><Text style={styles.label}>Country: </Text> {address[0].country}</Text>
                        <Text style={styles.txt}><Text style={styles.label}>PIN Code:</Text> {address[0].postalCode}</Text>
                    </View>
                )
            }

        </View>
    )
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#F5F5F5",
  },

  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
  },

  spacing: {
    height: 15,
  },

  card: {
    marginTop: 20,
    padding: 15,
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    elevation: 3, // Android shadow
    shadowColor: "#000", // iOS shadow
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },

  heading: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#333",
  },
   label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },

  txt: {
    fontSize: 16,
    color: '#555',
    marginVertical: 4,
    lineHeight: 24,
  },
});