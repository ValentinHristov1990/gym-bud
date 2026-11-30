import { useEffect, useState } from "react";
import {
    Alert,
    Keyboard,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import DayTimePicker from "../components/DateTimeField";
import LocationField from "../components/LocationField";
import { useAuth } from "../context/AuthContext";
import { updateWorkout } from "../lib/workouts";
import { COLORS } from "../theme/theme";

function normalizeLocation(loc) {
    if (
        !loc ||
        typeof loc.latitude !== "number" ||
        typeof loc.longitude !== "number"
    ) {
        return null;
    }
    const trimmedName = typeof loc.name === "string" ? loc.name.trim() : "";
    return {
        latitude: loc.latitude,
        longitude: loc.longitude,
        ...(trimmedName ? { name: trimmedName } : {}),
    };
}

export default function EditWorkoutScreen({ navigation, route }) {
    const { user } = useAuth();
    const incomingWorkout = route.params?.workout;

    const [workoutData, setWorkoutData] = useState(incomingWorkout ?? null);
    const [title, setTitle] = useState(
        route.params?.draftTitle ?? incomingWorkout?.title ?? ""
    );
    const [schedule, setSchedule] = useState(
        route.params?.draftSchedule ?? incomingWorkout?.schedule ?? ""
    );
    const [focus, setFocus] = useState(
        route.params?.draftFocus ?? incomingWorkout?.focus ?? ""
    );
    const [location, setLocation] = useState(
        route.params?.pickedLocation ?? incomingWorkout?.location ?? null
    );
    const [submitting, setSubmitting] = useState(false);
    const [keyboardHeight, setKeyboardHeight] = useState(0);

    useEffect(() => {
        if (route.params?.workout) {
            setWorkoutData(route.params.workout);
            setTitle(route.params.workout.title ?? "");
            setSchedule(route.params.workout.schedule ?? "");
            setFocus(route.params.workout.focus ?? "");
            setLocation(route.params.workout.location ?? null);
        }
    }, [route.params?.workout]);

    useEffect(() => {
        if (route.params?.draftTitle !== undefined) {
            setTitle(route.params.draftTitle);
        }
        if (route.params?.draftSchedule !== undefined) {
            setSchedule(route.params.draftSchedule);
        }
        if (route.params?.draftFocus !== undefined) {
            setFocus(route.params.draftFocus);
        }
        if (route.params?.pickedLocation) {
            setLocation(route.params.pickedLocation);
        }
    }, [
        route.params?.draftTitle,
        route.params?.draftSchedule,
        route.params?.draftFocus,
        route.params?.pickedLocation,
    ]);

    useEffect(() => {
        const showSub = Keyboard.addListener("keyboardDidShow", (e) => {
            setKeyboardHeight(e.endCoordinates?.height ?? 0);
        });
        const hideSub = Keyboard.addListener("keyboardDidHide", () => {
            setKeyboardHeight(0);
        });

        return () => {
            showSub.remove();
            hideSub.remove();
        };
    }, []);

    const workoutId = workoutData?.id ?? route.params?.workoutId;

    async function handleSaveChanges() {
        const trimmedTitle = title.trim();
        const trimmedFocus = focus.trim();

        if (!trimmedTitle) {
            Alert.alert("Missing title", "Please enter a workout name first.");
            return;
        }
        if (trimmedTitle.length < 2 || trimmedTitle.length > 60) {
            Alert.alert(
                "Invalid title",
                "Workout title must be between 2 and 60 characters."
            );
            return;
        }
        if (!schedule) {
            Alert.alert(
                "Missing date or time",
                "Please select both a date and a time for the workout."
            );
            return;
        }
        if (!trimmedFocus || trimmedFocus.length < 3) {
            Alert.alert(
                "Missing focus",
                "Please enter focus or workout notes (at least 3 characters)."
            );
            return;
        }

        if (!workoutId || !user?.id) {
            Alert.alert("Error", "Missing workout or user information.");
            return;
        }

        setSubmitting(true);
        try {
            const cleanedLocation = normalizeLocation(location);
            const updated = await updateWorkout(workoutId, user.id, {
                title: trimmedTitle,
                schedule,
                focus: trimmedFocus,
                location: cleanedLocation,
            });

            const savedWorkout = {
                ...workoutData,
                ...updated,
                location: updated?.location ?? cleanedLocation,
            };

            Alert.alert("Saved", "Workout changes saved.", [
                {
                    text: "OK",
                    onPress: () =>
                        navigation.navigate("WorkoutDetails", {
                            workout: savedWorkout,
                        }),
                },
            ]);
        } catch (error) {
            Alert.alert(
                "Update Failed",
                error?.message || "Could not update workout."
            );
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <ScrollView
            style={styles.screen}
            contentContainerStyle={[
                styles.container,
                { paddingBottom: keyboardHeight > 0 ? keyboardHeight + 24 : 32 },
            ]}
            keyboardShouldPersistTaps="handled"
        >
            <Text style={styles.label}>Workout Title</Text>
            <TextInput
                style={styles.input}
                value={title}
                onChangeText={setTitle}
                placeholder="e.g. Push Day"
                placeholderTextColor={COLORS.textMuted}
                editable={!submitting}
            />

            <Text style={styles.label}>Date & Time</Text>
            <DayTimePicker
                value={schedule}
                onChange={setSchedule}
                disabled={submitting}
            />

            <Text style={styles.label}>Focus / Notes</Text>
            <TextInput
                style={[styles.input, styles.multilineInput]}
                value={focus}
                onChangeText={setFocus}
                placeholder="Main lifts, sets, notes..."
                placeholderTextColor={COLORS.textMuted}
                multiline
                editable={!submitting}
            />

            <Text style={styles.label}>Location</Text>
            <LocationField
                location={location}
                onChangeLocation={setLocation}
                disabled={submitting}
                onPressPick={() =>
                    navigation.navigate("MapTab", {
                        mode: "pickForEdit",
                        workoutId,
                        returnParent: "WorkoutsTab",
                        targetWorkoutScreen: "EditWorkout",
                        draftTitle: title,
                        draftSchedule: schedule,
                        draftFocus: focus,
                    })
                }
            />

            <View style={styles.actionsRow}>
                <Pressable
                    style={({ pressed }) => [
                        styles.cancelButton,
                        submitting && styles.buttonDisabled,
                        pressed && !submitting && styles.buttonPressed,
                    ]}
                    onPress={() => navigation.goBack()}
                    disabled={submitting}
                >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                </Pressable>

                <Pressable
                    style={({ pressed }) => [
                        styles.saveButton,
                        submitting && styles.buttonDisabled,
                        pressed && !submitting && styles.buttonPressed,
                    ]}
                    onPress={handleSaveChanges}
                    disabled={submitting}
                >
                    <Text style={styles.saveButtonText}>
                        {submitting ? "Saving..." : "Save Changes"}
                    </Text>
                </Pressable>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    container: {
        flexGrow: 1,
        padding: 16,
    },
    label: {
        fontSize: 13,
        fontWeight: "600",
        color: COLORS.textSecondary,
        marginBottom: 6,
        marginTop: 10,
    },
    input: {
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 15,
        color: COLORS.text,
    },
    multilineInput: {
        minHeight: 96,
        textAlignVertical: "top",
    },
    actionsRow: {
        flexDirection: "row",
        gap: 10,
        marginTop: 22,
    },
    cancelButton: {
        flex: 1,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingVertical: 13,
        borderRadius: 10,
        alignItems: "center",
    },
    cancelButtonText: {
        color: COLORS.text,
        fontSize: 15,
        fontWeight: "600",
    },
    saveButton: {
        flex: 1,
        backgroundColor: COLORS.accent,
        paddingVertical: 13,
        borderRadius: 10,
        alignItems: "center",
    },
    saveButtonText: {
        color: COLORS.text,
        fontSize: 15,
        fontWeight: "600",
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    buttonPressed: {
        opacity: 0.85,
    },
});