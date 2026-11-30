import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { COLORS } from "../theme/theme";

export default function NavigationAppModal({
    visible,
    onClose,
    onSelectGoogleMaps,
    onSelectWaze,
}) {
    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <Pressable style={styles.backdrop} onPress={onClose}>
                <Pressable style={styles.card} onPress={(e) => e.stopPropagation()}>
                    <Text style={styles.title}>Open Route In</Text>

                    <View style={styles.choicesRow}>
                        <Pressable
                            style={({ pressed }) => [
                                styles.choiceBtn,
                                pressed && styles.pressed,
                            ]}
                            onPress={onSelectGoogleMaps}
                        >
                            <Ionicons name="map" size={28} color={COLORS.text} />
                            <Text style={styles.choiceLabel}>Google Maps</Text>
                        </Pressable>

                        <Pressable
                            style={({ pressed }) => [
                                styles.choiceBtn,
                                pressed && styles.pressed,
                            ]}
                            onPress={onSelectWaze}
                        >
                            <MaterialCommunityIcons
                                name="waze"
                                size={28}
                                color={COLORS.text}
                            />
                            <Text style={styles.choiceLabel}>Waze</Text>
                        </Pressable>
                    </View>

                    <Pressable
                        style={({ pressed }) => [
                            styles.closeBtn,
                            pressed && styles.pressed,
                        ]}
                        onPress={onClose}
                    >
                        <Text style={styles.choiceLabel}>Cancel</Text>
                    </Pressable>
                </Pressable>
            </Pressable>
        </Modal>
    );
}

const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.6)",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
    card: {
        width: "100%",
        maxWidth: 320,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 14,
        padding: 16,
    },
    title: {
        fontSize: 16,
        fontWeight: "700",
        color: COLORS.text,
        textAlign: "center",
        marginBottom: 14,
    },
    choicesRow: {
        flexDirection: "row",
        gap: 10,
    },
    choiceBtn: {
        flex: 1,
        backgroundColor: COLORS.background,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: "center",
        gap: 6,
    },
    choiceLabel: {
        fontSize: 13,
        fontWeight: "600",
        color: COLORS.text,
    },
    closeBtn: {
        marginTop: 12,
        backgroundColor: COLORS.background,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 10,
        paddingVertical: 10,
        alignItems: "center",
    },
    pressed: {
        opacity: 0.85,
    },
});