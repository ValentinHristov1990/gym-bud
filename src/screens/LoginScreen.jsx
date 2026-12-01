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

export default function LoginScreen({ navigation }) {
    const { signIn } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [submitting, setSubmitting] = useState(false);

    async function handleLogin() {
        const trimmedEmail = email.trim();

        if (!trimmedEmail || !password) {
            Alert.alert("Missing fields", "Enter your email and password.");
            return;
        }

        setSubmitting(true);
        try {
            const { error } = await signIn(trimmedEmail, password);
            if (error) {
                Alert.alert("Login Failed", error.message);
            }
        } catch (error) {
            Alert.alert(
                "Login Failed",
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

                <Pressable
                    style={[styles.button, submitting && styles.buttonDisabled]}
                    onPress={handleLogin}
                    disabled={submitting}
                >
                    <Text style={styles.buttonText}>
                        {submitting ? "Signing In..." : "Log In"}
                    </Text>
                </Pressable>

                <Pressable
                    onPress={() => navigation.navigate("Register")}
                    disabled={submitting}
                >
                    <Text style={styles.switchText}>
                        No account yet? <Text style={styles.link}>Register</Text>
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
        fontSize: 34,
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