import { supabase } from "./supabase";

export async function fetchWorkouts(userId) {
  if (!userId) {
    throw new Error("A user ID is required to fetch workouts.");
  }

  const { data, error } = await supabase
    .from("workouts")
    .select("id, user_id, title, schedule, focus, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data ?? [];
}

export async function createWorkout(userId, { title, schedule, focus }) {
  if (!userId) {
    throw new Error("A user ID is required to add a workout.");
  }

  const payload = {
    user_id: userId,
    title: title,
    schedule: schedule || "Unscheduled",
    focus: focus || "General session",
  };

  const { data, error } = await supabase
    .from("workouts")
    .insert([payload])
    .select("id, user_id, title, schedule, focus, created_at")
    .single();

  if (error) {
    throw error;
  }

  return data ?? [];
}

export async function updateWorkout(
  workoutId,
  userId,
  { title, schedule, focus },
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
    title: title,
    schedule: schedule || "Unscheduled",
    focus: focus || "General session",
  };

  const { data, error } = await supabase
    .from("workouts")
    .update(updates)
    .eq("id", workoutId)
    .eq("user_id", userId)
    .select("id, user_id, title, schedule, focus, created_at")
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
