import { Loader2, Search, X } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { cn } from "../../lib/cn";

export type ComboboxItem = {
  id: string;
  label: string;
  sublabel?: ReactNode;
  disabled?: boolean;
};

type ComboboxProps<T extends ComboboxItem> = {
  value: T | null;
  onChange: (item: T) => void;
  // Resolve items for a query (sync or async). Calls are debounced + guarded
  // against out-of-order responses, so it is safe to hit the network here.
  search: (query: string) => T[] | Promise<T[]>;
  placeholder?: string;
  minChars?: number;
  debounceMs?: number;
  emptyLabel?: string;
  loadingLabel?: string;
  hintLabel?: string; // shown before minChars reached
  clearLabel?: string;
  disabled?: boolean;
  invalid?: boolean;
  id?: string;
  describedBy?: string;
  onClear?: () => void;
  className?: string;
};

// Generic keyboard-first search/select (CLAUDE.md §7). ↑/↓ move, Enter selects,
// Esc closes; async with debounce; explicit loading / no-match / type-more
// states. Used for drug search, order-catalog search, and any lookup.
export function Combobox<T extends ComboboxItem>({
  value,
  onChange,
  search,
  placeholder,
  minChars = 1,
  debounceMs = 180,
  emptyLabel = "No matches",
  loadingLabel = "Searching…",
  hintLabel,
  clearLabel = "Clear",
  disabled,
  invalid,
  id,
  describedBy,
  onClear,
  className,
}: ComboboxProps<T>) {
  const reactId = useId();
  const inputId = id ?? `${reactId}-input`;
  const listId = `${reactId}-list`;

  const [query, setQuery] = useState(value?.label ?? "");
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);

  // Debounced, race-safe search. All state updates happen inside the (async)
  // timeout callback, so the effect body never sets state synchronously; a stale
  // in-flight response is dropped via the `cancelled` flag set on cleanup. To
  // reflect a programmatic value change, remount the field with a `key`.
  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (trimmed.length < minChars) return;
    let cancelled = false;
    const handle = setTimeout(async () => {
      setLoading(true);
      try {
        const result = await search(trimmed);
        if (!cancelled) {
          setItems(result);
          setActive(0);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, debounceMs);
    return () => {
      cancelled = true;
      clearTimeout(handle);
    };
  }, [query, open, minChars, debounceMs, search]);

  // Close when focus/click leaves the whole widget.
  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const trimmed = query.trim();
  const enoughChars = trimmed.length >= minChars;
  const selectableItems = items.filter((i) => !i.disabled);

  function select(item: T) {
    if (item.disabled) return;
    onChange(item);
    setQuery(item.label);
    setOpen(false);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) setOpen(true);
      setActive((a) => Math.min(a + 1, Math.max(items.length - 1, 0)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      if (open && items[active] && !items[active].disabled) {
        e.preventDefault();
        select(items[active]);
      }
    } else if (e.key === "Escape") {
      if (open) {
        e.preventDefault();
        setOpen(false);
      }
    }
  }

  function clear() {
    setQuery("");
    setItems([]);
    setOpen(true);
    onClear?.();
    rootRef.current?.querySelector("input")?.focus();
  }

  const showPanel = open && enoughChars;

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <div className="relative">
        <span
          aria-hidden
          className="absolute inset-y-0 left-3 flex items-center text-[var(--color-text-muted)]"
        >
          {loading ? (
            <Loader2 className="w-[var(--icon)] h-[var(--icon)] animate-spin" />
          ) : (
            <Search className="w-[var(--icon)] h-[var(--icon)]" />
          )}
        </span>
        <input
          id={inputId}
          role="combobox"
          aria-expanded={showPanel}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            showPanel && items[active] ? `${listId}-${active}` : undefined
          }
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          autoComplete="off"
          disabled={disabled}
          value={query}
          placeholder={placeholder}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className={cn(
            "w-full h-[var(--control-h)] bg-[var(--color-surface)] text-[var(--color-text)]",
            "text-[length:var(--font-size-body)] leading-[var(--lh-normal)]",
            "border border-[var(--color-border-strong)] rounded-[var(--radius-md)]",
            "pl-[calc(var(--control-h)*0.9)]",
            query ? "pr-[calc(var(--control-h)*0.9)]" : "pr-3",
            "transition-colors duration-[var(--motion-fast)] ease-[var(--ease-out)]",
            "placeholder:text-[var(--color-text-muted)]",
            "focus:outline-none focus:border-[var(--color-primary)] focus:shadow-[var(--focus-ring)]",
            "disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-[var(--color-surface-2)]",
            "aria-[invalid=true]:border-[var(--color-danger)]",
          )}
        />
        {query && !disabled && (
          <button
            type="button"
            onClick={clear}
            aria-label={clearLabel}
            className="absolute inset-y-0 right-1 my-auto inline-flex items-center justify-center w-8 h-8 rounded-[var(--radius-md)] text-[var(--color-text-muted)] hover:bg-[var(--color-surface-2)] focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {showPanel && (
        <ul
          id={listId}
          role="listbox"
          className={cn(
            "absolute z-[var(--z-dropdown)] mt-1 w-full max-h-72 overflow-y-auto",
            "rounded-[var(--radius-md)] border border-[var(--color-border-strong)]",
            "bg-[var(--color-surface)] shadow-[var(--shadow-md)] py-1",
          )}
        >
          {loading && (
            <li className="px-3 py-2 text-[length:var(--font-size-sm)] text-[var(--color-text-muted)] flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden />
              {loadingLabel}
            </li>
          )}
          {!loading && selectableItems.length === 0 && (
            <li className="px-3 py-2 text-[length:var(--font-size-sm)] text-[var(--color-text-muted)]">
              {emptyLabel}
            </li>
          )}
          {!loading &&
            items.map((item, index) => (
              <li
                key={item.id}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === active}
                aria-disabled={item.disabled || undefined}
                onPointerDown={(e) => {
                  e.preventDefault();
                  select(item);
                }}
                onMouseEnter={() => setActive(index)}
                className={cn(
                  "px-3 py-1.5 cursor-pointer flex flex-col gap-0.5",
                  "text-[length:var(--font-size-sm)]",
                  item.disabled && "opacity-50 cursor-not-allowed",
                  index === active && !item.disabled
                    ? "bg-[var(--color-primary-subtle)] text-[var(--color-primary)]"
                    : "text-[var(--color-text)]",
                )}
              >
                <span className="font-[var(--fw-medium)]">{item.label}</span>
                {item.sublabel && (
                  <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-muted)]">
                    {item.sublabel}
                  </span>
                )}
              </li>
            ))}
        </ul>
      )}

      {open && !enoughChars && hintLabel && (
        <div className="absolute z-[var(--z-dropdown)] mt-1 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] shadow-[var(--shadow-md)] px-3 py-2 text-[length:var(--font-size-sm)] text-[var(--color-text-muted)]">
          {hintLabel}
        </div>
      )}
    </div>
  );
}
