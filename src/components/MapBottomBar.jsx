import { Pressable, StyleSheet, Text, View } from "react-native";
import { COLORS } from "../theme/theme";

export default function MapBottomBar({
    hasPin,
    showUseButton,
    onAdd,
    onNavigate,
    onUse,
}) {
    return (
        <View style={styles.bar}>
            {hasPin ? (
                <View style={styles.actionsRow}>
                    <Pressable
                        style={({ pressed }) => [
                            styles.addButton,
                            pressed && styles.pressed,
                        ]}
                        onPress={onAdd}
                    >
                        <Text style={styles.buttonText}>Add</Text>
                    </Pressable>

                    <Pressable
                        style={({ pressed }) => [
                            styles.navButton,
                            pressed && styles.pressed,
                        ]}
                        onPress={onNavigate}
                    >
                        <Text style={styles.buttonText}>Navigate</Text>
                    </Pressable>

                    {showUseButton && (
                        <Pressable
                            style={({ pressed }) => [
                                styles.useButton,
                                pressed && styles.pressed,
                            ]}
                            onPress={onUse}
                        >
                            <Text style={styles.buttonText}>Use</Text>
                        </Pressable>
                    )}
                </View>
            ) : (
                <Text style={styles.pickLabel}>Pick location</Text>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    bar: {
        height: 58,
        backgroundColor: COLORS.background,
        paddingHorizontal: 16,
        justifyContent: "center",
        borderTopWidth: 1,
        borderColor: COLORS.border,
    },
    pickLabel: {
        fontSize: 15,
        fontWeight: "600",
        color: COLORS.text,
        textAlign: "center",
    },
    actionsRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-around",
    },
    addButton: {
        minWidth: 96,
        backgroundColor: "#2563EB",
        borderWidth: 1,
        borderColor: "#3B82F6",
        paddingHorizontal: 14,
        paddingVertical: 9,
        borderRadius: 10,
        alignItems: "center",
    },
    navButton: {
        minWidth: 96,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingHorizontal: 14,
        paddingVertical: 9,
        borderRadius: 10,
        alignItems: "center",
    },
    useButton: {
        minWidth: 80,
        backgroundColor: COLORS.accent,
        paddingHorizontal: 14,
        paddingVertical: 9,
        borderRadius: 10,
        alignItems: "center",
    },
    buttonText: {
        color: COLORS.text,
        fontSize: 13,
        fontWeight: "600",
    },
    pressed: {
        opacity: 0.85,
    },
});