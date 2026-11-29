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
import { useAuth } from "../context/AuthContext";
import { updateWorkout } from "../lib/workouts";

export default function EditWorkoutScreen({ navigation, route }) {
    const { user } = useAuth();
    const workout = route.params?.workout;

    const [title, setTitle] = useState(workout?.title ?? "");
    const [schedule, setSchedule] = useState(workout?.schedule ?? "");
    const [focus, setFocus] = useState(workout?.focus ?? "");
    const [submitting, setSubmitting] = useState(false);
    const [keyboardHeight, setKeyboardHeight] = useState(0);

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

    async function handleSaveChanges() {
        const trimmedTitle = title?.trim();

        if (!trimmedTitle) {
            Alert.alert("Missing title", "Please enter a workout name first.");
            return;
        }

        if (!workout?.id || !user?.id) {
            Alert.alert("Error", "Missing workout or user information.");
            return;
        }

        setSubmitting(true);
        try {
            const updated = await updateWorkout(workout.id, user.id, {
                title: trimmedTitle,
                schedule,
                focus,
            });

            navigation.replace("WorkoutDetails", { workout: updated });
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
                placeholderTextColor="#94A3B8"
                editable={!submitting}
            />

            <Text style={styles.label}>Date / Time</Text>
            <TextInput
                style={styles.input}
                value={schedule}
                onChangeText={setSchedule}
                placeholder="e.g. Thu · 18:00"
                placeholderTextColor="#94A3B8"
                editable={!submitting}
            />

            <Text style={styles.label}>Focus / Notes</Text>
            <TextInput
                style={[styles.input, styles.multilineInput]}
                value={focus}
                onChangeText={setFocus}
                placeholder="Main lifts, sets, notes..."
                placeholderTextColor="#94A3B8"
                multiline
                editable={!submitting}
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
        backgroundColor: "#181C24",
    },
    container: {
        flexGrow: 1,
        padding: 16,
    },
    label: {
        fontSize: 13,
        fontWeight: "600",
        color: "#CBD5E1",
        marginBottom: 6,
        marginTop: 10,
    },
    input: {
        backgroundColor: "#242A36",
        borderWidth: 1,
        borderColor: "#384152",
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 15,
        color: "#F8FAFC",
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
        backgroundColor: "#2A313E",
        borderWidth: 1,
        borderColor: "#475569",
        paddingVertical: 13,
        borderRadius: 10,
        alignItems: "center",
    },
    cancelButtonText: {
        color: "#E2E8F0",
        fontSize: 15,
        fontWeight: "600",
    },
    saveButton: {
        flex: 1,
        backgroundColor: "#2563EB",
        paddingVertical: 13,
        borderRadius: 10,
        alignItems: "center",
    },
    saveButtonText: {
        color: "#FFFFFF",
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