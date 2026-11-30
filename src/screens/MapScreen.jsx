import { useLayoutEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import MapBottomBar from "../components/MapBottomBar";
import NavigationAppModal from "../components/NavigationAppModal";
import { useUserLocation } from "../hooks/useUserLocation";
import { COLORS } from "../theme/theme";
import {
    DEFAULT_REGION,
    openInGoogleMaps,
    openInWaze,
} from "../utils/mapNavigation";

export default function MapScreen({ navigation, route }) {
    const mapRef = useRef(null);
    const onSelectLocation = route?.params?.onSelectLocation;
    const onAddToSchedule = route?.params?.onAddToSchedule;

    const { userLocation, locationDenied } = useUserLocation(mapRef);
    const [pickedLocation, setPickedLocation] = useState(null);
    const [navModalVisible, setNavModalVisible] = useState(false);

    function handleClearPin() {
        setNavModalVisible(false);
        setPickedLocation(null);
    }

    useLayoutEffect(() => {
        navigation.setOptions({
            headerRight: () =>
                pickedLocation ? (
                    <Pressable
                        style={({ pressed }) => [
                            styles.headerClearBtn,
                            pressed && styles.pressed,
                        ]}
                        onPress={handleClearPin}
                    >
                        <Text style={styles.headerClearText}>Clear Pin</Text>
                    </Pressable>
                ) : null,
        });
    }, [navigation, pickedLocation]);

    function handleMapPress(event) {
        const { latitude, longitude } = event?.nativeEvent?.coordinate || {};
        if (
            typeof latitude !== "number" ||
            typeof longitude !== "number" ||
            Number.isNaN(latitude) ||
            Number.isNaN(longitude)
        ) {
            return;
        }

        setPickedLocation({
            name: "Selected location",
            latitude,
            longitude,
        });
    }

    function handleAddToSchedule() {
        if (!pickedLocation) return;

        if (typeof onAddToSchedule === "function") {
            onAddToSchedule(pickedLocation);
            return;
        }

        navigation.navigate("CreateWorkout", { location: pickedLocation });
    }

    function handleUseLocation() {
        if (!pickedLocation) return;
        if (typeof onSelectLocation === "function") {
            onSelectLocation(pickedLocation);
        }
        navigation.goBack();
    }

    function handleOpenGoogleMaps() {
        setNavModalVisible(false);
        if (!pickedLocation) return;
        openInGoogleMaps(pickedLocation.latitude, pickedLocation.longitude);
    }

    function handleOpenWaze() {
        setNavModalVisible(false);
        if (!pickedLocation) return;
        openInWaze(pickedLocation.latitude, pickedLocation.longitude);
    }

    return (
        <View style={styles.container}>
            <MapView
                ref={mapRef}
                style={styles.map}
                initialRegion={DEFAULT_REGION}
                toolbarEnabled={false}
                showsUserLocation={!locationDenied && Boolean(userLocation)}
                showsMyLocationButton={!locationDenied}
                onPress={handleMapPress}
            >
                {pickedLocation && (
                    <Marker
                        coordinate={{
                            latitude: pickedLocation.latitude,
                            longitude: pickedLocation.longitude,
                        }}
                        title={pickedLocation.name}
                    />
                )}
            </MapView>

            <MapBottomBar
                hasPin={Boolean(pickedLocation)}
                showUseButton={typeof onSelectLocation === "function"}
                onAdd={handleAddToSchedule}
                onNavigate={() => setNavModalVisible(true)}
                onUse={handleUseLocation}
            />

            <NavigationAppModal
                visible={navModalVisible && Boolean(pickedLocation)}
                onClose={() => setNavModalVisible(false)}
                onSelectGoogleMaps={handleOpenGoogleMaps}
                onSelectWaze={handleOpenWaze}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    map: {
        flex: 1,
    },
    headerClearBtn: {
        backgroundColor: "#2563EB",
        borderWidth: 1,
        borderColor: "#3B82F6",
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 8,
        marginRight: 8,
    },
    headerClearText: {
        color: "#FFFFFF",
        fontSize: 12,
        fontWeight: "600",
    },
    pressed: {
        opacity: 0.85,
    },
});