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
