/** "2026-12-04": the date part of the UTC time, as the frontend stores it. */
export function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}
