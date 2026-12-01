import { useState } from "react";
import {
    Alert,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import AuthScreenLayout from "../components/AuthScreenLayout";
import { useAuth } from "../context/AuthContext";
import { COLORS } from "../theme/theme";

export default function RegisterScreen({ navigation }) {
    const { signUp } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [submitting, setSubmitting] = useState(false);

    async function handleRegister() {
        const trimmedEmail = email.trim();

        if (!trimmedEmail || !password || !confirmPassword) {
            Alert.alert("Missing fields", "All fields are required.");
            return;
        }
        if (password.length < 6) {
            Alert.alert(
                "Invalid password",
                "Password must be at least 6 characters long."
            );
            return;
        }
        if (password !== confirmPassword) {
            Alert.alert(
                "Password mismatch",
                "Passwords do not match."
            );
            return;
        }

        setSubmitting(true);
        try {
            const { error } = await signUp(trimmedEmail, password);
            if (error) {
                Alert.alert("Registration Failed", error.message);
            }
        } catch (error) {
            Alert.alert(
                "Registration Failed",
                error?.message || "Unexpected error occurred."
            );
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <AuthScreenLayout>
            <View style={styles.card}>
                <Text style={styles.title}>GymBud</Text>

                <TextInput
                    style={styles.input}
                    value={email}
                    onChangeText={setEmail}
                    placeholder="Email"
                    placeholderTextColor={COLORS.textMuted}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                />

                <TextInput
                    style={styles.input}
                    value={password}
                    onChangeText={setPassword}
                    placeholder="Password"
                    placeholderTextColor={COLORS.textMuted}
                    secureTextEntry
                />

                <TextInput
                    style={styles.input}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    placeholder="Confirm Password"
                    placeholderTextColor={COLORS.textMuted}
                    secureTextEntry
                />

                <Pressable
                    style={[styles.button, submitting && styles.buttonDisabled]}
                    onPress={handleRegister}
                    disabled={submitting}
                >
                    <Text style={styles.buttonText}>
                        {submitting ? "Creating Account..." : "Create Account"}
                    </Text>
                </Pressable>

                <Pressable
                    onPress={() => navigation.goBack()}
                    disabled={submitting}
                >
                    <Text style={styles.switchText}>
                        Already have an account?{" "}
                        <Text style={styles.link}>Log In</Text>
                    </Text>
                </Pressable>
            </View>
        </AuthScreenLayout>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 14,
        padding: 18,
        gap: 10,
    },
    title: {
        fontSize: 28,
        fontWeight: "800",
        color: COLORS.text,
        textAlign: "center",
        marginBottom: 2,
    },
    input: {
        backgroundColor: COLORS.background,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 10,
        fontSize: 15,
        color: COLORS.text,
    },
    button: {
        backgroundColor: COLORS.accent,
        paddingVertical: 11,
        borderRadius: 10,
        alignItems: "center",
        marginTop: 2,
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    buttonText: {
        color: COLORS.text,
        fontSize: 15,
        fontWeight: "700",
    },
    switchText: {
        fontSize: 13,
        color: COLORS.textMuted,
        textAlign: "center",
        marginTop: 2,
    },
    link: {
        color: COLORS.text,
        fontWeight: "700",
    },
});