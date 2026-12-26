# ADR-0007: Avatar ahead of need

- **Status:** Accepted
- **Date:** 2026-12-26

## Decision

The kit adds `Avatar` and `AvatarGroup` before an application needs them, as [ADR-0004](0004-a-closed-list-of-components-ahead-of-need.md) asks a new decision for.

## Context

ADR-0004 leaves `Avatar` waiting for a real case, and none is recorded. An application that shows people needs the picture, what to show when it fails, and one name for a screen reader. In a group, it also needs the overlap, the border and the count.

- **Wait for an application:** it would write those parts first, and the kit would take them later.
- **Only `Avatar`:** each application would repeat the group.

## Consequences

- The first application that uses them can need a breaking change.
- The other components that ADR-0004 leaves waiting still wait.
