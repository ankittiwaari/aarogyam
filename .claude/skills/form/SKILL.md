---
name: form
description: Build or modify ANY data-entry or data-edit form in the product — regardless of what it captures (registration, admission, insurance/TPA pre-auth, lab/medication order, discharge summary, billing, referral, settings, anything). Use this whenever the task involves capturing or editing fields, validation, multi-section or multi-step input, conditional fields, autosave, or create/edit flows. Trigger even if the user just says "a form", "an intake form", "an entry screen", "let them fill in X", or "edit the Y". Always read this before building it so every form in the product validates, lays out, autosaves, and submits identically.
---

# Form (generic, reusable)

Forms are how records are created and changed, often under time pressure. **Build every form with this
recipe**, whatever it captures — the mechanics (layout, validation, autosave, submit) are identical for
a 3-field settings form and a 60-field admission form. Only the *fields and validation rules* differ,
and those come from a schema you pass in.

> The *fields, options, and domain workflow* (e.g., which fields an admission needs, the TPA pre-auth
> lifecycle, MLC capture) are **feature specs, not part of this generic skill.** This skill makes any
> form behave consistently; it does not define any one form's contents.

**Read `CLAUDE.md` first** (§6 safety, §8 form conventions, §11 India formatting). This skill extends
it. Use **`react-hook-form` + a `zod` schema** as the single validation source (reusable server-side).

## Choose the layout: single-page sectioned vs wizard

Default to a **single-page form with labelled `FormSection`s** (and a sticky section-nav for long
forms). It's faster for repeat/expert users because nothing is hidden behind steps. Use a **multi-step
wizard only when** any of these hold:
- The flow is genuinely sequential and later steps depend on earlier answers.
- It's used rarely by non-expert users who benefit from guided chunks.
- A single section would otherwise be overwhelming even after grouping.

High-volume operational forms (anything reception/desk staff repeat all day) → single-page sectioned,
`compact` density. Don't add wizard steps to a form people fill dozens of times a day.

Either way, a persistent footer shows the autosave stamp ("Saved HH:mm"), a validation summary, and the
primary submit button.

## Layout & fields (CLAUDE.md §8 in brief)
- **Labels** top-aligned, `--fw-medium`. Never placeholder-as-label; placeholders show *format hints*
  only (e.g., `DD/MM/YYYY`).
- **Required** marked with red `*`; state "* Required" once at top. Prefer marking required when most
  fields are required.
- **Group** into real-world chunks (identity, contact, payer…), not data-model tables. Order sections so
  a half-finished draft still has the most important parts (identity before money).
- **Field rows**: related short fields share a row; long/critical fields get their own row. **Tab order
  follows visual order** (left→right, top→bottom) — always test it.

## Validation
- Validate a field **on blur**, then **on change once it has errored** (so the error clears as they
  fix). Validate the whole form on submit. Never validate on first keystroke.
- **Errors inline**, directly under the field, `danger` text + `danger` border. On failed submit,
  **scroll to and focus the first invalid field** and show a summary count for long forms
  ("3 fields need attention").
- Encode all rules in the `zod` schema — field formats (use the shared validators for phone/PIN/IDs from
  `lib/format.ts`), cross-field rules (e.g., "exactly one of A or B"), and conditional requirements
  ("if X is set, Y is required"). No ad-hoc validation in components.

## Conditional & dependent fields
- **Reveal, don't disable**, fields that don't apply (e.g., insurer fields appear only when a payer
  type is selected). Use `watch`/dependent rendering. Disable (not hide) a field only when it's
  temporarily unavailable, and explain why.
- **Derived/auto-filled values** (totals, computed dates) update live and are read-only; show how
  they're derived.
- **Repeatable groups** (allergies, line-items, attachments) use a field array with add/remove and
  per-row validation; keep each row's controls ≥ `--tap-min`.

## Create vs edit modes
- One form component serves both. In **edit** mode, prefill from the record and show a **read-only view
  variant** for fields that can't change. Track dirty state; warn on navigate-away with unsaved changes.
- Where the workflow is "find an existing record first" (to avoid duplicates), run that search before
  showing a blank create form, and prefill from the match.

## Autosave & resilience (Indian connectivity reality)
- Long forms **autosave a draft** (debounced) to local + server; show "Saved HH:mm". A dropped network
  mid-entry must never lose typed data — reconcile on reconnect (CLAUDE.md §9).
- On submit failure, **preserve all input** and offer Retry. Short forms may skip autosave but must
  still preserve input on error.

## Submit
- Primary button is a **verb describing the outcome** ("Admit patient", "Submit pre-auth", "Save").
  Show loading; **disable during the request to prevent double-submit** (a real, costly bug in
  high-volume entry).
- Offer **"Save & add another"** where back-to-back entry happens. On success, confirm with the key
  identifiers (e.g., name + ID) and route appropriately.

## File uploads (when present)
Show type, validate file type/size, allow camera-scan where useful, and **tolerate slow/queued uploads
with retry** — never block the whole form on an upload (CLAUDE.md §9).

## Keyboard & speed
Logical tab order; Enter advances to the next logical field in multi-field forms (and submits
single-purpose forms); Ctrl/Cmd+Enter submits. Date fields are typeable (`dd/MM/yyyy`), not click-only.
Provide a `?` shortcut overlay for heavy-entry forms.

## Skeleton shape (pass a schema + sections; reuse everywhere)

```tsx
function RecordForm<T>({ schema, defaultValues, sections, onSubmit, mode }: FormConfig<T>) {
  const form = useForm<T>({ resolver: zodResolver(schema), defaultValues, mode: "onTouched" });
  // autosave draft (debounced), dirty-guard on navigate, focus-first-error on invalid submit…
  return (
    <FormProvider {...form}>
      <FormLayout sticky={<SubmitFooter form={form} mode={mode} />}>
        {sections.map((s) => (
          <FormSection key={s.id} title={s.title}>
            {s.fields.map((f) => <Field key={f.name} {...f} />)}  {/* Field reads RHF + renders ui/* */}
          </FormSection>
        ))}
      </FormLayout>
    </FormProvider>
  );
}
```

Building forms as `<RecordForm schema={…} sections={…}/>` driven by a schema + a section/field config
is the intended pattern — not a hand-built form per screen. The `Field` component maps each field type
to the right `components/ui` primitive so inputs are uniform across all forms.

## Examples (same recipe, different schema)
Registration, IPD admission, TPA pre-auth, lab/medication order, discharge summary, invoice/billing,
referral, user settings — all are this form with a different `zod` schema and section config.

## Definition of done (in addition to CLAUDE.md §14)
- [ ] Built from the shared form component + a `zod` schema; no bespoke form reinvented.
- [ ] Correct layout chosen (single-page sectioned by default; wizard only when justified).
- [ ] Validation on blur→change-after-error→submit; first invalid field focused; summary for long forms.
- [ ] Conditional fields reveal/hide; derived fields read-only; repeatable groups validate per row.
- [ ] Autosave + no data loss on disconnect; input preserved on submit failure.
- [ ] Submit disabled during request (no double-submit); success confirms with key identifiers.
- [ ] All formatting (date/phone/ID/₹) via `lib/format.ts`; all labels/strings via `t()`.
