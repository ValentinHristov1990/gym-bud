import { useState } from "react";
import { Keyboard, Pressable, StyleSheet, Text, View } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { COLORS } from "../theme/theme";

function formatDatePart(date) {
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}.${month}.${year}`;
}

function formatTimePart(date) {
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${hours}:${minutes}`;
}

function parseSchedule(value) {
    if (!value) {
        return { dateStr: "", timeStr: "" };
    }
    if (!value.includes("·")) {
        const trimmed = value.trim();
        return {
            dateStr: /^\d{2}\.\d{2}\.\d{4}$/.test(trimmed) ? trimmed : "",
            timeStr: "",
        };
    }
    const [rawDate, rawTime] = value.split("·").map((part) => part.trim());
    const dateStr = /^\d{2}\.\d{2}\.\d{4}$/.test(rawDate) ? rawDate : "";
    const timeStr = /^\d{2}:\d{2}$/.test(rawTime) ? rawTime : "";
    return { dateStr, timeStr };
}

export default function DayTimePicker({ value, onChange, disabled = false }) {
    const [pickerMode, setPickerMode] = useState(null);
    const { dateStr, timeStr } = parseSchedule(value);

    function handleValueChange(event, selected) {
        if (event?.type === "dismissed" || !selected) {
            setPickerMode(null);
            return;
        }

        if (pickerMode === "date") {
            const nextDate = formatDatePart(selected);
            onChange(timeStr ? `${nextDate} · ${timeStr}` : nextDate);
            setPickerMode(null);
            setTimeout(() => setPickerMode("time"), 50);
        } else if (pickerMode === "time") {
            const nextTime = formatTimePart(selected);
            const currentDate = dateStr || formatDatePart(new Date());
            onChange(`${currentDate} · ${nextTime}`);
            setPickerMode(null);
        }
    }

    function getPickerValue() {
        const now = new Date();
        let year = now.getFullYear();
        let month = now.getMonth();
        let day = now.getDate();
        let hours = now.getHours();
        let minutes = now.getMinutes();

        if (dateStr) {
            const [d, m, y] = dateStr.split(".").map(Number);
            if (d && m && y) {
                day = d;
                month = m - 1;
                year = y;
            }
        }
        if (timeStr) {
            const [h, min] = timeStr.split(":").map(Number);
            if (Number.isFinite(h) && Number.isFinite(min)) {
                hours = h;
                minutes = min;
            }
        }
        return new Date(year, month, day, hours, minutes, 0, 0);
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
                    key={pickerMode}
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