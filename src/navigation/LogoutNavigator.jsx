import { useState } from "react";
import { Alert, Pressable, StyleSheet, Text } from "react-native";
import { useAuth } from "../context/AuthContext";

export default function LogoutNavigator() {
    const { signOut } = useAuth();
    const [submitting, setSubmitting] = useState(false);

    async function handleLogout() {
        setSubmitting(true);
        try {
            const { error } = await signOut();
            if (error) {
                Alert.alert("Logout Failed", error.message);
            }
        } catch (error) {
            Alert.alert("Logout Failed", error?.message || "Unexpected error occurred.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <Pressable
            style={styles.logoutButton}
            onPress={handleLogout}
            disabled={submitting}
            accessibilityRole="button"
            accessibilityLabel="Log out"
        >
            <Text style={[styles.logoutText, submitting && styles.logoutTextDisabled]}>
                {submitting ? "Logging out..." : "Logout"}
            </Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    logoutButton: {

        paddingHorizontal: 12,
        paddingVertical: 8,
    },
    logoutText: {
        fontSize: 16,
        color: "#2563EB",
        fontWeight: "600",
    },
    logoutTextDisabled: {
        opacity: 0.6,
    },
});