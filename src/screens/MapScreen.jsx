import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
    Alert,
    Linking,
    Modal,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Location from "expo-location";
import MapView, { Marker } from "react-native-maps";
import { COLORS } from "../theme/theme";

const DEFAULT_REGION = {
    latitude: 42.5048,
    longitude: 27.4626,
    latitudeDelta: 0.08,
    longitudeDelta: 0.08,
};

export default function MapScreen({ navigation, route }) {
    const mapRef = useRef(null);
    const onSelectLocation = route?.params?.onSelectLocation;
    const onAddToSchedule = route?.params?.onAddToSchedule;

    const [userLocation, setUserLocation] = useState(null);
    const [locationDenied, setLocationDenied] = useState(false);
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

    useEffect(() => {
        let active = true;

        async function loadLocation() {
            try {
                const { status } =
                    await Location.requestForegroundPermissionsAsync();

                if (status !== "granted") {
                    if (active) setLocationDenied(true);
                    return;
                }

                const current = await Location.getCurrentPositionAsync({
                    accuracy: Location.Accuracy.Balanced,
                });

                if (!active || !current?.coords) return;

                const coords = {
                    latitude: current.coords.latitude,
                    longitude: current.coords.longitude,
                };

                setUserLocation(coords);
                setLocationDenied(false);
                mapRef.current?.animateToRegion(
                    {
                        latitude: coords.latitude,
                        longitude: coords.longitude,
                        latitudeDelta: 0.02,
                        longitudeDelta: 0.02,
                    },
                    400
                );
            } catch {
                if (active) setLocationDenied(true);
            }
        }

        loadLocation();
        return () => {
            active = false;
        };
    }, []);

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

    async function openNavigationUrl(url, fallbackUrl) {
        setNavModalVisible(false);
        if (!pickedLocation) return;

        try {
            const supported = await Linking.canOpenURL(url);
            if (supported) {
                await Linking.openURL(url);
                return;
            }
            if (fallbackUrl) {
                await Linking.openURL(fallbackUrl);
                return;
            }
            Alert.alert("Navigation unavailable", "Could not open maps app.");
        } catch {
            Alert.alert("Navigation failed", "Could not launch navigation.");
        }
    }

    function handleOpenGoogleMaps() {
        if (!pickedLocation) return;
        const { latitude, longitude } = pickedLocation;
        openNavigationUrl(
            `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}&travelmode=driving`
        );
    }

    function handleOpenWaze() {
        if (!pickedLocation) return;
        const { latitude, longitude } = pickedLocation;
        openNavigationUrl(
            `waze://?ll=${latitude},${longitude}&navigate=yes`,
            `https://waze.com/ul?ll=${latitude},${longitude}&navigate=yes`
        );
    }

    function handleUseLocation() {
        if (!pickedLocation) return;
        if (typeof onSelectLocation === "function") {
            onSelectLocation(pickedLocation);
        }
        navigation.goBack();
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

            <View style={styles.bottomBar}>
                {pickedLocation ? (
                    <View style={styles.actionsRow}>
                        <Pressable
                            style={({ pressed }) => [
                                styles.addButton,
                                pressed && styles.pressed,
                            ]}
                            onPress={handleAddToSchedule}
                        >
                            <Text style={styles.buttonText}>Add</Text>
                        </Pressable>

                        <Pressable
                            style={({ pressed }) => [
                                styles.navButton,
                                pressed && styles.pressed,
                            ]}
                            onPress={() => setNavModalVisible(true)}
                        >
                            <Text style={styles.buttonText}>Navigate</Text>
                        </Pressable>

                        {typeof onSelectLocation === "function" && (
                            <Pressable
                                style={({ pressed }) => [
                                    styles.useButton,
                                    pressed && styles.pressed,
                                ]}
                                onPress={handleUseLocation}
                            >
                                <Text style={styles.buttonText}>Use</Text>
                            </Pressable>
                        )}
                    </View>
                ) : (
                    <Text style={styles.pickLabel}>Pick location</Text>
                )}
            </View>

            <Modal
                visible={navModalVisible && Boolean(pickedLocation)}
                transparent
                animationType="fade"
                onRequestClose={() => setNavModalVisible(false)}
            >
                <Pressable
                    style={styles.modalBackdrop}
                    onPress={() => setNavModalVisible(false)}
                >
                    <Pressable
                        style={styles.modalCard}
                        onPress={(e) => e.stopPropagation()}
                    >
                        <Text style={styles.modalTitle}>Open Route In</Text>

                        <View style={styles.appChoicesRow}>
                            <Pressable
                                style={({ pressed }) => [
                                    styles.appChoiceBtn,
                                    pressed && styles.pressed,
                                ]}
                                onPress={handleOpenGoogleMaps}
                            >
                                <Ionicons
                                    name="map"
                                    size={28}
                                    color={COLORS.text}
                                />
                                <Text style={styles.appChoiceLabel}>
                                    Google Maps
                                </Text>
                            </Pressable>

                            <Pressable
                                style={({ pressed }) => [
                                    styles.appChoiceBtn,
                                    pressed && styles.pressed,
                                ]}
                                onPress={handleOpenWaze}
                            >
                                <MaterialCommunityIcons
                                    name="waze"
                                    size={28}
                                    color={COLORS.text}
                                />
                                <Text style={styles.appChoiceLabel}>Waze</Text>
                            </Pressable>
                        </View>

                        <Pressable
                            style={({ pressed }) => [
                                styles.modalCloseBtn,
                                pressed && styles.pressed,
                            ]}
                            onPress={() => setNavModalVisible(false)}
                        >
                            <Text style={styles.appChoiceLabel}>Cancel</Text>
                        </Pressable>
                    </Pressable>
                </Pressable>
            </Modal>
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
    bottomBar: {
        height: 58,
        backgroundColor: COLORS.background,
        paddingHorizontal: 16,
        justifyContent: "center",
        borderTopWidth: 1,
        borderColor: COLORS.border,
    },
    pickLabel: {
        fontSize: 15,
        fontWeight: "600",
        color: COLORS.text,
        textAlign: "center",
    },
    actionsRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-around",
    },
    addButton: {
        minWidth: 96,
        backgroundColor: "#2563EB",
        borderWidth: 1,
        borderColor: "#3B82F6",
        paddingHorizontal: 14,
        paddingVertical: 9,
        borderRadius: 10,
        alignItems: "center",
    },
    navButton: {
        minWidth: 96,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingHorizontal: 14,
        paddingVertical: 9,
        borderRadius: 10,
        alignItems: "center",
    },
    useButton: {
        minWidth: 80,
        backgroundColor: COLORS.accent,
        paddingHorizontal: 14,
        paddingVertical: 9,
        borderRadius: 10,
        alignItems: "center",
    },
    buttonText: {
        color: COLORS.text,
        fontSize: 13,
        fontWeight: "600",
    },
    modalBackdrop: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.6)",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
    modalCard: {
        width: "100%",
        maxWidth: 320,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 14,
        padding: 16,
    },
    modalTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: COLORS.text,
        textAlign: "center",
        marginBottom: 14,
    },
    appChoicesRow: {
        flexDirection: "row",
        gap: 10,
    },
    appChoiceBtn: {
        flex: 1,
        backgroundColor: COLORS.background,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: "center",
        gap: 6,
    },
    appChoiceLabel: {
        fontSize: 13,
        fontWeight: "600",
        color: COLORS.text,
    },
    modalCloseBtn: {
        marginTop: 12,
        backgroundColor: COLORS.background,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 10,
        paddingVertical: 10,
        alignItems: "center",
    },
    pressed: {
        opacity: 0.85,
    },
});