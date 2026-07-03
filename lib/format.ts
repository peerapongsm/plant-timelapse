export function formatThaiDate(timestampMs: number): string {
  return new Date(timestampMs).toLocaleDateString("th-TH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
