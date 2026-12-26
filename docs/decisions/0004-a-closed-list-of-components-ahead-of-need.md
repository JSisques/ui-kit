# ADR-0004: A closed list of components ahead of need

- **Status:** Accepted, amended by [ADR-0006](0006-the-components-are-tried-before-a-release.md)
- **Date:** 2026-12-26

## Decision

The kit adds these components before an application needs them. They come from [shadcn/ui](https://ui.shadcn.com/docs/components):

| Batch | Components |
|---|---|
| 1. Forms and lists | `Textarea`, `Select`, `Checkbox`, `Table`, `Toast`, `AlertDialog` |
| 2. States | `Alert`, `Badge`, `Spinner`, `Skeleton`, `Empty` |
| 3. Navigation and actions | `DropdownMenu`, `Tabs` |
| After batch 2 | `DataTable`, built with the ones above |

The list is closed, and batch 1 is tried in an application before batch 2 starts. [ADR-0006](0006-the-components-are-tried-before-a-release.md) amends when they are tried.

This amends [ADR-0001](0001-one-package-of-components-connected-to-react-kit.md), which only admitted a component that an application needs and another would repeat. Its rule still holds for everything that is not in the list:

- **Wait for a real case:** `Tooltip`, `Popover`, `Switch`, `RadioGroup`, `Combobox`, `Sheet`, `Breadcrumb`, `Avatar`, `DatePicker`, `Chart`, `Command` and `Carousel`.
- **Out of the kit:** `Sidebar`, which each application shapes in its own way, and the components for chats and AI.

## Context

No application repeats these components today, but nearly every management application ends up needing them. Starting one without them means writing them again.

The opposite also fails: ADR-0001 tells how the previous kit had dozens of components, and the application it was extracted from never adopted it. That is why the list is closed, and why an application tries the first batch.

- **Keep ADR-0001 as it is:** each application would write the component first, and the kit would take it later.
- **Copy all of shadcn/ui:** every component has to be maintained, and a breaking change reaches every application.

## Consequences

- The kit maintains components that maybe no application uses.
- Their props are decided without a real case, so the first application that uses one can need a breaking change.
- Batch 2 waits for an application, even when its components are easy to write.
- Another component ahead of need takes a new ADR.
