---
name: dialogs-and-overlays
description: Build or modify ANY overlay or transient UI in the product — modals/dialogs, side drawers/sheets, popovers, dropdown menus, confirmation prompts, and toasts/notifications. Use this whenever something appears over the page, a confirmation is needed (especially for destructive or irreversible actions), or transient feedback must be shown. Trigger even if the user just says "a popup", "a modal", "a confirm dialog", "a side panel", "a toast", "ask them to confirm", or "show a notification". Always read this before building it so every overlay, confirmation, and notification looks and behaves identically and safely.
---

# Dialogs & Overlays (generic, reusable)

Overlays interrupt the user, so they must be consistent, accessible, and — for anything destructive —
hard to trigger by accident. Use this recipe for every overlay and every confirmation, whatever the
context. The underlying primitives (Dialog, Drawer, Popover, Toast) live in `components/ui`; this skill
governs **which to use and how to use it well**.

**Read `CLAUDE.md` first** (§6 destructive-action safety, §7 primitives, §10 a11y). Use **Radix UI**
primitives so focus management, ARIA, and keyboard behaviour are correct. Respect the `--z-*` scale.

## Choose the right surface (decision first)

| Surface              | Use when | Don't use for |
|----------------------|----------|---------------|
| **Inline / expand**  | The change belongs in the page flow; no interruption needed. | Anything that needs a hard stop. |
| **Popover / menu**   | Small transient choices/actions anchored to a trigger (row `⋯`, filters, pickers). | Multi-field input; critical decisions. |
| **Drawer / sheet**   | Edit or inspect **while keeping page context visible** — quick-create, record detail, filters panel. | Brief confirmations (overkill). |
| **Modal / dialog**   | A focused, blocking task or a confirmation that must be acknowledged before continuing. | **Long/complex forms** (use a drawer or a page); routine info (use a toast/inline). |
| **Toast**            | Transient, non-blocking feedback after an action. | Errors that need a decision; anything the user must act on. |

Defaults: row/contextual actions → **popover menu**; quick add/edit from a list → **drawer**;
acknowledge-before-continue / destructive confirm → **modal**; "saved"/"sent" feedback → **toast**.
Prefer the least interruptive surface that does the job.

## Modal / dialog
- **Focus-trapped**, returns focus to the trigger on close, **Esc closes** (except destructive
  confirms — see below). Click-outside closes for non-destructive dialogs only.
- Sized to content (sm/md/lg tokens); scroll the body, keep the header + footer pinned.
- **At most one primary action**; secondary is `secondary`/`ghost`. Title states the task; body is
  concise.
- Don't stack modals. If a modal would open another, rethink the flow (use a drawer or a step instead).

## Drawer / sheet
- Slides from the side; the page stays visible behind a light scrim. Ideal for **edit/quick-create**
  (host the `form` skill) and **quick-look detail** (host the `detail-view` skill) without losing list
  context. Esc closes; focus traps inside and returns on close.
- Persist unsaved-changes guarding for forms inside drawers (warn before discarding).

## Popover / dropdown menu
- Anchored, transient, dismiss on outside-click/Esc; roving-focus keyboard nav (Radix). Keep contents
  short. Destructive items are separated and styled `danger`.

## Confirmation dialogs — the safety pattern (CLAUDE.md §6)
For **destructive or irreversible actions** (discharge, cancel order, delete, void claim), the confirm
dialog must:
- **Name the action, the entity by ≥2 identifiers** (e.g., name + ID), and the **consequence** in plain
  language ("This will discharge **Asha Verma · UHID 100482**. This cannot be undone.").
- Use a **`danger`** confirm button whose label is the **specific verb** ("Discharge patient"), never
  "OK"/"Yes".
- **Not auto-focus the destructive button** — default focus goes to Cancel. Esc/outside-click cancels,
  never confirms.
- For especially high-risk actions, require an explicit step (type the ID/word, or check a box) before
  the confirm button enables.
- Show loading on confirm and disable to prevent double-fire; on failure, keep the dialog open with a
  Retry and a clear error.

Routine, reversible actions should **not** use a confirm dialog — prefer an **undo toast** ("Removed. ·
Undo") which is faster and less fatiguing. Reserve confirmations for genuinely consequential actions so
they don't get reflexively dismissed.

## Toasts / notifications
- Transient **success/info** auto-dismiss (~4–6s), top-right, stack with a sane max; **errors persist**
  until dismissed and offer the relevant action/Retry.
- One concise line; include an action only when useful (Undo, View, Retry). Never put critical,
  must-act information *only* in a toast.
- Announce via `aria-live` (polite for success/info, assertive for errors) so they're accessible.

## Z-index & stacking
Use the scale: dropdown `--z-dropdown` < overlay/scrim `--z-overlay` < modal `--z-modal` < toast
`--z-toast` < tooltip `--z-tooltip`. Never hard-code z-index. Avoid overlay-on-overlay; if unavoidable,
the newest sits above and traps focus, and closing it returns focus to the previous layer.

## Accessibility
Radix gives correct roles (`dialog`/`alertdialog`/`menu`), focus trap, and `aria-modal`. Use
`alertdialog` semantics for destructive confirms. Ensure visible focus throughout, Esc/clear exits (no
keyboard traps beyond the intentional modal trap), and **focus always returns to the trigger** on close.
Honour `prefers-reduced-motion` for enter/exit transitions.

## Examples (same patterns, different content)
Cancel-order confirm (alertdialog, danger, type-to-confirm), discharge confirm (name + UHID),
quick-add record (drawer hosting `form`), bed/record quick-look (drawer hosting `detail-view`), filters
panel (drawer/popover), "Claim submitted" (success toast), "Sync failed · Retry" (persistent error
toast), "Removed · Undo" (undo toast instead of a confirm).

## Definition of done (in addition to CLAUDE.md §14)
- [ ] Least-interruptive suitable surface chosen (inline/popover/drawer/modal/toast).
- [ ] Built on Radix primitives; focus trapped and **returned to trigger** on close; Esc/clear exits.
- [ ] Destructive confirms name action + entity (≥2 identifiers) + consequence; `danger` verb button;
      Cancel default-focused; high-risk requires an explicit confirm step; double-fire prevented.
- [ ] Routine reversible actions use an **undo toast**, not a confirm dialog.
- [ ] Toasts: success auto-dismiss, errors persist with action; `aria-live` set; nothing critical
      lives only in a toast.
- [ ] No hard-coded z-index (use `--z-*`); no modal-on-modal; reduced-motion honoured.
- [ ] Strings via `t()`; identifiers/dates via `lib/format.ts`.
