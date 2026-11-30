import { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Linking,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Location from "expo-location";
import MapView, { Marker } from "react-native-maps";
import { COLORS } from "../theme/theme";

const NEARBY_RADIUS_METERS = 10000;
const OVERPASS_REQUEST_TIMEOUT_MS = 10000;

function getDistanceKm(lat1, lon1, lat2, lon2) {
    if (
        typeof lat1 !== "number" ||
        typeof lon1 !== "number" ||
        typeof lat2 !== "number" ||
        typeof lon2 !== "number"
    ) {
        return null;
    }
    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getNearbyViewbox(center) {
    const latitudeDelta = NEARBY_RADIUS_METERS / 111320;
    const longitudeDelta =
        latitudeDelta /
        Math.max(Math.cos((center.latitude * Math.PI) / 180), 0.01);

    return [
        Math.max(-180, center.longitude - longitudeDelta),
        Math.min(90, center.latitude + latitudeDelta),
        Math.min(180, center.longitude + longitudeDelta),
        Math.max(-90, center.latitude - latitudeDelta),
    ].join(",");
}

function sortNearbySpots(spots, center) {
    return spots
        .map((spot) => ({
            spot,
            distance: getDistanceKm(
                center.latitude,
                center.longitude,
                spot.latitude,
                spot.longitude
            ),
        }))
        .filter(
            ({ spot, distance }) =>
                Number.isFinite(spot.latitude) &&
                Number.isFinite(spot.longitude) &&
                Number.isFinite(distance) &&
                distance * 1000 <= NEARBY_RADIUS_METERS
        )
        .sort((a, b) => a.distance - b.distance)
        .map(({ spot }) => spot);
}

async function fetchNominatimNearbySpots(center, signal) {
    const url =
        `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&extratags=1&limit=50` +
        `&viewbox=${encodeURIComponent(getNearbyViewbox(center))}&bounded=1&q=gym`;
    const response = await fetch(url, {
        headers: {
            Accept: "application/json",
            "User-Agent": "GymBud-App/1.0",
        },
        signal,
    });

    if (!response.ok) {
        throw new Error(`Nearby search returned ${response.status}`);
    }

    const data = await response.json();
    if (!Array.isArray(data)) {
        throw new Error("Nearby search returned an invalid response");
    }

    return sortNearbySpots(data.map(mapNominatimItem), center);
}

async function fetchNearbySpots(center, signal) {
    const radius = NEARBY_RADIUS_METERS;
    const query = `
        [out:json][timeout:15];
        (
          nwr(around:${radius},${center.latitude},${center.longitude})["leisure"="fitness_centre"];
          nwr(around:${radius},${center.latitude},${center.longitude})["leisure"="fitness_station"];
          nwr(around:${radius},${center.latitude},${center.longitude})["amenity"="fitness_centre"];
          nwr(around:${radius},${center.latitude},${center.longitude})["amenity"="fitness_center"];
          nwr(around:${radius},${center.latitude},${center.longitude})["amenity"="gym"];
          nwr(around:${radius},${center.latitude},${center.longitude})["sport"="fitness"];
          nwr(around:${radius},${center.latitude},${center.longitude})["sport"="gym"];
          nwr(around:${radius},${center.latitude},${center.longitude})["sport"="street_workout"];
          nwr(around:${radius},${center.latitude},${center.longitude})["sport"="calisthenics"];
          nwr(around:${radius},${center.latitude},${center.longitude})["sport"="workout"];
          nwr(around:${radius},${center.latitude},${center.longitude})["sport"="exercise"];
          nwr(around:${radius},${center.latitude},${center.longitude})["sport"="weightlifting"];
          nwr(around:${radius},${center.latitude},${center.longitude})["sport"="bodybuilding"];
          nwr(around:${radius},${center.latitude},${center.longitude})["sport"="crossfit"];
        );
        out center tags;
    `;
    let overpassError;
    const requestController = new AbortController();
    const abortRequest = () => requestController.abort();
    const timeoutId = setTimeout(
        abortRequest,
        OVERPASS_REQUEST_TIMEOUT_MS
    );
    signal.addEventListener("abort", abortRequest, { once: true });

    try {
        const response = await fetch(
            "https://overpass.kumi.systems/api/interpreter",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                body: `data=${encodeURIComponent(query)}`,
                signal: requestController.signal,
            }
        );

        if (!response.ok) {
            throw new Error(
                `Nearby places service returned ${response.status}`
            );
        }

        const data = await response.json();
        if (!Array.isArray(data.elements)) {
            throw new Error("Nearby places service returned an invalid response");
        }

        const overpassSpots = sortNearbySpots(
            data.elements.map((element) => {
                const tags = element.tags || {};
                const isOutdoor =
                    tags.leisure === "fitness_station" ||
                    tags.outdoor === "yes" ||
                    [
                        "workout",
                        "calisthenics",
                        "street_workout",
                        "exercise",
                    ].includes(tags.sport);

                return {
                    id: `${element.type}-${element.id}`,
                    name: tags.name || tags.brand || "Fitness spot",
                    kind: isOutdoor ? "Outdoor" : "Gym",
                    hours: tags.opening_hours || "Hours not listed",
                    latitude: Number(element.lat ?? element.center?.lat),
                    longitude: Number(element.lon ?? element.center?.lon),
                };
            }),
            center
        );

        if (overpassSpots.length > 0) {
            return overpassSpots;
        }
    } catch (error) {
        if (signal.aborted) {
            throw error;
        }
        overpassError = error;
    } finally {
        clearTimeout(timeoutId);
        signal.removeEventListener("abort", abortRequest);
    }

    try {
        return await fetchNominatimNearbySpots(center, signal);
    } catch (fallbackError) {
        if (overpassError) {
            throw new Error(
                `Nearby places failed (${overpassError.message}); fallback search failed (${fallbackError.message})`
            );
        }
        throw fallbackError;
    }
}

function formatDistanceLabel(km) {
    if (typeof km !== "number" || Number.isNaN(km)) {
        return null;
    }
    if (km < 1) {
        return `${Math.round(km * 1000)} m away`;
    }
    return `${km.toFixed(1)} km away`;
}

function mapNominatimItem(item, index) {
    const rawName =
        item.name ||
        item.display_name?.split(",")?.[0]?.trim() ||
        `Place ${index + 1}`;
    const ext = item.extratags || {};
    const isOutdoor =
        item.class === "sport" ||
        item.type === "fitness_station" ||
        rawName.toLowerCase().includes("workout") ||
        rawName.toLowerCase().includes("calisthenics") ||
        rawName.toLowerCase().includes("park");

    return {
        id: String(item.place_id ?? `${item.lat}-${item.lon}-${index}`),
        name: rawName,
        kind: isOutdoor ? "Outdoor" : "Gym",
        hours: ext.opening_hours ? ext.opening_hours : "Hours not listed",
        latitude: Number(item.lat),
        longitude: Number(item.lon),
    };
}

export default function MapScreen({ navigation, route }) {
    const mapRef = useRef(null);
    const hasUserInteracted = useRef(false);
    const searchVersion = useRef(0);
    const onSelectLocation = route?.params?.onSelectLocation;

    const [spots, setSpots] = useState([]);
    const [selectedSpot, setSelectedSpot] = useState(null);
    const [mapSelection, setMapSelection] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [searching, setSearching] = useState(false);
    const [loadingNearby, setLoadingNearby] = useState(false);
    const [searchError, setSearchError] = useState("");

    const [userLocation, setUserLocation] = useState(null);
    const [locationDenied, setLocationDenied] = useState(false);
    const [navModalVisible, setNavModalVisible] = useState(false);
    const [region, setRegion] = useState(null);

    function focusMap(
        latitude,
        longitude,
        latitudeDelta = 0.025,
        longitudeDelta = latitudeDelta
    ) {
        const nextRegion = {
            latitude,
            longitude,
            latitudeDelta,
            longitudeDelta,
        };
        setRegion(nextRegion);
        mapRef.current?.animateToRegion(nextRegion, 450);
    }

    useEffect(() => {
        let active = true;

        async function loadLocation() {
            try {
                const { status } =
                    await Location.requestForegroundPermissionsAsync();

                if (status !== "granted") {
                    if (active) {
                        setLocationDenied(true);
                    }
                    return;
                }

                const current = await Location.getCurrentPositionAsync({
                    accuracy: Location.Accuracy.Balanced,
                });

                if (!active || !current?.coords) {
                    return;
                }

                const coords = {
                    latitude: current.coords.latitude,
                    longitude: current.coords.longitude,
                };

                setUserLocation(coords);
                setLocationDenied(false);
                const latitudeDelta =
                    (NEARBY_RADIUS_METERS * 2.2) / 111320;
                const longitudeDelta =
                    latitudeDelta /
                    Math.max(
                        Math.cos((coords.latitude * Math.PI) / 180),
                        0.01
                    );
                focusMap(
                    coords.latitude,
                    coords.longitude,
                    latitudeDelta,
                    longitudeDelta
                );
            } catch {
                if (active) {
                    setLocationDenied(true);
                }
            }
        }

        loadLocation();
        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        if (!userLocation || hasUserInteracted.current) {
            return undefined;
        }

        const controller = new AbortController();
        let active = true;

        async function loadNearbyPlaces() {
            setLoadingNearby(true);
            setSearchError("");

            try {
                const nearbySpots = await fetchNearbySpots(
                    userLocation,
                    controller.signal
                );

                if (!active || hasUserInteracted.current) {
                    return;
                }

                setSpots(nearbySpots);
                setSelectedSpot(nearbySpots[0] || null);
                if (nearbySpots.length === 0) {
                    setSearchError(
                        "No gyms or workout spots found within 10 km."
                    );
                }
            } catch (err) {
                if (
                    active &&
                    !hasUserInteracted.current &&
                    err?.name !== "AbortError"
                ) {
                    setSearchError(
                        err?.message ||
                            "Could not load nearby places. Try searching manually."
                    );
                }
            } finally {
                if (active) {
                    setLoadingNearby(false);
                }
            }
        }

        loadNearbyPlaces();

        return () => {
            active = false;
            controller.abort();
        };
    }, [userLocation]);

    function handleSelectSpot(spot) {
        setMapSelection(null);
        setSelectedSpot(spot);
        focusMap(spot.latitude, spot.longitude, 0.015);
    }

    function handleMapPress(event) {
        const coordinate = event.nativeEvent.coordinate;
        if (
            !Number.isFinite(coordinate?.latitude) ||
            !Number.isFinite(coordinate?.longitude)
        ) {
            return;
        }

        const spot = {
            id: "map-selection",
            name: "Selected map location",
            kind: "Custom location",
            hours: "Selected on map",
            latitude: coordinate.latitude,
            longitude: coordinate.longitude,
        };

        hasUserInteracted.current = true;
        searchVersion.current += 1;
        setMapSelection(spot);
        setSelectedSpot(spot);
        setSearching(false);
        setLoadingNearby(false);
        setSearchError("");
    }

    function handleClearSearch() {
        setSearchQuery("");
        setSearchError("");
    }

    async function handleSearchPlaces() {
        const cleanQuery = searchQuery.trim();
        if (!cleanQuery) {
            setSearchError("Enter a gym, street workout spot, or place.");
            return;
        }

        const center = region || userLocation;
        if (!center) {
            setSearchError(
                "Location is unavailable. Enable location or move the map to an area before searching."
            );
            return;
        }

        hasUserInteracted.current = true;
        const requestVersion = ++searchVersion.current;
        setSearching(true);
        setLoadingNearby(false);
        setSearchError("");
        setSpots([]);
        setSelectedSpot(null);
        setMapSelection(null);

        try {
            const viewboxParam = `&viewbox=${encodeURIComponent(
                getNearbyViewbox(center)
            )}&bounded=1`;

            const url =
                `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&extratags=1&limit=10` +
                `${viewboxParam}&q=${encodeURIComponent(cleanQuery)}`;

            const response = await fetch(url, {
                headers: {
                    Accept: "application/json",
                    "User-Agent": "GymBud-App/1.0",
                },
            });

            if (!response.ok) {
                throw new Error(`Search server returned ${response.status}`);
            }

            const data = await response.json();
            if (requestVersion !== searchVersion.current) {
                return;
            }

            let parsed = Array.isArray(data)
                ? data
                    .map(mapNominatimItem)
                    .filter(
                        (item) =>
                            Number.isFinite(item.latitude) &&
                            Number.isFinite(item.longitude)
                    )
                : [];

            if (parsed.length > 0) {
                parsed = parsed
                    .map((spot) => ({
                        spot,
                        distance: getDistanceKm(
                            center.latitude,
                            center.longitude,
                            spot.latitude,
                            spot.longitude
                        ),
                    }))
                    .filter(
                        ({ distance }) =>
                            distance !== null &&
                            distance * 1000 <= NEARBY_RADIUS_METERS
                    )
                    .sort((a, b) => a.distance - b.distance)
                    .map(({ spot }) => spot);
            }

            if (parsed.length === 0) {
                setSearchError(
                    "No matching places found within 10 km. Try another search."
                );
                return;
            }

            setSpots(parsed);
            setSelectedSpot(parsed[0]);
            focusMap(parsed[0].latitude, parsed[0].longitude, 0.02);
        } catch (err) {
            if (requestVersion !== searchVersion.current) {
                return;
            }

            const message =
                err?.message ||
                "Could not reach search service. Check connection and try again.";
            setSearchError(message);
            Alert.alert("Search Error", message);
        } finally {
            if (requestVersion === searchVersion.current) {
                setSearching(false);
            }
        }
    }

    async function openNavigationUrl(url, fallbackUrl) {
        setNavModalVisible(false);
        if (!selectedSpot) return;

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
        if (!selectedSpot) return;
        const { latitude, longitude } = selectedSpot;
        const googleUrl = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}&travelmode=driving`;
        openNavigationUrl(googleUrl);
    }

    function handleOpenWaze() {
        if (!selectedSpot) return;
        const { latitude, longitude } = selectedSpot;
        const wazeAppUrl = `waze://?ll=${latitude},${longitude}&navigate=yes`;
        const wazeWebUrl = `https://waze.com/ul?ll=${latitude},${longitude}&navigate=yes`;
        openNavigationUrl(wazeAppUrl, wazeWebUrl);
    }

    function handleConfirmSelection() {
        if (!selectedSpot) return;
        if (typeof onSelectLocation === "function") {
            onSelectLocation(selectedSpot);
        }
        navigation.goBack();
    }

    const distanceKm =
        userLocation && selectedSpot
            ? getDistanceKm(
                userLocation.latitude,
                userLocation.longitude,
                selectedSpot.latitude,
                selectedSpot.longitude
            )
            : null;
    const distanceLabel = formatDistanceLabel(distanceKm);

    return (
        <View style={styles.container}>
            <View style={styles.searchBar}>
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search gym, workout park, or place..."
                    placeholderTextColor={COLORS.textMuted}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    onSubmitEditing={handleSearchPlaces}
                    returnKeyType="search"
                    editable={!searching}
                />
                {Boolean(searchQuery) && (
                    <Pressable
                        style={({ pressed }) => [
                            styles.clearButton,
                            pressed && styles.pressed,
                        ]}
                        onPress={handleClearSearch}
                        disabled={searching}
                    >
                        <Ionicons
                            name="close"
                            size={16}
                            color={COLORS.textSecondary}
                        />
                    </Pressable>
                )}
                <Pressable
                    style={({ pressed }) => [
                        styles.searchButton,
                        searching && styles.disabled,
                        pressed && !searching && styles.pressed,
                    ]}
                    onPress={handleSearchPlaces}
                    disabled={searching}
                >
                    {searching ? (
                        <ActivityIndicator size="small" color={COLORS.text} />
                    ) : (
                        <Ionicons
                            name="search"
                            size={18}
                            color={COLORS.text}
                        />
                    )}
                </Pressable>
            </View>

            {Boolean(searchError) && (
                <View style={styles.errorBanner}>
                    <Text style={styles.errorText}>{searchError}</Text>
                </View>
            )}

            <MapView
                ref={mapRef}
                style={styles.map}
                showsUserLocation={!locationDenied && Boolean(userLocation)}
                showsMyLocationButton={!locationDenied}
                onPress={handleMapPress}
                onRegionChangeComplete={(nextRegion) => setRegion(nextRegion)}
            >
                {spots.map((spot) => (
                    <Marker
                        key={spot.id}
                        coordinate={{
                            latitude: spot.latitude,
                            longitude: spot.longitude,
                        }}
                        title={spot.name}
                        description={`${spot.kind} · ${spot.hours}`}
                        onPress={() => handleSelectSpot(spot)}
                    />
                ))}
                {mapSelection && (
                    <Marker
                        key={mapSelection.id}
                        coordinate={{
                            latitude: mapSelection.latitude,
                            longitude: mapSelection.longitude,
                        }}
                        title={mapSelection.name}
                        description={mapSelection.hours}
                    />
                )}
            </MapView>

            {selectedSpot ? (
                <View style={styles.infoCard}>
                    <Text style={styles.spotName}>{selectedSpot.name}</Text>
                    <Text style={styles.spotMeta}>
                        {[selectedSpot.kind, distanceLabel, selectedSpot.hours]
                            .filter(Boolean)
                            .join(" · ")}
                    </Text>
                    <Text style={styles.mapHintText}>
                        Tap the map to choose a custom location.
                    </Text>

                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.spotsRow}
                    >
                        {spots.map((spot) => {
                            const active = spot.id === selectedSpot.id;
                            return (
                                <Pressable
                                    key={spot.id}
                                    style={[
                                        styles.chip,
                                        active && styles.chipActive,
                                    ]}
                                    onPress={() => handleSelectSpot(spot)}
                                >
                                    <Text
                                        style={[
                                            styles.chipText,
                                            active && styles.chipTextActive,
                                        ]}
                                    >
                                        {spot.name}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </ScrollView>

                    <View style={styles.actionsRow}>
                        <Pressable
                            style={({ pressed }) => [
                                styles.navButton,
                                pressed && styles.pressed,
                            ]}
                            onPress={() => setNavModalVisible(true)}
                        >
                            <Text style={styles.navButtonText}>Navigate</Text>
                        </Pressable>

                        {typeof onSelectLocation === "function" && (
                            <Pressable
                                style={({ pressed }) => [
                                    styles.selectButton,
                                    pressed && styles.pressed,
                                ]}
                                onPress={handleConfirmSelection}
                            >
                                <Text style={styles.selectButtonText}>
                                    Use Spot
                                </Text>
                            </Pressable>
                        )}
                    </View>
                </View>
            ) : (
                <View style={styles.emptyCard}>
                    {loadingNearby && (
                        <ActivityIndicator
                            size="small"
                            color={COLORS.accent}
                            style={styles.nearbyLoader}
                        />
                    )}
                    <Text style={styles.emptyText}>
                        {loadingNearby
                            ? "Finding gyms and workout spots within 10 km..."
                            : locationDenied
                              ? "Location permission denied. Search above or tap the map to choose a location."
                              : userLocation
                                ? "No nearby places to show. Search above or tap the map to choose a location."
                                : "Search above or tap the map to choose a location."}
                    </Text>
                </View>
            )}

            <Modal
                visible={navModalVisible && Boolean(selectedSpot)}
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
                        <Text style={styles.modalSubtitle} numberOfLines={1}>
                            {selectedSpot?.name ?? ""}
                        </Text>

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
                            <Text style={styles.modalCloseText}>Cancel</Text>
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
    searchBar: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        backgroundColor: COLORS.surface,
        borderBottomWidth: 1,
        borderColor: COLORS.border,
    },
    searchInput: {
        flex: 1,
        backgroundColor: COLORS.background,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 9,
        fontSize: 14,
        color: COLORS.text,
    },
    clearButton: {
        width: 34,
        height: 34,
        borderRadius: 8,
        backgroundColor: COLORS.background,
        borderWidth: 1,
        borderColor: COLORS.border,
        alignItems: "center",
        justifyContent: "center",
    },
    searchButton: {
        width: 40,
        height: 40,
        backgroundColor: COLORS.accent,
        borderRadius: 10,
        alignItems: "center",
        justifyContent: "center",
    },
    errorBanner: {
        backgroundColor: COLORS.surface,
        borderBottomWidth: 1,
        borderColor: COLORS.border,
        paddingHorizontal: 12,
        paddingVertical: 6,
    },
    errorText: {
        fontSize: 12,
        color: COLORS.textSecondary,
    },
    map: {
        flex: 1,
    },
    infoCard: {
        backgroundColor: COLORS.background,
        padding: 16,
        borderTopWidth: 1,
        borderColor: COLORS.border,
    },
    emptyCard: {
        backgroundColor: COLORS.background,
        padding: 16,
        borderTopWidth: 1,
        borderColor: COLORS.border,
    },
    emptyText: {
        fontSize: 13,
        color: COLORS.textSecondary,
    },
    nearbyLoader: {
        marginBottom: 8,
    },
    spotName: {
        fontSize: 17,
        fontWeight: "700",
        color: COLORS.text,
    },
    spotMeta: {
        fontSize: 13,
        color: COLORS.textSecondary,
        marginTop: 4,
    },
    mapHintText: {
        fontSize: 12,
        color: COLORS.textSecondary,
        marginTop: 6,
    },
    spotsRow: {
        flexDirection: "row",
        gap: 8,
        paddingVertical: 12,
    },
    chip: {
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 999,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    chipActive: {
        backgroundColor: COLORS.accent,
        borderColor: COLORS.accent,
    },
    chipText: {
        fontSize: 13,
        fontWeight: "600",
        color: COLORS.text,
    },
    chipTextActive: {
        color: COLORS.text,
    },
    actionsRow: {
        flexDirection: "row",
        gap: 10,
        marginTop: 2,
    },
    navButton: {
        flex: 1,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingVertical: 12,
        borderRadius: 10,
        alignItems: "center",
    },
    navButtonText: {
        color: COLORS.text,
        fontSize: 14,
        fontWeight: "600",
    },
    selectButton: {
        flex: 1,
        backgroundColor: COLORS.accent,
        paddingVertical: 12,
        borderRadius: 10,
        alignItems: "center",
    },
    selectButtonText: {
        color: COLORS.text,
        fontSize: 14,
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
        maxWidth: 340,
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
    },
    modalSubtitle: {
        fontSize: 13,
        color: COLORS.textSecondary,
        textAlign: "center",
        marginTop: 3,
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
        paddingHorizontal: 8,
        alignItems: "center",
        justifyContent: "center",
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
    modalCloseText: {
        fontSize: 13,
        fontWeight: "600",
        color: COLORS.text,
    },
    disabled: {
        opacity: 0.6,
    },
    pressed: {
        opacity: 0.85,
    },
});