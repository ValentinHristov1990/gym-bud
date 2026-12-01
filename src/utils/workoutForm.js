export function normalizeLocation(loc) {
  if (
    !loc ||
    typeof loc.latitude !== "number" ||
    typeof loc.longitude !== "number"
  ) {
    return null;
  }

  const trimmedName = typeof loc.name === "string" ? loc.name.trim() : "";
  return {
    latitude: loc.latitude,
    longitude: loc.longitude,
    ...(trimmedName ? { name: trimmedName } : {}),
  };
}

export function validateWorkoutFields({ title, schedule, focus }) {
  const trimmedTitle = (title ?? "").trim();
  const trimmedFocus = (focus ?? "").trim();

  if (!trimmedTitle) {
    return {
      valid: false,
      alertTitle: "Missing title",
      alertMessage: "Please enter a workout name first.",
    };
  }
  if (trimmedTitle.length < 2 || trimmedTitle.length > 60) {
    return {
      valid: false,
      alertTitle: "Invalid title",
      alertMessage: "Workout title must be between 2 and 60 characters.",
    };
  }
  if (!schedule) {
    return {
      valid: false,
      alertTitle: "Missing date or time",
      alertMessage: "Please select both a date and a time for the workout.",
    };
  }
  if (!trimmedFocus || trimmedFocus.length < 3) {
    return {
      valid: false,
      alertTitle: "Missing focus",
      alertMessage:
        "Please enter focus or workout notes (at least 3 characters).",
    };
  }

  return {
    valid: true,
    trimmedTitle,
    trimmedFocus,
  };
}
