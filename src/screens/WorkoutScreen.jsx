import { useCallback, useState } from "react";
import {
    Alert,
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useAuth } from "../context/AuthContext";
import { fetchWorkouts, updateWorkout } from "../lib/workouts";
import { sortWorkoutsByDateAndTime } from "../utils/workoutSort";
import LoadingScreen from "../components/LoadingScreen";
import { COLORS } from "../theme/theme";

function WorkoutSeparator() {
    return <View style={styles.separator} />;
}

export default function WorkoutScreen({ navigation, route }) {
    const { user } = useAuth();
    const userId = user?.id;
    const pickedLocation = route?.params?.pickedLocation ?? null;
    const showNewWorkoutAction = Boolean(
        pickedLocation && route?.params?.allowNewWorkout
    );

    const [workouts, setWorkouts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [assigningId, setAssigningId] = useState(null);
    const [errorMessage, setErrorMessage] = useState("");

    const clearPickParams = useCallback(() => {
        navigation.setParams({
            pickedLocation: undefined,
            allowNewWorkout: undefined,
        });
    }, [navigation]);

    const loadWorkouts = useCallback(
        async ({ isPullToRefresh = false } = {}) => {
            if (!userId) {
                setWorkouts([]);
                setLoading(false);
                setRefreshing(false);
                return;
            }

            if (isPullToRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }
            setErrorMessage("");

            try {
                const rows = await fetchWorkouts(userId);
                setWorkouts(sortWorkoutsByDateAndTime(rows));
            } catch (error) {
                setErrorMessage(error?.message || "Failed to load workouts.");
            } finally {
                setLoading(false);
                setRefreshing(false);
            }
        },
        [userId]
    );

    useFocusEffect(
        useCallback(() => {
            loadWorkouts();
        }, [loadWorkouts])
    );

    const handleWorkoutPress = useCallback(
        async (workout) => {
            if (!pickedLocation) {
                navigation.navigate("WorkoutDetails", { workout });
                return;
            }

            if (!userId || assigningId) return;

            setAssigningId(workout.id);
            try {
                await updateWorkout(workout.id, userId, {
                    title: workout.title,
                    schedule: workout.schedule,
                    focus: workout.focus,
                    location: pickedLocation,
                });

                clearPickParams();
                await loadWorkouts();

                Alert.alert(
                    "Location Updated",
                    `Location for "${workout.title}" was updated successfully.`,
                    [{ text: "OK" }]
                );
            } catch (error) {
                Alert.alert(
                    "Location Update Failed",
                    error?.message ||
                    `Failed to update location for "${workout.title}".`
                );
            } finally {
                setAssigningId(null);
            }
        },
        [assigningId, clearPickParams, loadWorkouts, navigation, pickedLocation, userId]
    );

    const renderWorkout = useCallback(
        ({ item: workout }) => {
            const isAssigning = assigningId === workout.id;

            return (
                <Pressable
                    style={({ pressed }) => [
                        styles.card,
                        pickedLocation && styles.cardSelectable,
                        pressed && styles.cardPressed,
                    ]}
                    onPress={() => handleWorkoutPress(workout)}
                    disabled={Boolean(assigningId)}
                >
                    <Text style={styles.cardTitle}>{workout.title}</Text>
                    <Text style={styles.cardMeta}>{workout.schedule}</Text>
                    <Text style={styles.cardFocus}>{workout.focus}</Text>
                    {pickedLocation ? (
                        <Text style={styles.assignHint}>
                            {isAssigning
                                ? "Updating location..."
                                : "Tap to set picked location"}
                        </Text>
                    ) : null}
                </Pressable>
            );
        },
        [assigningId, handleWorkoutPress, pickedLocation]
    );

    if (loading && workouts.length === 0) {
        return <LoadingScreen />;
    }

    return (
        <FlatList
            style={styles.container}
            contentContainerStyle={styles.content}
            data={workouts}
            keyExtractor={(workout) => String(workout.id)}
            renderItem={renderWorkout}
            ItemSeparatorComponent={WorkoutSeparator}
            onRefresh={() => loadWorkouts({ isPullToRefresh: true })}
            refreshing={refreshing}
            tintColor={COLORS.accent}
            colors={[COLORS.accent]}
            ListHeaderComponent={
                <View>
                    <View style={{ alignItems: "center", marginTop: 4 }}>
                        <Text style={styles.brand}>GymBud</Text>
                        <Text style={styles.heading}>Upcoming Workouts</Text>
                    </View>

                    {pickedLocation ? (
                        <View style={styles.banner}>
                            <Text style={styles.bannerText}>Select workout</Text>
                            <View style={styles.bannerActions}>
                                {showNewWorkoutAction ? (
                                    <Pressable
                                        style={({ pressed }) => [
                                            styles.bannerBtn,
                                            pressed && styles.cardPressed,
                                        ]}
                                        onPress={() => {
                                            const locationToUse = pickedLocation;
                                            clearPickParams();
                                            navigation.navigate("CreateWorkout", {
                                                pickedLocation: locationToUse,
                                            });
                                        }}
                                    >
                                        <Text style={styles.bannerBtnText}>
                                            New Workout
                                        </Text>
                                    </Pressable>
                                ) : null}
                                <Pressable
                                    style={({ pressed }) => [
                                        styles.bannerBtn,
                                        styles.bannerCancelBtn,
                                        pressed && styles.cardPressed,
                                    ]}
                                    onPress={clearPickParams}
                                >
                                    <Text
                                        style={[
                                            styles.bannerBtnText,
                                            styles.bannerCancelText,
                                        ]}
                                    >
                                        Cancel
                                    </Text>
                                </Pressable>
                            </View>
                        </View>
                    ) : null}

                    {errorMessage ? (
                        <View style={styles.errorBox}>
                            <Text style={styles.errorText}>{errorMessage}</Text>
                            <Pressable
                                style={styles.retryButton}
                                onPress={() => loadWorkouts()}
                            >
                                <Text style={styles.retryText}>Retry</Text>
                            </Pressable>
                        </View>
                    ) : null}
                </View>
            }
            ListEmptyComponent={
                !errorMessage ? (
                    <View style={styles.emptyBox}>
                        <Text style={styles.emptyText}>
                            No{" "}
                            <Text
                                style={styles.emptyLink}
                                onPress={() =>
                                    navigation.navigate("CreateWorkout")
                                }
                            >
                                workouts
                            </Text>{" "}
                            yet.
                        </Text>
                    </View>
                ) : null
            }
        />
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    content: {
        flexGrow: 1,
        padding: 16,
    },
    brand: {
        fontSize: 34,
        fontWeight: "700",
        color: COLORS.text,
    },
    heading: {
        fontSize: 15,
        color: COLORS.textMuted,
        marginTop: 2,
        marginBottom: 14,
    },
    banner: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.accent,
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
        marginBottom: 12,
        gap: 10,
    },
    bannerText: {
        flex: 1,
        fontSize: 14,
        color: COLORS.text,
        fontWeight: "600",
    },
    bannerActions: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    bannerBtn: {
        backgroundColor: COLORS.accent,
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 8,
    },
    bannerBtnText: {
        fontSize: 13,
        color: COLORS.text,
        fontWeight: "600",
    },
    bannerCancelBtn: {
        backgroundColor: COLORS.background,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    bannerCancelText: {
        color: COLORS.textMuted,
    },
    separator: {
        height: 10,
    },
    card: {
        backgroundColor: COLORS.surface,
        borderRadius: 12,
        padding: 14,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    cardSelectable: {
        borderColor: COLORS.accent,
    },
    cardPressed: {
        opacity: 0.82,
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: "600",
        color: COLORS.text,
    },
    cardMeta: {
        fontSize: 13,
        color: COLORS.accent,
        marginTop: 3,
        fontWeight: "500",
    },
    cardFocus: {
        fontSize: 13,
        color: COLORS.textMuted,
        marginTop: 4,
    },
    assignHint: {
        fontSize: 12,
        color: COLORS.accent,
        fontWeight: "600",
        marginTop: 8,
    },
    errorBox: {
        backgroundColor: COLORS.surface,
        borderRadius: 12,
        padding: 14,
        borderWidth: 1,
        borderColor: COLORS.border,
        gap: 10,
        marginBottom: 12,
    },
    errorText: {
        color: COLORS.text,
        fontSize: 14,
    },
    retryButton: {
        alignSelf: "flex-start",
        backgroundColor: COLORS.accent,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 8,
    },
    retryText: {
        color: COLORS.text,
        fontWeight: "600",
        fontSize: 13,
    },
    emptyBox: {
        paddingVertical: 32,
        alignItems: "center",
    },
    emptyText: {
        color: COLORS.textMuted,
        fontSize: 14,
    },
    emptyLink: {
        fontSize: 22,
        color: COLORS.accent,
        fontWeight: "700",
    },
});