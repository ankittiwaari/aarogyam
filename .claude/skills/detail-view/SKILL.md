---
name: detail-view
description: Build or modify ANY screen that shows the details of a single record — regardless of what it is (a patient chart, a claim, a bed, a staff profile, an invoice, an order, anything). Use this whenever the task is to view/inspect one record's information, a master-detail layout (list beside a detail pane), a record header with actions, related sub-lists on a record, a quick-look drawer, or a tabbed record page. Trigger even if the user just says "a detail page", "a profile", "view a record", "the patient chart", "a record drawer", or "show everything about this X". Always read this before building it so every record view is laid out and behaves consistently.
---

# Detail / Record View (generic, reusable)

Whenever the user opens one record to read or act on it, use this recipe — whatever the record is. The
layout (identity header → actions → tabbed/sectioned body → related lists) and behaviour are identical
across record types; only the content differs.

**Read `CLAUDE.md` first** (§5 shell, §6 identity/safety, §9 states). This skill extends it. Related
sub-lists embed the `data-table` skill; in-place edit uses the `form` skill; overlays follow the
`dialogs-and-overlays` skill.

## Pick the presentation

| Presentation        | Use when |
|---------------------|----------|
| **Full page**       | The record is the user's main focus; lots of content/tabs (e.g., a patient chart). |
| **Detail drawer**   | Quick-look/edit from a list without losing the list context (preferred from worklists). |
| **Master-detail**   | Users move through many records fast (list pane left, detail right) — triage workflows. |

Default to a **drawer from a list** for quick inspection, a **full page** for deep work, and
**master-detail** when rapid record-to-record movement is the job. Keep the choice consistent for a
given record type across the app.

## Anatomy

```
┌─ Record header (identity zone) ─────────────────── [primary action] [⋯] ─┐
│ Title/name · key identifiers · status (StatusPill) · critical flags       │  sticky
├─ Tabs / section nav ──────────────────────────────────────────────────────
│ Overview │ Related-A │ Related-B │ History │ Documents                      │
├─ Body ─────────────────────────────────────────────────────────────────────
│ Key facts (definition list)         │ Related list / timeline / panels      │
└──────────────────────────────────────────────────────────────────────────┘
```

### Record header (identity zone) — always present
- The record's **title + ≥2 stable identifiers + status (`StatusPill`)** so it's unmistakable which
  record this is (CLAUDE.md §6). For patient records this is the **PatientBanner** and must show
  allergies + alert chips and never scroll away.
- **At most one primary action** on the right; everything else in an overflow (`⋯`) menu. Destructive
  actions are separated and styled `danger`, and use the confirmation pattern (name the entity by ≥2
  identifiers) from `dialogs-and-overlays`.
- Breadcrumb / back affordance so users can return to the list without losing its filter state.

### Body: read-first, scannable
- Present facts as **definition lists / key-value pairs** (label muted, value `--color-text`,
  `tabular-nums` for numbers, units explicit). Group into cards/sections by real-world meaning.
- **Never truncate decision-critical data**; non-critical long text may truncate with a tooltip.
- Use **tabs or anchored sections** for distinct facets (overview, related records, history,
  documents). Keep the tab set stable across records of the same type; remember the last-opened tab per
  user where helpful. Deep-link tabs in the URL.
- **Related sub-lists** (orders, results, line-items, notes) embed the `data-table` skill at appropriate
  density; they get their own loading/empty/error states (a failing sub-list must not blank the page).
- **Timelines/activity logs** are append-only, newest-first or oldest-first per workflow, with
  timestamp (`dd/MM/yyyy HH:mm`) + actor on each entry.

## Read vs edit
Choose one model per record type and keep it consistent:
- **Inline edit**: click a field/section to edit in place (good for light, frequent edits). Show a clear
  affordance, save/cancel per field or section, optimistic update with rollback on error.
- **Edit mode toggle**: an "Edit" action turns the view into the `form` (or routes to it).
- **Edit in a drawer**: open the relevant `form` in a side drawer so the record stays visible.

Whichever model, the underlying editor is the `form` skill (same schema/validation/autosave) — don't
build a parallel editor.

## Actions
- Record-level actions live in the header; contextual actions live on the relevant section/related-row.
- Reflect the result immediately (optimistic where safe; otherwise show progress) and surface failures
  with Retry, preserving any input.

## States, print & export
- Every region defines **loading (skeleton matching layout), empty, error (Retry), offline (stale "As
  of HH:mm")** independently (CLAUDE.md §9). Render progressively — don't block first paint on the
  slowest related list.
- Where records are printed/exported (summaries, claim sheets), provide a clean print/export affordance;
  keep identifiers and units intact in the output.

## Master-detail specifics
- The list pane reuses `data-table`; selecting a row loads the detail pane (keep previous detail visible
  while the next loads — no flicker). Keyboard ↑/↓ moves between records. The selected row is clearly
  marked. The URL reflects the selected record so it's shareable and survives refresh.

## Accessibility
Header is a landmark with the record title as `<h1>`; tabs use proper tab/tabpanel roles (Radix);
related lists keep table semantics; everything keyboard-reachable with visible focus; focus moves
sensibly when a drawer opens and **returns to the trigger when it closes**.

## Examples (same recipe, different content)
Patient chart (full page), claim/TPA detail (page or drawer with status timeline), bed detail (drawer),
staff profile (page), invoice (page with line-item table + print) — all are this view with different
header identifiers, tabs, and related lists.

## Definition of done (in addition to CLAUDE.md §14)
- [ ] Correct presentation chosen (drawer / full page / master-detail) and consistent for the type.
- [ ] Identity header with ≥2 identifiers + status; PatientBanner for patient records (flags shown).
- [ ] At most one primary action; destructive actions confirmed by ≥2 identifiers.
- [ ] Facts as labelled key-values, units explicit, critical data not truncated; tabs deep-linked.
- [ ] Related sub-lists reuse `data-table`; editing reuses `form`; overlays reuse dialogs/overlays.
- [ ] Per-region loading/empty/error/offline; progressive render; focus returns on drawer close.
- [ ] Numbers `tabular-nums`; dates/currency via `lib/format.ts`; strings via `t()`.
