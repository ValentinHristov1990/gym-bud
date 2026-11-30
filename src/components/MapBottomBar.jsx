import { Pressable, StyleSheet, Text, View } from "react-native";
import { COLORS } from "../theme/theme";

export default function MapBottomBar({
    hasPin,
    onAdd,
    onNavigate,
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
        minWidth: 110,
        backgroundColor: "#2563EB",
        borderWidth: 1,
        borderColor: "#3B82F6",
        paddingHorizontal: 16,
        paddingVertical: 9,
        borderRadius: 10,
        alignItems: "center",
    },
    navButton: {
        minWidth: 110,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingHorizontal: 16,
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