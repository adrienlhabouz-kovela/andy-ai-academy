/** Human formatting for parent-facing values. */

/** "20 juillet 2026 à 10:00" — no seconds, no machine punctuation. */
export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/** "≈ 3 h 25" reads faster than "≈ 205 min" for a parent. */
export function formatDuration(minutes: number): string {
  if (minutes < 60) return `≈ ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `≈ ${hours} h` : `≈ ${hours} h ${String(rest).padStart(2, "0")}`;
}
