import { useEffect, useState } from "react";

// Ticking clock for the calling console and public display. Defaults to a
// once-a-second tick; the interval only runs while the component is mounted
// (Radix unmounts inactive tab panels), so idle tabs don't tick.
export function useCurrentTime(intervalMs = 1000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}
