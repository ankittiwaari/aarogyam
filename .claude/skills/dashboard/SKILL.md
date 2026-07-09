---
name: dashboard
description: Build or modify ANY dashboard, overview, summary, or at-a-glance screen in the product — operational, clinical, administrative, or otherwise. Use this whenever the task involves KPI cards, metrics, charts, a "home"/overview screen, a control-room or wall display, or any screen whose job is to show status at a glance and let users drill in. Trigger even if the user just says "dashboard", "overview page", "stats screen", "KPIs", "metrics", or "summary view". Always read this before building it so every dashboard is glanceable, drillable, and consistent.
---

# Dashboard (generic, reusable)

A dashboard's only job is **status at a glance, then a fast path to act**. It is not decoration. Use
this recipe for every overview screen, whatever the audience — build the metrics that drive decisions,
make a bad number *look* bad, and let every tile drill into the underlying records.

**Read `CLAUDE.md` first** (§6 colour/safety rules, §9 states, §11 formatting). This skill extends it.
Charts use **Recharts**; numbers use `tabular-nums` and `lib/format.ts`. Tiles drill into the
`data-table` skill; data is fetched with TanStack Query.

## Pick the audience first

Dashboards are **role/context-specific** — there is no useful "one dashboard for everyone". Before
building, identify *who* uses it and *the single question it must answer at a glance*. If that's
unclear, ask. The layout and tile choices follow from the answer; the mechanics below don't change.

## Layout: inverted pyramid

- Most decision-critical, time-sensitive info **top-left** (reading order); least-urgent bottom. Don't
  scatter by aesthetics.
- A responsive **grid** of tiles: KPI tiles in a top band, charts/related lists below. Tiles reflow at
  the 1366-wide minimum; large wall displays go full-bleed with bigger tiles (`spacious` density,
  often the dark theme for dim rooms).
- **PageHeader** with the title, a **time-range control** where relevant (Today / This week / Custom —
  default to the most operationally useful range), and an "updated HH:mm" stamp.
- Keep it to **one screen of priorities**. If it needs endless scrolling, it's two dashboards.

## KPI cards (the core tile)

Build once as a reusable `patterns/KpiCard`; configure per metric. Each card =
**big number + label + context**:
- **Value** large, `tabular-nums`, with an explicit **unit** (`min`, `%`, `₹`, count). Currency in
  Indian grouping (`₹4,20,000`).
- **Label** concise; optional sublabel ("vs yesterday").
- **Trend** (▲/▼ + delta) where a comparison is meaningful — coloured by whether the movement is
  *good*, not merely up/down (rising wait time is bad/red even though it's "up").
- **Status**: a threshold-driven `StatusPill`/accent so an out-of-range value is obviously
  critical/caution — **with icon + text, never colour alone** (CLAUDE.md §6).
- **Clickable**: the whole card drills into the filtered `data-table` view it summarises (e.g.,
  "8 critical" → that list filtered to critical). Make this the default interaction.

## Charts (Recharts)
- Use the **simplest chart that conveys the comparison**: trend → line; composition → stacked bar;
  category compare → bar. Avoid pie charts beyond ~4 slices; avoid dual-axis tricks, 3D, and chartjunk
  (matches CLAUDE.md's "no novelty" stance).
- **Accessibility & colour**: label series directly or with a clear legend; don't rely on colour alone
  to distinguish series (ensure AA contrast); provide a "view as table"/summary so data isn't trapped
  in pixels.
- Always show **axis units and the time range**; format ticks via `lib/format.ts` (₹ Indian grouping,
  `dd/MM`). Handle empty ("No data for this range") and loading (skeleton) per CLAUDE.md §9. Keep chart
  palettes within the token set — no new per-chart colours.

## Data, refresh & states
- Fetch via **TanStack Query**; operational/live dashboards **poll** on a sensible interval, show a
  non-jarring "updated HH:mm", and keep previous data while refetching (no flicker/blank).
- Every tile defines **loading (skeleton), empty, error (Retry), and offline (stale "As of HH:mm")**
  independently — a failing widget must never blank the whole dashboard.
- Don't block first paint on the slowest widget; render tiles progressively as data arrives.

## Accessibility & performance
- Cards and charts are keyboard-reachable; drill-down works via keyboard; visible focus.
- Announce significant threshold changes politely via `aria-live` where appropriate (avoid alarm spam).
- Prefer **server-side aggregates**; don't recompute heavy client-side aggregations on every poll;
  memoise derived series.

## Examples (same recipe, different tiles)
An operational/queue dashboard (waiting count, wait times, throughput), a clinical census dashboard
(occupancy, unstable-patient count, open alerts — large high-contrast wall display), an administrative
dashboard (occupancy %, admissions vs discharges, ALOS, revenue ₹, pending approvals) — all are this
recipe with different KPI configs, charts, and drill targets.

## Definition of done (in addition to CLAUDE.md §14)
- [ ] Audience identified; content answers that audience's one primary question.
- [ ] Inverted-pyramid layout; most-urgent tiles top-left; ~one screen of priorities.
- [ ] KPI cards built from the shared `KpiCard`; value + unit + (meaningful) trend + threshold status;
      out-of-range looks bad with icon + text, not colour alone.
- [ ] Every tile drills into its filtered `data-table` view.
- [ ] Charts are the simplest fit, AA-accessible, labelled with units/range, token colours only.
- [ ] Per-tile loading/empty/error/offline; progressive render; no flicker on poll.
- [ ] Numbers `tabular-nums`; ₹ Indian grouping; dates `dd/MM`; strings via `t()`.
- [ ] Large-display variant works as a high-contrast (dark) `spacious` layout.
