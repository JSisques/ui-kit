# ADR-0003: Base UI for the behavior

- **Status:** Accepted
- **Date:** 2026-12-25

## Decision

[Base UI](https://base-ui.com) gives the behavior of the components that need it, such as the focus and the keyboard of a dialog, or the link between an input and its error. The kit adds the styles. It is a dependency, not a peer: the application does not need to know about it.

## Context

Writing the focus, the keyboard and the ARIA attributes by hand is where components like these usually fail. Base UI ships no styles, and comes from the teams of Radix, Floating UI and Material UI.

## Consequences

- The props of `Button`, `Input` and the parts of `Dialog` include those of Base UI, such as `render`. A major version of Base UI can be a breaking change here.
