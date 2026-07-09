import { cn } from "../../lib/cn";

// Decorative barcode rendering derived deterministically from the code string, so
// a given barcode always draws the same bars. Purely visual (aria-hidden); the
// human-readable code is always shown as text alongside by callers.

const WIDTHS = ["w-px", "w-0.5", "w-1"] as const;

function bars(code: string): number[] {
  const out: number[] = [];
  for (let i = 0; i < code.length; i += 1) {
    const c = code.charCodeAt(i);
    // 3 pseudo-bars per character for a denser, more barcode-like pattern.
    out.push(c % 3, (c >> 2) % 3, (c >> 4) % 3);
  }
  return out;
}

export function BarcodeGlyph({ code, className }: { code: string; className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("flex items-end gap-px h-10 overflow-hidden", className)}
    >
      {bars(code).map((w, i) => (
        <span
          key={i}
          className={cn("block h-full bg-[var(--color-text)]", WIDTHS[w])}
        />
      ))}
    </div>
  );
}
