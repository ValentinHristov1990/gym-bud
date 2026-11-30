import { useState } from "react";
import { Keyboard, Pressable, StyleSheet, Text, View } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { COLORS } from "../theme/theme";

function formatDatePart(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function formatTimePart(date) {
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${hours}:${minutes}`;
}

function parseSchedule(value) {
    if (!value || !value.includes("·")) {
        return { dateStr: "", timeStr: "" };
    }
    const [rawDate, rawTime] = value.split("·").map((part) => part.trim());
    const dateStr = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : "";
    const timeStr = /^\d{2}:\d{2}$/.test(rawTime) ? rawTime : "";
    return { dateStr, timeStr };
}

export default function DayTimePicker({ value, onChange, disabled = false }) {
    const [pickerMode, setPickerMode] = useState(null); // "date" | "time" | null
    const { dateStr, timeStr } = parseSchedule(value);

    function handleValueChange(event, selected) {
        if (event?.type === "dismissed" || !selected) {
            setPickerMode(null);
            return;
        }

        if (pickerMode === "date") {
            const nextDate = formatDatePart(selected);
            onChange(timeStr ? `${nextDate} · ${timeStr}` : nextDate);
            setPickerMode("time");
        } else if (pickerMode === "time") {
            const nextTime = formatTimePart(selected);
            const currentDate = dateStr || formatDatePart(new Date());
            onChange(`${currentDate} · ${nextTime}`);
            setPickerMode(null);
        }
    }

    function getPickerValue() {
        const base = new Date();
        if (dateStr) {
            const [y, m, d] = dateStr.split("-").map(Number);
            base.setFullYear(y, m - 1, d);
        }
        if (timeStr) {
            const [h, min] = timeStr.split(":").map(Number);
            base.setHours(h, min, 0, 0);
        }
        return base;
    }

    return (
        <View>
            <View style={styles.row}>
                <Pressable
                    style={({ pressed }) => [
                        styles.button,
                        pressed && !disabled && styles.pressed,
                    ]}
                    onPress={() => {
                        Keyboard.dismiss();
                        setPickerMode("date");
                    }}
                    disabled={disabled}
                >
                    <Text style={[styles.text, !dateStr && styles.placeholder]}>
                        {dateStr || "Select Date"}
                    </Text>
                </Pressable>

                <Pressable
                    style={({ pressed }) => [
                        styles.button,
                        pressed && !disabled && styles.pressed,
                    ]}
                    onPress={() => {
                        Keyboard.dismiss();
                        setPickerMode("time");
                    }}
                    disabled={disabled}
                >
                    <Text style={[styles.text, !timeStr && styles.placeholder]}>
                        {timeStr || "Select Time"}
                    </Text>
                </Pressable>
            </View>

            {pickerMode && (
                <DateTimePicker
                    value={getPickerValue()}
                    mode={pickerMode}
                    is24Hour={true}
                    display="default"
                    onValueChange={handleValueChange}
                    onDismiss={() => setPickerMode(null)}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: "row",
        gap: 10,
    },
    button: {
        flex: 1,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 12,
        alignItems: "center",
    },
    pressed: {
        opacity: 0.85,
    },
    text: {
        fontSize: 15,
        color: COLORS.text,
        fontWeight: "500",
    },
    placeholder: {
        color: COLORS.textMuted,
        fontWeight: "400",
    },
});