// Recharts wants resolved string colours; it cannot read CSS var() inside SVG
// attribute values. This helper resolves a token at call time so charts still
// honour the single source of truth in tokens.css.

export function getToken(name: string, fallback = "#0B6BCB"): string {
  if (typeof window === "undefined") return fallback;
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  return value || fallback;
}
