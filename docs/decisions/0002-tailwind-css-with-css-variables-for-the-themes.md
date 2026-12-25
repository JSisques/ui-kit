# ADR-0002: Tailwind CSS, with CSS variables for the themes

- **Status:** Accepted
- **Date:** 2026-12-25

## Decision

| What | Decision |
|---|---|
| Styles | Tailwind CSS 4 classes. The application compiles them, because `theme.css` tells Tailwind to read the package |
| Theme | The CSS variables of `theme.css`, with the names of shadcn/ui. The application sets the ones it changes |
| Dark theme | The class `dark` on `<html>` |
| One component | `className`, which wins over the classes of the component |

## Context

Compiled CSS would work without Tailwind, but the classes of the application and of the kit would come from two builds, and their order would decide which one wins.

A theme in JavaScript needs a provider and changes after the first render. CSS variables need neither.

## Consequences

- An application without Tailwind CSS 4 cannot use the kit.
- Renaming or removing a variable is a breaking change.
- The colors of the kit reach the contrast of WCAG AA. Those that an application sets are its own responsibility.
