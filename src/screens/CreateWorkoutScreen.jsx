import { useEffect, useRef, useState } from "react";
import {
    Alert,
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
import { useKeyboardHeight } from "../hooks/useKeyboardHeight";
import { createWorkout } from "../lib/workouts";
import { COLORS } from "../theme/theme";
import { confirmDuplicateWorkoutName } from "../utils/confirmDuplicateWorkoutName";
import { buildDraftParams } from "../utils/workoutDraftParams";
import {
    normalizeLocation,
    validateWorkoutFields,
} from "../utils/workoutForm";

export default function CreateWorkoutScreen({ navigation, route }) {
    const { user } = useAuth();
    const keyboardHeight = useKeyboardHeight();
    const titleInputRef = useRef(null);

    const [title, setTitle] = useState(route?.params?.draftTitle ?? "");
    const [schedule, setSchedule] = useState(route?.params?.draftSchedule ?? "");
    const [focus, setFocus] = useState(route?.params?.draftFocus ?? "");
    const [location, setLocation] = useState(
        route?.params?.pickedLocation ?? null
    );
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (route?.params?.draftTitle !== undefined) {
            setTitle(route.params.draftTitle);
        }
        if (route?.params?.draftSchedule !== undefined) {
            setSchedule(route.params.draftSchedule);
        }
        if (route?.params?.draftFocus !== undefined) {
            setFocus(route.params.draftFocus);
        }
        if (route?.params?.pickedLocation !== undefined) {
            const incoming = route.params.pickedLocation;
            if (!incoming) {
                setLocation(null);
            } else {
                setLocation((prev) => {
                    const incomingName =
                        typeof incoming.name === "string"
                            ? incoming.name.trim()
                            : "";
                    const fallbackName =
                        route?.params?.draftLocationName ?? prev?.name ?? "";

                    return {
                        ...incoming,
                        name: incomingName || fallbackName,
                    };
                });
            }
        }
    }, [
        route?.params?.draftTitle,
        route?.params?.draftSchedule,
        route?.params?.draftFocus,
        route?.params?.draftLocationName,
        route?.params?.pickedLocation,
    ]);

    async function handleSave() {
        const validation = validateWorkoutFields({ title, schedule, focus });
        if (!validation.valid) {
            Alert.alert(validation.alertTitle, validation.alertMessage);
            return;
        }

        if (!user?.id) {
            Alert.alert("Error", "You must be signed in to save a workout.");
            return;
        }

        const canProceed = await confirmDuplicateWorkoutName({
            userId: user.id,
            title: validation.trimmedTitle,
        });
        if (!canProceed) {
            setTimeout(() => {
                titleInputRef.current?.focus();
            }, 80);
            return;
        }

        setSubmitting(true);
        try {
            await createWorkout(user.id, {
                title: validation.trimmedTitle,
                schedule,
                focus: validation.trimmedFocus,
                location: normalizeLocation(location),
            });

            setTitle("");
            setSchedule("");
            setFocus("");
            setLocation(null);
            navigation.setParams({
                draftTitle: undefined,
                draftSchedule: undefined,
                draftFocus: undefined,
                draftLocationName: undefined,
                pickedLocation: undefined,
            });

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
                ref={titleInputRef}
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
                        ...buildDraftParams({
                            draftTitle: title,
                            draftSchedule: schedule,
                            draftFocus: focus,
                            draftLocationName: location?.name ?? "",
                        }),
                        initialLocation: location,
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
        color: COLORS.textMuted,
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