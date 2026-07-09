
# CLAUDE.md — Hospital Management System (India)

This file is the **design and engineering constitution** for the product. It is loaded on every
session and governs *every* UI file. Read it fully before writing or editing any component.

The reusable recipes for the big, repeated UI patterns (data tables, forms, detail views, dashboards,
dialogs/overlays) live as **generic, record-type-agnostic skills** under `.claude/skills/`. This file
owns the rules that must be true *everywhere*; each skill owns *how to assemble one category of UI
component*, whatever the data. See "How this repo is organized" at the end.

---

## Commands

- `npm run dev` — start Vite dev server with HMR
- `npm run build` — type-check (`tsc -b`) then produce a production build via Vite
- `npm run lint` — run ESLint over the repo
- `npm run preview` — serve the built `dist/` output locally

There is no test runner configured.

## Architecture

This is the default Vite + React 19 + TypeScript template; the app entry chain is `index.html` → `src/main.tsx` → `src/App.tsx`. Treat the current `src/` as scaffolding to replace, not as a domain to preserve.

Two non-default pieces matter when changing the build or writing components:

- **React Compiler is enabled** via `@rolldown/plugin-babel` running `reactCompilerPreset()` in `vite.config.ts`. This auto-memoizes components, so do not pre-emptively add `useMemo` / `useCallback` / `React.memo`; write straightforward code and let the compiler optimize. The compiler requires Rules-of-React compliance — `eslint-plugin-react-hooks` (flat recommended config) enforces this and its warnings should be fixed, not silenced.
- **TypeScript uses project references**: `tsconfig.json` is a solution file that references `tsconfig.app.json` (covers `src/`, bundler resolution, `noEmit`) and `tsconfig.node.json` (covers Vite config). `verbatimModuleSyntax` is on, so type-only imports must be written as `import type { … }`. `noUnusedLocals` and `noUnusedParameters` will fail the `build` step, not just lint.

ESLint flat config (`eslint.config.js`) extends `js.recommended`, `typescript-eslint` recommended, `react-hooks` flat recommended, and `react-refresh/vite`. It is not type-aware — adding the type-checked tseslint configs would require wiring `parserOptions.project` to both tsconfigs.



## 0. Prime directives (read first)

This is **safety-critical, high-volume clinical software** used under time pressure. Optimise, in
strict priority order:

1. **Correctness & patient safety** — never hide, truncate, or guess clinical data. Wrong data is
   worse than no data.
2. **Legibility & clarity** — a tired nurse on a 5-year-old monitor at 2 a.m. must read it instantly.
3. **Speed of the frequent task** — registration, search, and order entry happen hundreds of times a
   day. Save keystrokes and clicks ruthlessly.
4. **Consistency** — the same control behaves identically in OPD, EMR, and ICU. Muscle memory is a
   safety feature.
5. **Maintainability** — one source of truth for tokens and primitives; no per-screen reinvention.

> **This is NOT a place for novelty.** General "make it bold, distinctive, unforgettable" frontend
> advice is for marketing sites and does the opposite of what we need. Here, *boringly predictable*
> wins. Do not introduce new fonts, decorative animation, gradients, asymmetric layouts, or
> "delightful" surprises. If a screen looks like every other screen in the app, that is success.

When a request conflicts with these directives, follow the directives and say so.

---

## 1. Tech stack (do not substitute without reason)

| Concern              | Choice                                    | Why |
|----------------------|-------------------------------------------|-----|
| Language             | **TypeScript** (strict mode)              | Type safety on clinical data. |
| Framework            | **React 19**                              | Team standard. |
| Build                | **Vite**                                  | Fast. |
| Styling              | **Tailwind CSS**, fed by CSS variables    | Tokens are the single source of truth; Tailwind is sugar over them. |
| Variants             | **`cva`** (class-variance-authority) + `clsx`/`tailwind-merge` | One canonical pattern for component variants. |
| Headless primitives  | **Radix UI** (shadcn/ui-style wrappers)   | Accessibility (focus, ARIA, keyboard) handled for us. |
| Data table           | **TanStack Table** + **TanStack Virtual** | Headless, virtualised for large patient lists. |
| Forms                | **react-hook-form** + **zod**             | Performant, schema-validated forms (admission/TPA). |
| Server state         | **TanStack Query**                        | Caching, retries, offline tolerance for flaky networks. |
| Charts               | **Recharts**                              | Simple, consistent dashboard charts. |
| Dates                | **date-fns**                              | Explicit `dd/MM/yyyy` formatting. |
| i18n                 | **i18next + react-i18next**               | English + Hindi + regional languages. |
| Icons                | **lucide-react** (only)                   | One icon set, ever. |

Do not add a second component library, CSS-in-JS runtime, second icon set, second date library, or a
state-management library beyond TanStack Query + local React state + (if truly needed) Zustand for
ephemeral cross-component UI state.

---

## 2. Folder structure & naming

```
src/
  app/                 # routing, providers (Theme, Density, Query, i18n), app shell
  components/
    ui/                # PRIMITIVES ONLY (Button, Input, Select, Badge, Table…). No domain logic.
    patterns/          # composed, reusable patterns (PageHeader, PatientBanner, FormSection…)
  features/
    registration/      # OPD reception
    admission/         # IPD admission (see admission-form skill)
    tpa/               # insurance / TPA (a form — see the form skill)
    emr/               # clinical records
    icu/               # critical care
    dashboards/        # (see dashboard skill)
  lib/
    tokens.css         # THE design tokens (Section 3). Single source of truth.
    format.ts          # date/currency/phone/ID formatters (Section 11). Use these, never inline.
    i18n/              # translation resources
  types/               # shared domain types (Patient, Encounter, Claim…)
```

**Naming**
- Components: `PascalCase` files and exports (`PatientTable.tsx`).
- Hooks: `useCamelCase` (`usePatientSearch`).
- Functions/vars: `camelCase`. Types/interfaces: `PascalCase`. Constants: `SCREAMING_SNAKE_CASE`.
- One component per file. Co-locate `Component.tsx`, `Component.test.tsx`, `Component.types.ts`.
- Prefer **named exports**. No default exports for components.
- Booleans read as predicates: `isLoading`, `hasAllergies`, `canDischarge`.

**Component rules**
- `components/ui/*` are **presentational and dumb** — props in, events out, no data fetching, no
  domain rules. They consume tokens, never hard-coded colours/sizes.
- Domain logic and data fetching live in `features/*` via hooks. Keep components thin.
- Every interactive component forwards `ref`, spreads `...rest` to its root, and accepts `className`.

---

## 3. Design tokens (the single source of truth)

All colour, size, and motion values come from CSS variables in `src/lib/tokens.css`. **Never write a
raw hex value, px size, or shadow in a component.** If you need a value that doesn't exist, add a
token — don't inline.

```css
/* src/lib/tokens.css */
:root {
  /* ---- Surfaces & text (light theme = default for OPD/EMR) ---- */
  --color-bg:            #F7F8FA;
  --color-surface:       #FFFFFF;
  --color-surface-2:     #F1F3F6;   /* zebra rows, subtle wells */
  --color-border:        #E2E6EC;
  --color-border-strong: #CBD2DC;
  --color-text:          #15202B;
  --color-text-secondary:#4A5666;
  --color-text-muted:    #79859A;

  /* ---- Brand / primary action (calm clinical blue — never purple) ---- */
  --color-primary:        #0B6BCB;
  --color-primary-hover:  #095BAC;
  --color-primary-active: #074D92;
  --color-primary-subtle: #E7F1FB;  /* tinted backgrounds */
  --color-on-primary:     #FFFFFF;

  /* ---- Semantic (UI feedback) — each has a strong + subtle pair ---- */
  --color-success:#1E7D45;  --color-success-subtle:#E4F3EA;
  --color-warning:#B25E00;  --color-warning-subtle:#FBEFDD;
  --color-danger: #C0271C;  --color-danger-subtle: #FBE6E4;
  --color-info:   #0B6BCB;  --color-info-subtle:   #E7F1FB;

  /* ---- Clinical status (ALWAYS paired with an icon + text label; never colour alone) ---- */
  --color-critical:#C0271C;  /* life-threatening / immediate */
  --color-caution: #B25E00;  /* abnormal / watch */
  --color-stable:  #1E7D45;  /* within range / ok */
  --color-neutral: #4A5666;  /* informational / inactive */
  --color-pending: #0B6BCB;  /* awaiting result/action */

  /* ---- Focus ---- */
  --color-focus: var(--color-primary);
  --focus-ring: 0 0 0 2px var(--color-surface), 0 0 0 4px var(--color-focus);

  /* ---- Radii (modest — clinical, not bubbly) ---- */
  --radius-sm:4px; --radius-md:6px; --radius-lg:8px; --radius-full:9999px;

  /* ---- Elevation (subtle; reserve strong shadows for overlays) ---- */
  --shadow-sm:0 1px 2px rgba(20,32,43,.06);
  --shadow-md:0 2px 8px rgba(20,32,43,.10);
  --shadow-lg:0 8px 24px rgba(20,32,43,.16);

  /* ---- Z-index scale (use these names, never arbitrary numbers) ---- */
  --z-sticky:100; --z-dropdown:1000; --z-overlay:1100; --z-modal:1200; --z-toast:1300; --z-tooltip:1400;

  /* ---- Motion (fast & functional; no decorative animation) ---- */
  --motion-fast:120ms; --motion:180ms; --motion-slow:240ms;
  --ease-out:cubic-bezier(.2,.8,.2,1);

  /* ---- Type ---- */
  --font-ui: "Inter", "Noto Sans", "Noto Sans Devanagari", system-ui, sans-serif;
  --font-num: "Inter", system-ui, sans-serif;  /* used with font-variant-numeric: tabular-nums */
  --fw-regular:400; --fw-medium:500; --fw-semibold:600;
  --lh-tight:1.3; --lh-normal:1.5;
}

/* ---- Dark / high-contrast theme (default for ICU dim-room monitors) ---- */
.theme-dark {
  --color-bg:#0E141B; --color-surface:#161E27; --color-surface-2:#1E2832;
  --color-border:#2A3744; --color-border-strong:#3A4A59;
  --color-text:#F2F5F8; --color-text-secondary:#B6C2CF; --color-text-muted:#7E8D9C;
  --color-primary:#4AA3FF; --color-primary-hover:#6BB5FF; --color-primary-subtle:#13283F;
  --color-success:#3FC571; --color-warning:#F0A23E; --color-danger:#FF6B5E; --color-info:#4AA3FF;
  --color-critical:#FF6B5E; --color-caution:#F0A23E; --color-stable:#3FC571;
  --color-neutral:#B6C2CF; --color-pending:#4AA3FF;
  --shadow-sm:none; --shadow-md:0 2px 8px rgba(0,0,0,.4); --shadow-lg:0 8px 24px rgba(0,0,0,.5);
}
```

---

## 4. Density system — the core of "adaptable but consistent"

The same components flex into three **density modes** instead of having different designs per
department. This is how one consistent system serves OPD, EMR, and ICU.

| Mode          | Used by (default)                  | Goal |
|---------------|------------------------------------|------|
| `compact`     | **OPD reception**, registration    | Maximum information density & data-entry throughput. |
| `comfortable` | **EMR**, wards (default everywhere else) | Balanced reading + entry. |
| `spacious`    | **ICU**, large wall displays, touch tablets | Glanceable from a distance; large hit targets. |

Density is set via `data-density` on a root provider and switches these variables. **Components must
size themselves from these variables — never hard-code heights.**

```css
:root, [data-density="comfortable"] {
  --control-h:40px; --row-h:44px; --tap-min:40px; --icon:18px;
  --font-size-body:14px; --font-size-sm:13px; --font-size-xs:12px;
  --space-field:16px; --space-section:24px; --table-cell-x:12px; --table-cell-y:10px;
}
[data-density="compact"] {
  --control-h:32px; --row-h:36px; --tap-min:32px; --icon:16px;
  --font-size-body:13px; --font-size-sm:12px; --font-size-xs:11px;
  --space-field:12px; --space-section:16px; --table-cell-x:10px; --table-cell-y:6px;
}
[data-density="spacious"] {
  --control-h:52px; --row-h:60px; --tap-min:48px; --icon:22px;
  --font-size-body:16px; --font-size-sm:14px; --font-size-xs:13px;
  --space-field:20px; --space-section:32px; --table-cell-x:16px; --table-cell-y:14px;
}
```

```tsx
// app/providers/DensityProvider.tsx — context + DOM attribute in one place.
type Density = "compact" | "comfortable" | "spacious";
const DensityContext = createContext<Density>("comfortable");
export const useDensity = () => useContext(DensityContext);

export function DensityProvider({ density, children }: { density: Density; children: ReactNode }) {
  return (
    <DensityContext.Provider value={density}>
      <div data-density={density} className="contents">{children}</div>
    </DensityContext.Provider>
  );
}
```

**Rules**
- Each department route sets its default density (OPD→`compact`, ICU→`spacious`, else `comfortable`).
- The user can override density in settings; persist per user. Never change density mid-task.
- `--tap-min` is the floor for any clickable target. In `spacious`/touch contexts it is ≥48px.

---

## 5. App shell & layout

Every authenticated screen uses the same shell so navigation never moves:

```
┌───────────────────────────────────────────────────────────────┐
│ Top bar: hospital/branch · global patient search · user · lang  │  56px, sticky
├──────────┬────────────────────────────────────────────────────┤
│ Sidebar  │ [PatientBanner — only on patient-context screens]    │  banner sticky under top bar
│ (nav by  │ PageHeader: title · breadcrumbs · primary actions    │
│  module/ │ ─────────────────────────────────────────────────── │
│  role)   │ Content region (max-width 1440px; tables go full)    │
│          │                                                      │
└──────────┴────────────────────────────────────────────────────┘
```

- **Sidebar**: grouped by module (Registration, IPD, EMR, ICU, Billing, TPA, Reports). Collapsible to
  icons for low-res screens. Active item clearly marked (left accent bar + `--color-primary`).
- **PageHeader** (`patterns/PageHeader`): one `<h1>` per page, optional breadcrumb, and **at most one
  primary action** on the right; secondary actions are outline/ghost.
- **Content width**: reading/forms cap at ~1440px; data tables and dashboards may go full-bleed.
- **Responsiveness is about hardware, not phones.** Target 1366×768 as the *minimum* desktop. Tablets
  (touch, 1024+) use `spacious`. The app is not designed for phone-width registration.

---

## 6. Patient identity & safety patterns (non-negotiable)

These exist to prevent wrong-patient and missed-alert errors. They override aesthetics.

**PatientBanner** (`patterns/PatientBanner`) — persistent on *every* screen scoped to a patient. It is
the answer to "who am I looking at?" and must never scroll away or be collapsed on clinical screens.
Always shows, in this order:
- Full name · Age/Sex (e.g., `34Y / F`) · **UHID/MRN** · ABHA (if linked) · current ward/bed.
- **Allergy chip**: if allergies exist, a red `Allergies: Penicillin, Sulfa` chip. If status is
  *unknown*, show a neutral `Allergies: not recorded` chip — absence of data is shown explicitly,
  never as "no allergies".
- Active **alerts** (e.g., `Isolation`, `Fall risk`, `DNR`) as labelled chips.

**Patient verification**: before any clinical write action (order, admit, administer), the UI must
display ≥2 identifiers (name + UHID) in the confirmation. Never identify a patient by name alone.

**Never truncate clinical-critical data** — allergies, drug names, doses, units, lab values, alert
flags. Wrap or expand; do not `…` them. (Non-critical text like addresses may truncate with tooltip.)

**Units are always explicit and never implied.** Show `mg`, `mL`, `mmHg`, `bpm`, `°C` next to every
value. Render numbers with `tabular-nums`.

**Destructive / irreversible actions** (discharge, cancel order, delete) require a confirmation dialog
that names the action, the patient (name + UHID), and the consequence. The confirm button uses
`danger` variant and is never the default-focused button.

**Alerts are surfaced, not buried.** Critical alerts appear at the top of the relevant region with
`critical` styling *and* an icon *and* text — never a colour cue alone (colour-blind safety).

---

## 7. Primitive components (`components/ui`)

Build each once, here, and reuse. Canonical variant pattern (use `cva` like this for *every*
primitive so behaviour and API are uniform):

```tsx
// components/ui/Button.tsx
const button = cva(
  "inline-flex items-center justify-center gap-2 rounded-[var(--radius-md)] font-medium " +
  "transition-colors focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)] " +
  "disabled:opacity-50 disabled:pointer-events-none select-none h-[var(--control-h)] " +
  "text-[length:var(--font-size-body)]",
  {
    variants: {
      variant: {
        primary:  "bg-[var(--color-primary)] text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)] active:bg-[var(--color-primary-active)]",
        secondary:"bg-[var(--color-surface)] text-[var(--color-text)] border border-[var(--color-border-strong)] hover:bg-[var(--color-surface-2)]",
        ghost:    "bg-transparent text-[var(--color-text)] hover:bg-[var(--color-surface-2)]",
        danger:   "bg-[var(--color-danger)] text-white hover:brightness-110",
      },
      size: { md: "px-4", sm: "px-3 text-[length:var(--font-size-sm)]", icon: "w-[var(--control-h)] px-0" },
    },
    defaultVariants: { variant: "secondary", size: "md" },
  }
);
```

**Button** — variants: `primary` (one per view), `secondary`, `ghost`, `danger`. States: default,
hover, active, focus-visible (ring), disabled, **loading** (spinner + disabled, label stays). Min
width keeps labels from jumping.

**Input / Textarea / Select / Combobox** — height `--control-h`; border `--color-border-strong`;
focus → primary ring; invalid → `danger` border + message; disabled (greyed, not editable) vs
**readonly** (shows value, no border, for view modes). Left/right icon slots. Numeric inputs use
`inputMode="numeric"` and `tabular-nums`.

**Combobox/Search** — keyboard-first (↑↓ to move, Enter to select, Esc to close), async with debounce,
shows loading and "no matches" states. This is the OPD patient-search workhorse — optimise it.

**DatePicker** — input mask and display are **`dd/MM/yyyy`** (Section 11). Typeable, not click-only.
Supports "today" shortcut. Time pickers use 24-hour `HH:mm`.

**Checkbox / Radio / Switch** — ≥`--tap-min` hit area even if the box is small. Radios for ≤5 mutually
exclusive options; Select beyond that.

**Badge / StatusPill** — the *only* way to render status. Maps status → colour **+ icon + text**:

```tsx
// components/ui/StatusPill.tsx — colour is NEVER the sole signal.
const STATUS = {
  critical: { color: "var(--color-critical)", bg: "var(--color-danger-subtle)",  icon: AlertTriangle },
  caution:  { color: "var(--color-caution)",  bg: "var(--color-warning-subtle)", icon: AlertCircle },
  stable:   { color: "var(--color-stable)",   bg: "var(--color-success-subtle)", icon: CheckCircle2 },
  pending:  { color: "var(--color-pending)",  bg: "var(--color-info-subtle)",    icon: Clock },
  neutral:  { color: "var(--color-neutral)",  bg: "var(--color-surface-2)",      icon: Minus },
} as const;
```

**Tabs**, **Tooltip** (never the only place for essential info), **Toast** (transient confirmations,
top-right, auto-dismiss except errors which stay until dismissed), **Dialog/Modal** (focus-trapped,
Esc to close unless destructive-confirm), **Drawer** (side panel for detail/edit without losing list
context), **Card**, **Skeleton**, **EmptyState**, **Table** primitives
(see the `data-table` skill for how to assemble them into a list).

---

## 8. Forms — shared conventions (admission, TPA, and all others build on this)

The big forms have their own skills, but **all** forms obey these rules so they feel identical.

- **Library**: `react-hook-form` + a `zod` schema per form. Schema is the single source of validation
  truth (also reusable server-side). No ad-hoc validation in components.
- **Label position**: top-aligned, `--fw-medium`. Never placeholder-as-label (placeholders vanish and
  hurt accessibility). Placeholders show *format hints* only (e.g., `DD/MM/YYYY`).
- **Required**: mark required fields with a red `*` after the label; state once at top: "* Required".
  Prefer marking required over optional when most fields are required.
- **Grouping**: split into labelled `FormSection`s (`patterns/FormSection`) with a short heading. Group
  by real-world chunks (Patient details, Contact, Payer, etc.), not by data-model tables.
- **Layout**: responsive grid; related short fields share a row (e.g., Age + Sex + Blood group). One
  field per row when the value is long or critical. Tab order follows visual order, left→right,
  top→bottom — always test it.
- **Validation timing**: validate a field **on blur**, then **on change** once it has errored (so the
  error clears as they fix it). Validate the whole form on submit. Never validate on first keystroke.
- **Error display**: inline, directly under the field, `danger` text + the field border in `danger`.
  On failed submit, scroll to and focus the first invalid field, and show a summary count if the form
  is long ("3 fields need attention").
- **Autosave / draft**: long forms (admission, TPA) **autosave a draft** (debounced) and show
  "Saved HH:mm". On flaky networks, keep the draft locally and reconcile — a dropped connection must
  never lose a half-typed admission. (See Section 10.)
- **Disabled vs hidden**: don't show fields that don't apply; reveal conditionally (e.g., insurer
  fields appear only when payer = Insurance/TPA). Disable (not hide) a field only when it's
  temporarily unavailable, and explain why.
- **Submit**: primary "Save"/"Admit" button; show loading; disable on submit to prevent double-submit
  (a real, costly bug in registration). Provide "Save & add another" where high-volume entry applies.
- **Keyboard**: Enter submits single-purpose forms; in multi-field forms Enter moves to next logical
  field, Ctrl/Cmd+Enter submits. Document shortcuts in a `?` overlay.

---

## 9. States: loading, empty, error, offline

Every data view defines all four. Never show a blank screen or a raw error.

- **Loading**: skeletons that match the final layout (table rows, card shapes). Spinners only for
  in-button or short actions. Keep already-loaded data visible while refetching (TanStack Query
  `keepPreviousData`).
- **Empty**: `EmptyState` with a one-line explanation and the primary next action ("No patients in
  queue. + Register patient"). Distinguish *empty* from *not-yet-loaded* from *no-search-match*.
- **Error**: human message + a Retry button; never a stack trace. Log the technical detail. For writes,
  preserve the user's input so they can retry without re-typing.
- **Offline / degraded network** (common in Indian facilities): show a persistent, non-blocking banner
  ("Working offline — changes will sync"). Queue writes and reconcile when back online. Reads serve
  from cache and label staleness ("As of 10:42"). Never silently fail a save.

---

## 10. Accessibility (WCAG 2.1 AA, minimum)

Clinical staff include people with low vision, colour-blindness, and RSI. This is not optional.

- **Contrast**: text ≥ 4.5:1, large text/UI ≥ 3:1. The token palette is chosen to pass; if you tint,
  re-check.
- **Never colour alone**: every status/meaning pairs colour with icon + text (Section 7 StatusPill).
- **Keyboard**: every action reachable and operable by keyboard; visible focus ring everywhere
  (`--focus-ring`); logical tab order; no keyboard traps (except intentional modal focus-trap with Esc
  exit).
- **Targets**: ≥ `--tap-min` (≥44px comfortable, ≥48px touch).
- **Semantics**: real `<button>`/`<a>`/`<label>`/`<th scope>`; Radix primitives for menus/dialogs so
  ARIA + roving focus are correct. Associate every input with a `<label htmlFor>`.
- **Announce**: validation errors and async results via `aria-live` polite regions; critical alerts via
  assertive.
- **Motion**: honour `prefers-reduced-motion` — disable transitions/animation.
- **Zoom**: layouts survive 200% browser zoom without loss of content.

---

## 11. India localisation & domain formatting

Use the helpers in `lib/format.ts` — never format inline, so it's consistent and changeable in one
place.

- **Dates**: display & input **`dd/MM/yyyy`** (e.g., `07/03/2026`). Never US `MM/DD`. Time `HH:mm`
  (24-hour) for clinical timestamps. Show date *and* time on every clinical event.
- **Currency**: Indian Rupee with the **Indian digit grouping** (lakh/crore):
  `formatINR(150000)` → `₹1,50,000`. Use `Intl.NumberFormat("en-IN", {style:"currency",currency:"INR",
  maximumFractionDigits:0})`. Show paise only where billing requires.
- **Phone**: 10-digit mobile, displayed `+91 98765 43210`; validate exactly 10 digits (after stripping
  +91/0). Mobile number is a primary patient locator — make it prominent and searchable.
- **Aadhaar**: 12 digits, displayed grouped `1234 5678 9012`, but **masked by default** as
  `XXXX XXXX 9012` (reveal on explicit action, log the reveal). Never store/show full Aadhaar without
  reason. Aadhaar is optional, not required, for registration.
- **ABHA**: 14-digit ABHA number `12-3456-7890-1234` or ABHA address `name@abdm`. Surface ABHA linkage
  in the PatientBanner.
- **PIN code**: 6 digits. **State/UT**: dropdown from the official list (don't free-type).
- **Names**: do **not** force first/middle/last. Use a single "Full name" field plus optional
  honorific (Mr/Mrs/Ms/Dr/Master/Baby of). Support long names and single-word names. Never assume a
  surname exists. Allow Latin and the active script (Devanagari etc.).
- **Age**: capture DOB *or* age; if only age is known (common), store estimated DOB and flag it. Display
  age as `34Y`, `8M`, `12D` for infants — age precision matters clinically.
- **Language**: all user-facing strings via `t("key")`; never hard-code English in JSX. Support runtime
  language switch (top bar). Keep keys stable; translators own the values.

---

## 12. Microcopy & terminology

- Tone: **clear, calm, direct.** Short sentences. No jokes, no exclamation marks, no emoji in clinical
  UI. Be informative without being alarming — but never soften a real warning into vagueness.
- **One term per concept, everywhere** (define new terms in `lib/i18n` glossary, don't synonym-drift):

  | Use | Not |
  |-----|-----|
  | UHID / MRN (pick one and stay) | "patient number", "file no." |
  | Register (OPD) / Admit (IPD) / Discharge | "check-in", "sign up" |
  | Encounter / Visit (pick one) | mixing both |
  | TPA / Payer / Insurer (distinct meanings — keep distinct) | conflating them |
  | Order (investigation/medication) | "request", "prescribe" inconsistently |

- Buttons are **verbs** describing the outcome: "Admit patient", "Submit pre-auth", "Save draft" — not
  "OK"/"Submit"/"Yes".
- Errors say what happened + what to do: "Mobile number must be 10 digits." not "Invalid input."

---

## 13. Icons

`lucide-react` only. Size from `--icon`. Keep a fixed semantic mapping so an icon always means the same
thing (e.g., `AlertTriangle`=critical, `Clock`=pending, `CheckCircle2`=done/stable, `Bed`=ward/bed,
`Pill`=medication, `FlaskConical`=lab). Icons accompany text for actions; icon-only buttons need
`aria-label` and a tooltip.

---

## 14. Definition of done (check before finishing any UI work)

- [ ] Uses tokens only — no inline hex/px/shadow; sizes derive from density vars.
- [ ] Works in all three density modes and in light + dark themes.
- [ ] Loading, empty, error, and (for data) offline states all handled.
- [ ] Keyboard-operable; visible focus; logical tab order; targets ≥ `--tap-min`.
- [ ] Contrast passes AA; no colour-only meaning (status uses StatusPill).
- [ ] All strings via `t()`; dates/currency/phone/IDs via `lib/format.ts`.
- [ ] Clinical-critical data never truncated; units explicit; numbers tabular.
- [ ] Destructive actions confirmed with patient name + UHID; no accidental double-submit.
- [ ] Matches existing components — no new fonts/animation/colours introduced.
- [ ] If it's a table, form, detail/record view, dashboard, or dialog/overlay, the relevant generic
      **skill** (`data-table` / `form` / `detail-view` / `dashboard` / `dialogs-and-overlays`) was read
      and followed.

---

## How this repo is organized (CLAUDE.md vs skills)

- **This `CLAUDE.md`** = the cross-cutting rules that must hold in *every* file (tokens, density,
  primitives, accessibility, India formatting, terminology). It is always in context, so it is kept
  dense and reference-style.
- **`.claude/skills/<component>/SKILL.md`** = the reusable build recipe for one *category* of UI
  component, independent of what data it shows. These load *only when you're building that kind of
  thing*, so they can be detailed without bloating every session. They are deliberately **generic** —
  the same recipe serves every record type (patients, claims, beds, staff, inventory, …); domain
  meaning comes from the config/schema you pass in, not from the skill:
  - `data-table` — any list/table/worklist of records.
  - `form` — any data-entry/edit form (registration, admission, TPA pre-auth, orders, billing, …).
  - `detail-view` — any single-record view (chart, claim, profile, invoice; incl. master-detail & drawers).
  - `dashboard` — any overview/KPI/chart screen.
  - `dialogs-and-overlays` — any modal, drawer, popover, confirmation, or toast.

> Domain *workflows and field lists* (e.g., the TPA pre-auth lifecycle, MLC capture, which fields an
> admission needs) are **feature specs, not component skills.** They belong with the feature, not in
> these reusable recipes. Keep them out of the skills so the skills stay generic.

**Rule of thumb for where something belongs:** if it applies to essentially every UI file → it goes
here in `CLAUDE.md`. If it's the recipe for a *category* of complex component → it's a skill. If it's
the contents/workflow of one specific feature → it's a feature spec, not either of these. When building
a table, form, detail view, dashboard, or overlay, the relevant skill *extends* these rules; it never
overrides Sections 0–13.

---

## Note on this copy (aarogyam monorepo)

This file was copied verbatim from the original single-app project (`hms-ui`). Two things above are
now stale for this repo and should be read with that in mind:

- **Commands**: this is now a pnpm workspace (`ts-workspace`). Use `pnpm --filter ui-core <script>` /
  `pnpm --filter web-portal dev` etc. instead of bare `npm run …` from a single root.
- **Architecture / folder structure (Section 2)**: the `src/app`, `src/components`, `src/features`,
  `src/lib` structure described here now lives at
  `ts-workspace/packages/ui-core/src/**`, not at this repo's root. `ts-workspace/apps/web-portal` is a
  thin shell that consumes `ui-core`'s exports (`AppProviders`, `AppRouter`, pages, etc.) — it should
  not duplicate providers/router/hooks; see `ui-core`'s `src/index.ts` barrel for what's available.

Everything else (design tokens, density system, primitives, safety patterns, forms, states, a11y,
localisation, terminology, icons) applies exactly as written, to every UI file under
`packages/ui-core/src`.
