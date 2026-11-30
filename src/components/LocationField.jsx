import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { COLORS } from "../theme/theme";

export default function LocationField({
    location,
    onChangeLocation,
    onPressPick,
    disabled = false,
}) {
    const hasCoords =
        typeof location?.latitude === "number" &&
        typeof location?.longitude === "number";

    function handleNameChange(text) {
        if (!hasCoords || !onChangeLocation) return;
        onChangeLocation({
            ...location,
            name: text,
        });
    }

    function handleClear() {
        if (!onChangeLocation) return;
        onChangeLocation(null);
    }

    return (
        <View style={styles.container}>
            <View style={styles.topRow}>
                <Pressable
                    style={({ pressed }) => [
                        styles.pickButton,
                        disabled && styles.disabled,
                        pressed && !disabled && styles.pressed,
                    ]}
                    onPress={onPressPick}
                    disabled={disabled}
                >
                    <Text style={styles.pickButtonText}>
                        {hasCoords ? "Change on Map" : "Pick on Map"}
                    </Text>
                </Pressable>

                {hasCoords ? (
                    <Pressable
                        style={({ pressed }) => [
                            styles.clearButton,
                            disabled && styles.disabled,
                            pressed && !disabled && styles.pressed,
                        ]}
                        onPress={handleClear}
                        disabled={disabled}
                    >
                        <Text style={styles.clearButtonText}>Remove</Text>
                    </Pressable>
                ) : null}
            </View>

            {hasCoords ? (
                <View style={styles.detailsBox}>
                    <TextInput
                        style={styles.nameInput}
                        placeholder="Short place name (optional, e.g. Park Gym)"
                        placeholderTextColor={COLORS.textMuted}
                        value={location?.name ?? ""}
                        onChangeText={handleNameChange}
                        editable={!disabled}
                        maxLength={50}
                    />
                    <Text style={styles.coordsText}>
                        {location.latitude.toFixed(5)},{" "}
                        {location.longitude.toFixed(5)}
                    </Text>
                </View>
            ) : (
                <Text style={styles.emptyText}>No location selected</Text>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 10,
        padding: 12,
        gap: 10,
    },
    topRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 10,
    },
    pickButton: {
        backgroundColor: COLORS.background,
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
    },
    pickButtonText: {
        color: COLORS.text,
        fontSize: 13,
        fontWeight: "600",
    },
    clearButton: {
        paddingHorizontal: 8,
        paddingVertical: 6,
    },
    clearButtonText: {
        color: COLORS.textMuted,
        fontSize: 12,
        fontWeight: "600",
    },
    detailsBox: {
        gap: 6,
    },
    nameInput: {
        backgroundColor: COLORS.background,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 8,
        fontSize: 14,
        color: COLORS.text,
    },
    coordsText: {
        fontSize: 12,
        color: COLORS.textMuted,
    },
    emptyText: {
        fontSize: 13,
        color: COLORS.textMuted,
    },
    disabled: {
        opacity: 0.6,
    },
    pressed: {
        opacity: 0.85,
    },
});