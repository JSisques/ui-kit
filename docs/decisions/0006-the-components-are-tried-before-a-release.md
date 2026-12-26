# ADR-0006: The components are tried before a release

- **Status:** Accepted
- **Date:** 2026-12-26

## Decision

The components of the closed list are tried in an application before the release that has them, and not batch by batch. A component can be in `main` without having been tried.

This amends [ADR-0004](0004-a-closed-list-of-components-ahead-of-need.md), which asked to try batch 1 before batch 2 started. Its list does not change.

## Context

All the batches were written together, so the order of ADR-0004 was not followed. What it protects against is a component that does not fit a real case, and that costs little until it is published: after a release, changing its props is a breaking change.

## Consequences

- The release that has the list waits for an application, and so does any fix that is in `main` with it.
- Whoever merges the release pull request checks that the components were tried. Nothing does it automatically.
