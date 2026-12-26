# ADR-0007: react-day-picker for the calendar

- **Status:** Accepted
- **Date:** 2026-12-26

## Decision

The calendar of `DateRangePicker` is the one of [react-day-picker](https://daypicker.dev). It is a dependency that no prop shows: the application gives days as `YYYY-MM-DD` and a language such as `es`.

The names of days and months come from `Intl`, and not from the locales of date-fns that react-day-picker takes.

## Context

Base UI has the popover but no calendar. The grid of days, its keyboard and its ARIA attributes are what [ADR-0003](0003-base-ui-for-the-behavior.md) leaves to a library.

- **A calendar of our own:** no dependency, but the kit has to maintain the keyboard and the focus between months.
- **The locales of date-fns:** the application would have to install date-fns and import one for each language.
- **`Date` objects as value:** they have a time and a time zone, so a day can become the one before when it is sent to a server.

## Consequences

- react-day-picker brings date-fns to the applications that use the component.
- The kit has the list of regions where the week starts on Saturday or Sunday, because Firefox does not tell it.
