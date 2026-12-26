# Remaining components of ui-kit

Issues 6 and 9 to 20, with one pull request for each issue. The specification of each one is its issue on GitHub: `gh issue view N`.

## Specs

- S1: "Haz todas las issues que nos quedan una pr por cada issue"
- S2: The acceptance criteria of each issue, verbatim on GitHub, and `docs/operations/development.md` ("Add a component")
- S3: ADR-0004: "batch 1 is tried in an application before batch 2 starts"

## Tasks

Inline, each branch on top of the previous one (they share README, `src/index.ts` and `feature_request.yml`). Merge in this order.

- [x] T1 #6 success and warning colors
- [x] T2 #9 Checkbox
- [x] T3 #10 Table
- [x] T4 #11 Toast
- [x] T5 #12 AlertDialog
- [x] T6 #13 Alert
- [x] T7 #14 Badge
- [x] T8 #15 Spinner and Button loading
- [x] T9 #16 Skeleton
- [x] T10 #17 Empty
- [x] T11 #18 DropdownMenu
- [x] T12 #19 Tabs
- [x] T13 #20 DataTable. "It replaces the table of one real list before it is released" cannot be met in this repository

## Log

- L1 (user, verbatim): "Haz todas las issues que nos quedan una pr por cada issue"
- L2 (decision): the request covers batches 2 and 3, so their pull requests are opened, but not merged: S3 is a decision of the user at merge time.
- L3 (progress): committed #6, #10, #12 and #9, in this order: `feat/success-warning-colors`, `feat/table`, `feat/alert-dialog`, `feat/checkbox`. `pnpm check` passes in each.
- L4 (decision): T4, T6 to T12 are written in parallel by component folder. The parent adds the exports, the README, the issue template and the branches.
- L5 (evidence): PRs #27 (#6), #28 (#10), #29 (#12), #30 (#9), #31 (#11), #32 (#13), #33 (#14), #34 (#15), #35 (#16), #36 (#17), #37 (#18), #38 (#19), #39 (#20), a stack to merge in this order. `pnpm check` passes with 135 tests at the top. Checked by hand in Chromium. Native review: assessed medium, not due (under_budget).
- L6 (open): #39 does not close #20, which asks to replace a real list. Merging batches 2 and 3 waits for the user (S3).
- L7 (evidence): independent verification passes on the shared code (59 cases, main vs HEAD). It found that DataTable lost its rows and pages when another page fails: fixed in #39 with tests, 137 pass. Open and low: a query with `enabled: false` announces that it loads; the cross of a destructive toast is hidden from a screen reader until the focus is on the toasts.
- L8 (user, verbatim): "cambia ambos si", to a clearer Skeleton and a vivid amber for `warning`. Done in #27, #32, #33 and #35, and merged up the stack. 136 tests pass.
- L9 (user, verbatim): "Una cosa, esto esta desalineado", about the open list of `Select`, which macOS draws. The user chose "Lista propia del kit, en otro componente (recomendado)": issue #46, `SelectMenu`, branch `feat/select-menu`, on top of #39. ADR-0005. 144 tests pass.
- L10 (evidence): the verification of #47 found that `defaultValue` did not compile, that a form without default values did not control it, and that opening the list called `onBlur`. Fixed with tests, 149 pass.
- L11 (evidence): the recheck found that options were no longer checked against the type of the value, and that an empty option failed with a default value. Fixed with tests, 149 pass.
- L12 (user, verbatim): "He mergeado todas menos la release de momento se queda sin publicar". `main` is the same as the top of the stack, and its CI passes. This replaces L6.
- L13 (user, verbatim): "Haz todo lo que queda pendiente". ADR-0006 moves the trial from each batch to the release. #20 is open again, until `DataTable` replaces a real list.
