import {
    useCallback,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
} from "react";
import { BackHandler, Pressable, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import MapView, { Marker } from "react-native-maps";
import MapBottomBar from "../components/MapBottomBar";
import NavigationAppModal from "../components/NavigationAppModal";
import { RESET_PICK_PARAMS } from "../constants/resetPickParams";
import { useUserLocation } from "../hooks/useUserLocation";
import { COLORS } from "../theme/theme";
import {
    DEFAULT_REGION,
    openInGoogleMaps,
    openInWaze,
} from "../utils/mapNavigation";

export default function MapScreen({ navigation, route }) {
    const mapRef = useRef(null);

    const mode = route?.params?.mode ?? "schedule";
    const workoutId = route?.params?.workoutId;
    const workout = route?.params?.workout;
    const returnParent = route?.params?.returnParent ?? "WorkoutsTab";
    const targetWorkoutScreen =
        route?.params?.targetWorkoutScreen ?? "EditWorkout";
    const workoutsListScreen = route?.params?.workoutsListScreen ?? "WorkoutsTab";

    const draftTitle = route?.params?.draftTitle;
    const draftSchedule = route?.params?.draftSchedule;
    const draftFocus = route?.params?.draftFocus;
    const draftLocationName = route?.params?.draftLocationName;
    const initialLocation = route?.params?.initialLocation ?? null;

    const { userLocation, locationDenied } = useUserLocation(mapRef);
    const [pickedLocation, setPickedLocation] = useState(initialLocation);
    const [navModalVisible, setNavModalVisible] = useState(false);

    const modeRef = useRef(mode);
    modeRef.current = mode;

    const pickedLocationRef = useRef(pickedLocation);
    pickedLocationRef.current = pickedLocation;

    useEffect(() => {
        if (mode === "pickForEdit" || mode === "pickForCreate") {
            setPickedLocation(initialLocation ?? null);
        } else {
            setPickedLocation(null);
        }
    }, [mode, workoutId, initialLocation]);

    useEffect(() => {
        const unsubscribe = navigation.addListener("blur", () => {
            const tabNav = navigation.getParent();
            if (tabNav) {
                tabNav.setOptions({ popToTopOnBlur: true });
            }
            if (
                modeRef.current === "pickForEdit" ||
                modeRef.current === "pickForCreate"
            ) {
                setPickedLocation(null);
                setNavModalVisible(false);
                navigation.setParams(RESET_PICK_PARAMS);
            }
        });

        return unsubscribe;
    }, [navigation]);

    function handleClearPin() {
        setNavModalVisible(false);
        setPickedLocation(null);
    }

    const goBackToCreate = useCallback(() => {
        const currentPicked = pickedLocationRef.current;
        const createParams = {
            ...(currentPicked ? { pickedLocation: currentPicked } : {}),
            ...(draftTitle !== undefined ? { draftTitle } : {}),
            ...(draftSchedule !== undefined ? { draftSchedule } : {}),
            ...(draftFocus !== undefined ? { draftFocus } : {}),
            ...(draftLocationName !== undefined ? { draftLocationName } : {}),
        };

        navigation.setParams(RESET_PICK_PARAMS);
        setPickedLocation(null);
        setNavModalVisible(false);

        navigation.navigate("CreateWorkout", createParams);
        return true;
    }, [
        draftFocus,
        draftLocationName,
        draftSchedule,
        draftTitle,
        navigation,
    ]);

    const goBackToEdit = useCallback(() => {
        if (!workoutId) return false;

        const editParams = {
            workoutId,
            ...(workout ? { workout } : {}),
            ...(draftTitle !== undefined ? { draftTitle } : {}),
            ...(draftSchedule !== undefined ? { draftSchedule } : {}),
            ...(draftFocus !== undefined ? { draftFocus } : {}),
            ...(draftLocationName !== undefined ? { draftLocationName } : {}),
        };

        navigation.setParams(RESET_PICK_PARAMS);
        setPickedLocation(null);
        setNavModalVisible(false);

        navigation.navigate(returnParent, {
            screen: targetWorkoutScreen,
            params: editParams,
        });
        return true;
    }, [
        draftFocus,
        draftLocationName,
        draftSchedule,
        draftTitle,
        navigation,
        returnParent,
        targetWorkoutScreen,
        workout,
        workoutId,
    ]);

    useFocusEffect(
        useCallback(() => {
            const tabNav = navigation.getParent();
            const isPickForEdit = mode === "pickForEdit" && Boolean(workoutId);

            if (isPickForEdit && tabNav) {
                tabNav.setOptions({ popToTopOnBlur: false });
            }

            if (
                !route?.params?.mode &&
                (route?.params?.workoutId ||
                    route?.params?.draftTitle !== undefined ||
                    route?.params?.draftSchedule !== undefined ||
                    route?.params?.draftFocus !== undefined ||
                    route?.params?.draftLocationName !== undefined ||
                    route?.params?.initialLocation !== undefined)
            ) {
                navigation.setParams(RESET_PICK_PARAMS);
            }
        }, [
            mode,
            navigation,
            route?.params?.draftFocus,
            route?.params?.draftLocationName,
            route?.params?.draftSchedule,
            route?.params?.draftTitle,
            route?.params?.initialLocation,
            route?.params?.mode,
            route?.params?.workoutId,
            workoutId,
        ])
    );

    useFocusEffect(
        useCallback(() => {
            const isPickForEdit = mode === "pickForEdit" && Boolean(workoutId);
            const isPickForCreate = mode === "pickForCreate";

            const backHandler = isPickForEdit
                ? goBackToEdit
                : isPickForCreate
                    ? goBackToCreate
                    : null;

            if (!backHandler) return undefined;

            const subscription = BackHandler.addEventListener(
                "hardwareBackPress",
                backHandler
            );

            return () => {
                subscription.remove();
            };
        }, [goBackToCreate, goBackToEdit, mode, workoutId])
    );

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
            name: "",
            latitude,
            longitude,
        });
    }

    function handleAdd() {
        if (!pickedLocation) return;

        const chosenLocation = pickedLocation;
        setPickedLocation(null);
        setNavModalVisible(false);

        if (mode === "pickForCreate") {
            navigation.setParams(RESET_PICK_PARAMS);
            navigation.navigate("CreateWorkout", {
                pickedLocation: chosenLocation,
                ...(draftTitle !== undefined ? { draftTitle } : {}),
                ...(draftSchedule !== undefined ? { draftSchedule } : {}),
                ...(draftFocus !== undefined ? { draftFocus } : {}),
                ...(draftLocationName !== undefined ? { draftLocationName } : {}),
            });
            return;
        }

        if (mode === "pickForEdit" && workoutId) {
            const editParams = {
                workoutId,
                ...(workout ? { workout } : {}),
                pickedLocation: chosenLocation,
                ...(draftTitle !== undefined ? { draftTitle } : {}),
                ...(draftSchedule !== undefined ? { draftSchedule } : {}),
                ...(draftFocus !== undefined ? { draftFocus } : {}),
                ...(draftLocationName !== undefined ? { draftLocationName } : {}),
            };

            navigation.setParams(RESET_PICK_PARAMS);

            if (returnParent) {
                navigation.navigate(returnParent, {
                    screen: targetWorkoutScreen,
                    params: editParams,
                });
                return;
            }

            navigation.navigate(targetWorkoutScreen, editParams);
            return;
        }

        navigation.setParams(RESET_PICK_PARAMS);

        navigation.navigate(workoutsListScreen, {
            screen: "Workouts",
            params: {
                pickedLocation: chosenLocation,
                allowNewWorkout: true,
            },
            initial: false,
        });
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
                        title={pickedLocation.name || "Selected location"}
                    />
                )}
            </MapView>

            <MapBottomBar
                hasPin={Boolean(pickedLocation)}
                onAdd={handleAdd}
                onNavigate={() => setNavModalVisible(true)}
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