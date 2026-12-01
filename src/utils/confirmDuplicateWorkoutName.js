import { Alert } from "react-native";
import { fetchWorkouts } from "../lib/workouts";

export function confirmDuplicateWorkoutName({
  userId,
  title,
  excludeWorkoutId = null,
}) {
  return new Promise(async (resolve) => {
    const normalizedTitle = String(title || "")
      .trim()
      .toLowerCase();
    if (!userId || !normalizedTitle) {
      resolve(true);
      return;
    }

    try {
      const existing = await fetchWorkouts(userId);
      const hasDuplicate = Array.isArray(existing)
        ? existing.some((item) => {
            if (!item) return false;
            if (
              excludeWorkoutId !== null &&
              excludeWorkoutId !== undefined &&
              String(item.id) === String(excludeWorkoutId)
            ) {
              return false;
            }
            return (
              String(item.title || "")
                .trim()
                .toLowerCase() === normalizedTitle
            );
          })
        : false;

      if (!hasDuplicate) {
        resolve(true);
        return;
      }

      Alert.alert(
        "Duplicate Workout Name",
        `A workout named "${String(title).trim()}" already exists. Do you want to save it anyway or change the name?`,
        [
          {
            text: "Change Name",
            style: "cancel",
            onPress: () => resolve(false),
          },
          {
            text: "Save Anyway",
            onPress: () => resolve(true),
          },
        ],
      );
    } catch {
      resolve(true);
    }
  });
}
