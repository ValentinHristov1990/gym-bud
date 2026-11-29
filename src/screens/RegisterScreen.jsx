import { useState } from "react";
import {
    Alert,
    Image,
    KeyboardAvoidingView,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { useAuth } from "../context/AuthContext";
import { COLORS } from "../theme/theme";

const bgImage = require("../asserts/bg-img.jpg");

export default function RegisterScreen({ navigation }) {
    const { signUp } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [submitting, setSubmitting] = useState(false);

    async function handleRegister() {
        const trimmedEmail = email.trim();

        if (!trimmedEmail || !password || !confirmPassword) {
            Alert.alert("All fields are required.");
            return;
        }
        if (password.length < 6) {
            Alert.alert("Password must be at least 6 characters long.");
            return;
        }
        if (password !== confirmPassword) {
            Alert.alert("Passwords do not match.");
            return;
        }

        setSubmitting(true);
        try {
            const { error } = await signUp(trimmedEmail, password);
            if (error) {
                Alert.alert("Registration Failed", error.message);
            }
        } catch (error) {
            Alert.alert("Registration Failed", error?.message || "Unexpected error occurred.");
        } finally {
            setSubmitting(false);
        }



        // const { error } = await signUp(trimmedEmail, password);
        // setSubmitting(false);

        // if (error) {
        //     Alert.alert("Registration Failed", error.message);
        //     return;
        // }
    }

    return (
        <KeyboardAvoidingView behavior="height" style={styles.screen}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.topHalf}>
                    <Image source={bgImage} style={styles.image} resizeMode="cover" />
                </View>

                <View style={styles.bottomHalf}>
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
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    scrollContent: {
        flexGrow: 1,
    },
    topHalf: {
        minHeight: 220,
        flex: 1,
    },
    image: {
        width: "100%",
        height: "100%",
    },
    bottomHalf: {
        justifyContent: "center",
        paddingHorizontal: 24,
        paddingVertical: 16,
        backgroundColor: COLORS.background,
    },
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