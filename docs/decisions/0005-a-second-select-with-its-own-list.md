# ADR-0005: A second select, with its own list

- **Status:** Accepted
- **Date:** 2026-12-26

## Decision

The kit has two components to choose one option of a list:

| Component | List | When |
|---|---|---|
| `Select` | The one of the system, over a native `<select>` | By default: it works with `form.register`, and a phone shows its own picker |
| `SelectMenu` | The one of the kit, over the `Select` of Base UI | When the look of the list matters. It goes in a `Controller` of react-hook-form |

`SelectMenu` is added ahead of need, as [ADR-0004](0004-a-closed-list-of-components-ahead-of-need.md) asks a new decision for.

## Context

The system draws the list of a native `<select>`. On macOS it opens a few pixels to the left of the control, and in Safari no CSS changes its position or its look.

- **Replace `Select`:** one component less, but the phone loses its picker, `form.register` stops working, and it is a breaking change.
- **`appearance: base-select`:** it styles the native list, but Safari does not support it.

## Consequences

- An application has to choose between two components that look the same while they are closed.
- `SelectMenu` shows the same list on a phone, where the native picker is easier to use.
