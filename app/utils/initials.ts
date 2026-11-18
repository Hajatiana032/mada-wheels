export function getInitials(name?: string | null, max = 2): string {
  if (!name) return "?";

  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((mot) => [...mot][0])
    .slice(0, max)
    .join("")
    .toUpperCase();
}
