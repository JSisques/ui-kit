# ADR-0001: One package of components, connected to react-kit

- **Status:** Accepted, amended by [ADR-0004](0004-a-closed-list-of-components-ahead-of-need.md)
- **Date:** 2026-12-25

## Decision

| What | Decision |
|---|---|
| Purpose | The components with styles that several applications repeat |
| Relation to react-kit | `ui-kit` depends on [`@jsisques/react-kit`](https://github.com/JSisques/react-kit), never the other way round. Today it only imports its types |
| New components | Only when an application needs one, and another would repeat it. [ADR-0004](0004-a-closed-list-of-components-ahead-of-need.md) amends this with a closed list of exceptions |
| Texts | None. The application gives them as props |
| Not in the kit | Components of one product, and logic without markup |

## Context

[ADR-0018 of react-kit](https://github.com/JSisques/react-kit/blob/main/docs/decisions/0018-the-ui-components-live-in-their-own-package.md) compares a package with copying the components into each project. A package was chosen because a bug is then fixed once.

`@sisques-labs/react-kit`, the kit that came before, had dozens of components, some of them for one product, and the application it was extracted from never adopted it.

## Consequences

- A breaking change reaches every application that updates.
- Texts are required props, so an application with many lists should wrap `Pagination` with its own.
