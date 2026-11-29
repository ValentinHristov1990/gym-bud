import { useCallback, useState } from "react";
import {
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useAuth } from "../context/AuthContext";
import { fetchWorkouts } from "../lib/workouts";
import LoadingScreen from "../components/LoadingScreen";
import { COLORS } from "../theme/theme";

function WorkoutSeparator() {
    return <View style={styles.separator} />;
}

export default function WorkoutScreen({ navigation }) {
    const { user } = useAuth();
    const userId = user?.id;

    const [workouts, setWorkouts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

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
                setWorkouts(rows);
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

    const renderWorkout = useCallback(
        ({ item: workout }) => (
            <Pressable
                style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
                onPress={() => navigation.navigate("WorkoutDetails", { workout })}
            >
                <Text style={styles.cardTitle}>{workout.title}</Text>
                <Text style={styles.cardMeta}>{workout.schedule}</Text>
                <Text style={styles.cardFocus}>{workout.focus}</Text>
            </Pressable>
        ),
        [navigation]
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
                    <View style={{ alignItems: "center", marginTop: 4, }}>
                        <Text style={styles.brand}>GymBud</Text>
                        <Text style={styles.heading}>Upcoming Workouts</Text>
                    </View>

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
                                onPress={() => navigation.navigate("CreateWorkout")}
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