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
import { createWorkout } from "../lib/workouts";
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

export default function CreateWorkoutScreen({ navigation, route }) {
    const { user } = useAuth();

    const [title, setTitle] = useState("");
    const [schedule, setSchedule] = useState("");
    const [focus, setFocus] = useState("");
    const [location, setLocation] = useState(
        route?.params?.pickedLocation ?? null
    );
    const [submitting, setSubmitting] = useState(false);
    const [keyboardHeight, setKeyboardHeight] = useState(0);

    useEffect(() => {
        if (route?.params?.pickedLocation) {
            setLocation(route.params.pickedLocation);
        }
    }, [route?.params?.pickedLocation]);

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

    async function handleSave() {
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

        if (!user?.id) {
            Alert.alert("Error", "You must be signed in to save a workout.");
            return;
        }

        setSubmitting(true);
        try {
            await createWorkout(user.id, {
                title: trimmedTitle,
                schedule,
                focus: trimmedFocus,
                location: normalizeLocation(location),
            });

            setTitle("");
            setSchedule("");
            setFocus("");
            setLocation(null);

            Alert.alert("Saved", "Workout added to your schedule.", [
                {
                    text: "OK",
                    onPress: () =>
                        navigation.navigate("WorkoutsTab", {
                            screen: "Workouts",
                        }),
                },
            ]);
        } catch (error) {
            Alert.alert(
                "Save Failed",
                error?.message || "Could not save workout."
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
                { paddingBottom: keyboardHeight > 0 ? keyboardHeight + 24 : 24 },
            ]}
            keyboardShouldPersistTaps="handled"
        >
            <Text style={styles.label}>Workout Title</Text>
            <TextInput
                style={styles.input}
                placeholder="e.g. Push Day"
                placeholderTextColor={COLORS.textMuted}
                value={title}
                onChangeText={setTitle}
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
                style={[styles.input, styles.textArea]}
                placeholder="Main lifts, sets, notes..."
                placeholderTextColor={COLORS.textMuted}
                value={focus}
                onChangeText={setFocus}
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
                        mode: "pickForCreate",
                    })
                }
            />

            <View style={styles.footer}>
                <Pressable
                    style={({ pressed }) => [
                        styles.button,
                        submitting && styles.buttonDisabled,
                        pressed && !submitting && styles.buttonPressed,
                    ]}
                    onPress={handleSave}
                    disabled={submitting}
                >
                    <Text style={styles.buttonText}>
                        {submitting ? "Saving..." : "Save Workout"}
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
    textArea: {
        minHeight: 84,
        textAlignVertical: "top",
    },
    footer: {
        marginTop: 20,
    },
    button: {
        backgroundColor: COLORS.accent,
        paddingVertical: 13,
        borderRadius: 10,
        alignItems: "center",
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    buttonPressed: {
        opacity: 0.85,
    },
    buttonText: {
        color: COLORS.text,
        fontSize: 15,
        fontWeight: "600",
    },
});