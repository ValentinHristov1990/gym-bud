function getWorkoutSortTime(workout) {
  const raw = String(workout?.schedule || "").trim();
  if (!raw) return Number.MAX_SAFE_INTEGER;

  const dateMatch = raw.match(/(\d{2}\.\d{2}\.\d{4}|\d{4}-\d{2}-\d{2})/);
  const timeMatch = raw.match(/(\d{1,2}:\d{2})/);

  let year;
  let month;
  let day;

  if (dateMatch) {
    const d = dateMatch[1];
    if (d.includes(".")) {
      [day, month, year] = d.split(".").map(Number);
    } else {
      [year, month, day] = d.split("-").map(Number);
    }
  } else {
    const fallback = Date.parse(raw);
    return Number.isNaN(fallback) ? Number.MAX_SAFE_INTEGER : fallback;
  }

  let hours = 0;
  let minutes = 0;
  if (timeMatch) {
    const [h, m] = timeMatch[1].split(":").map(Number);
    hours = Number.isFinite(h) ? h : 0;
    minutes = Number.isFinite(m) ? m : 0;
  }

  const timestamp = new Date(
    year,
    month - 1,
    day,
    hours,
    minutes,
    0,
    0,
  ).getTime();
  return Number.isNaN(timestamp) ? Number.MAX_SAFE_INTEGER : timestamp;
}

export function sortWorkoutsByDateAndTime(rows) {
  if (!Array.isArray(rows)) return [];
  return [...rows].sort((a, b) => {
    const diff = getWorkoutSortTime(a) - getWorkoutSortTime(b);
    if (diff !== 0) return diff;
    return Number(a?.id ?? 0) - Number(b?.id ?? 0);
  });
}
