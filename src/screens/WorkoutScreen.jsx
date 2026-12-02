import { useCallback, useMemo, useState } from "react";
import {
    Alert,
    Pressable,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import LoadingScreen from "../components/LoadingScreen";
import WorkoutCard from "../components/WorkoutCard";
import { useAuth } from "../context/AuthContext";
import {
    deleteWorkout,
    fetchWorkouts,
    setWorkoutCompleted,
    updateWorkout,
} from "../lib/workouts";
import { COLORS, WORKOUT_LIST_STYLES } from "../theme/theme";
import { sortWorkoutsByDateAndTime } from "../utils/workoutSort";

const INITIAL_VISIBLE_COUNT = 3;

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
    const [togglingId, setTogglingId] = useState(null);
    const [errorMessage, setErrorMessage] = useState("");

    const [showAllUpcoming, setShowAllUpcoming] = useState(false);
    const [showAllCompleted, setShowAllCompleted] = useState(false);
    const [justCompletedId, setJustCompletedId] = useState(null);
    const [justRestoredId, setJustRestoredId] = useState(null);
    const [promotedUpcomingId, setPromotedUpcomingId] = useState(null);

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

    const upcomingWorkouts = useMemo(
        () => workouts.filter((w) => !w.completed),
        [workouts]
    );

    const completedWorkouts = useMemo(
        () => workouts.filter((w) => Boolean(w.completed)),
        [workouts]
    );

    const visibleUpcoming = showAllUpcoming
        ? upcomingWorkouts
        : upcomingWorkouts.slice(0, INITIAL_VISIBLE_COUNT);

    const visibleCompleted = showAllCompleted
        ? completedWorkouts
        : completedWorkouts.slice(0, INITIAL_VISIBLE_COUNT);

    const handleWorkoutPress = useCallback(
        async (workout) => {
            if (!pickedLocation) {
                navigation.navigate("WorkoutDetails", { workout });
                return;
            }

            if (workout.completed) {
                Alert.alert(
                    "Completed Workout",
                    "Select an upcoming workout or create a new one."
                );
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
        [
            assigningId,
            clearPickParams,
            loadWorkouts,
            navigation,
            pickedLocation,
            userId,
        ]
    );

    const handleToggleComplete = useCallback(
        async (workout, nextCompleted) => {
            if (!userId || togglingId) return;

            const currentUpcoming = workouts.filter((w) => !w.completed);
            const nextPromotedWorkout =
                nextCompleted &&
                    !showAllUpcoming &&
                    currentUpcoming.length > INITIAL_VISIBLE_COUNT
                    ? currentUpcoming[INITIAL_VISIBLE_COUNT]
                    : null;

            setTogglingId(workout.id);
            try {
                const updated = await setWorkoutCompleted(
                    workout.id,
                    userId,
                    nextCompleted
                );

                setWorkouts((prev) =>
                    sortWorkoutsByDateAndTime(
                        prev.map((item) => (item.id === updated.id ? updated : item))
                    )
                );

                if (nextCompleted) {
                    setJustCompletedId(updated.id);
                    setJustRestoredId(null);
                    setPromotedUpcomingId(nextPromotedWorkout?.id ?? null);
                } else {
                    setJustRestoredId(updated.id);
                    setJustCompletedId(null);
                    setPromotedUpcomingId(null);
                }
            } catch (error) {
                Alert.alert(
                    "Update Failed",
                    error?.message || "Could not update workout status."
                );
            } finally {
                setTogglingId(null);
            }
        },
        [showAllUpcoming, togglingId, userId, workouts]
    );

    const handleDeleteWorkout = useCallback(
        (workout) => {
            if (!userId || !workout?.id || togglingId || assigningId) return;

            Alert.alert(
                "Delete Workout",
                `Are you sure you want to delete "${workout.title}"?`,
                [
                    { text: "Cancel", style: "cancel" },
                    {
                        text: "Delete",
                        style: "destructive",
                        onPress: async () => {
                            setTogglingId(workout.id);
                            try {
                                await deleteWorkout(workout.id, userId);
                                setWorkouts((prev) =>
                                    prev.filter((item) => item.id !== workout.id)
                                );
                            } catch (error) {
                                Alert.alert(
                                    "Delete Failed",
                                    error?.message || "Could not delete workout."
                                );
                            } finally {
                                setTogglingId(null);
                            }
                        },
                    },
                ]
            );
        },
        [assigningId, togglingId, userId]
    );

    if (loading && workouts.length === 0) {
        return <LoadingScreen />;
    }

    const isBusy = Boolean(assigningId || togglingId);

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            refreshControl={
                <RefreshControl
                    refreshing={refreshing}
                    onRefresh={() => loadWorkouts({ isPullToRefresh: true })}
                    tintColor={COLORS.accent}
                    colors={[COLORS.accent]}
                />
            }
        >
            <View style={styles.header}>
                <Text style={styles.brand}>GymBud</Text>
                <Text style={styles.heading}>Upcoming Workouts</Text>
            </View>

            {pickedLocation ? (
                <View style={styles.banner}>
                    <Text style={styles.bannerText}>Select upcoming workout</Text>
                    <View style={styles.bannerActions}>
                        {showNewWorkoutAction ? (
                            <Pressable
                                style={({ pressed }) => [
                                    styles.bannerBtn,
                                    pressed && WORKOUT_LIST_STYLES.cardPressed,
                                ]}
                                onPress={() => {
                                    const locationToUse = pickedLocation;
                                    clearPickParams();
                                    navigation.navigate("CreateWorkout", {
                                        pickedLocation: locationToUse,
                                    });
                                }}
                            >
                                <Text style={styles.bannerBtnText}>New Workout</Text>
                            </Pressable>
                        ) : null}
                        <Pressable
                            style={({ pressed }) => [
                                styles.bannerBtn,
                                styles.bannerCancelBtn,
                                pressed && WORKOUT_LIST_STYLES.cardPressed,
                            ]}
                            onPress={clearPickParams}
                        >
                            <Text style={[styles.bannerBtnText, styles.bannerCancelText]}>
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

            {workouts.length === 0 && !errorMessage ? (
                <View style={styles.emptyBox}>
                    <Text style={styles.emptyText}>
                        No{" "}
                        <Text
                            style={styles.emptyLink}
                            onPress={() => navigation.navigate("CreateWorkout")}
                        >
                            workouts
                        </Text>{" "}
                        yet.
                    </Text>
                </View>
            ) : (
                <>
                    <View style={WORKOUT_LIST_STYLES.sectionHeaderRow}>
                        <Text style={WORKOUT_LIST_STYLES.sectionTitle}>Upcoming</Text>
                        <Text style={WORKOUT_LIST_STYLES.sectionCount}>
                            {upcomingWorkouts.length}
                        </Text>
                    </View>

                    {visibleUpcoming.length === 0 ? (
                        <Text style={WORKOUT_LIST_STYLES.sectionEmptyText}>
                            No upcoming workouts.
                        </Text>
                    ) : (
                        <View style={styles.listGap}>
                            {visibleUpcoming.map((workout) => (
                                <WorkoutCard
                                    key={workout.id}
                                    workout={workout}
                                    onPress={handleWorkoutPress}
                                    onToggleComplete={handleToggleComplete}
                                    onDelete={handleDeleteWorkout}
                                    pickedLocation={pickedLocation}
                                    isAssigning={assigningId === workout.id}
                                    isUpdatingStatus={togglingId === workout.id}
                                    disabled={isBusy}
                                    animateEnterFromLeft={justRestoredId === workout.id}
                                    animatePromoted={promotedUpcomingId === workout.id}
                                />
                            ))}
                        </View>
                    )}

                    {upcomingWorkouts.length > INITIAL_VISIBLE_COUNT ? (
                        <Pressable
                            style={({ pressed }) => [
                                WORKOUT_LIST_STYLES.viewMoreButton,
                                pressed && WORKOUT_LIST_STYLES.cardPressed,
                            ]}
                            onPress={() => setShowAllUpcoming((prev) => !prev)}
                        >
                            <Text style={WORKOUT_LIST_STYLES.viewMoreText}>
                                {showAllUpcoming
                                    ? "Show Less"
                                    : `View More (${upcomingWorkouts.length - INITIAL_VISIBLE_COUNT})`}
                            </Text>
                        </Pressable>
                    ) : null}

                    <View style={WORKOUT_LIST_STYLES.sectionDivider} />

                    <View style={WORKOUT_LIST_STYLES.sectionHeaderRow}>
                        <Text style={WORKOUT_LIST_STYLES.sectionTitle}>Completed</Text>
                        <Text style={WORKOUT_LIST_STYLES.sectionCount}>
                            {completedWorkouts.length}
                        </Text>
                    </View>

                    {visibleCompleted.length === 0 ? (
                        <Text style={WORKOUT_LIST_STYLES.sectionEmptyText}>
                            No completed workouts yet.
                        </Text>
                    ) : (
                        <View style={styles.listGap}>
                            {visibleCompleted.map((workout) => (
                                <WorkoutCard
                                    key={workout.id}
                                    workout={workout}
                                    onPress={handleWorkoutPress}
                                    onToggleComplete={handleToggleComplete}
                                    onDelete={handleDeleteWorkout}
                                    isUpdatingStatus={togglingId === workout.id}
                                    disabled={isBusy}
                                    animateEnterFromRight={justCompletedId === workout.id}
                                />
                            ))}
                        </View>
                    )}

                    {completedWorkouts.length > INITIAL_VISIBLE_COUNT ? (
                        <Pressable
                            style={({ pressed }) => [
                                WORKOUT_LIST_STYLES.viewMoreButton,
                                pressed && WORKOUT_LIST_STYLES.cardPressed,
                            ]}
                            onPress={() => setShowAllCompleted((prev) => !prev)}
                        >
                            <Text style={WORKOUT_LIST_STYLES.viewMoreText}>
                                {showAllCompleted
                                    ? "Show Less"
                                    : `View More (${completedWorkouts.length - INITIAL_VISIBLE_COUNT})`}
                            </Text>
                        </Pressable>
                    ) : null}
                </>
            )}
        </ScrollView>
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
        paddingBottom: 28,
    },
    header: {
        alignItems: "center",
        marginTop: 4,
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
    listGap: {
        gap: 10,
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