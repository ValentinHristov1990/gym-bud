import { supabase } from "./supabase";

const WORKOUT_COLUMNS =
  "id, user_id, title, schedule, focus, location, completed, created_at";

export async function fetchWorkouts(userId) {
  if (!userId) {
    throw new Error("A user ID is required to fetch workouts.");
  }

  const { data, error } = await supabase
    .from("workouts")
    .select(WORKOUT_COLUMNS)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data ?? [];
}

export async function createWorkout(
  userId,
  { title, schedule, focus, location = null },
) {
  if (!userId) {
    throw new Error("A user ID is required to add a workout.");
  }

  const payload = {
    user_id: userId,
    title,
    schedule: schedule || "Unscheduled",
    focus: focus || "General session",
    location: location ?? null,
    completed: false,
  };

  const { data, error } = await supabase
    .from("workouts")
    .insert([payload])
    .select(WORKOUT_COLUMNS)
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function updateWorkout(
  workoutId,
  userId,
  { title, schedule, focus, location = null },
) {
  if (!workoutId) {
    throw new Error("A workout ID is required to update a workout.");
  }
  if (!userId) {
    throw new Error("A user ID is required to update a workout.");
  }
  if (!title) {
    throw new Error("Workout title is required.");
  }

  const updates = {
    title,
    schedule: schedule || "Unscheduled",
    focus: focus || "General session",
    location: location ?? null,
  };

  const { data, error } = await supabase
    .from("workouts")
    .update(updates)
    .eq("id", workoutId)
    .eq("user_id", userId)
    .select(WORKOUT_COLUMNS)
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function setWorkoutCompleted(workoutId, userId, completed) {
  if (!workoutId) {
    throw new Error("A workout ID is required to update workout status.");
  }
  if (!userId) {
    throw new Error("A user ID is required to update workout status.");
  }

  const { data, error } = await supabase
    .from("workouts")
    .update({ completed: Boolean(completed) })
    .eq("id", workoutId)
    .eq("user_id", userId)
    .select(WORKOUT_COLUMNS)
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function deleteWorkout(workoutId, userId) {
  if (!workoutId) {
    throw new Error("A workout ID is required to delete a workout.");
  }
  if (!userId) {
    throw new Error("A user ID is required to delete a workout.");
  }

  const { error } = await supabase
    .from("workouts")
    .delete()
    .eq("id", workoutId)
    .eq("user_id", userId);

  if (error) {
    throw error;
  }
}
