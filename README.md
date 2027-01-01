# @jsisques/ui-kit

[![ci](https://github.com/JSisques/ui-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/JSisques/ui-kit/actions/workflows/ci.yml)
[![license](https://img.shields.io/github/license/JSisques/ui-kit)](LICENSE)

React components with themes, connected to the hooks of [`@jsisques/react-kit`](https://github.com/JSisques/react-kit). A project changes how they look with CSS variables, and gets their fixes by updating the package.

> **Status:** `0.x`. A minor release can break the API, and the [changelog](CHANGELOG.md) says when.

## Install

The application needs React 19, Tailwind CSS 4.1 or later, and [`@jsisques/react-kit`](https://github.com/JSisques/react-kit#readme) with its peers.

```sh
pnpm add @jsisques/ui-kit @jsisques/react-kit @jsisques/ddd-kit tailwindcss
```

```css
/* The main style sheet of the application */
@import 'tailwindcss';
@import '@jsisques/ui-kit/theme.css';
```

## Theme

Set the variables that change after the import:

```css
:root {
  --primary: oklch(0.45 0.12 155);
  --radius: 1rem;
}

.dark {
  --primary: oklch(0.75 0.12 155);
  --primary-foreground: oklch(0.145 0 0);
}
```

- All the variables are in [`src/theme.css`](src/theme.css). They are also Tailwind colors, such as `bg-primary`.
- A color with a `-foreground` pair is a background, and the pair is its text. Change both if the contrast is lost.
- `destructive` and `success` can also be the color of a text on `background` and `card`. `warning` cannot: on a light page it has too little contrast.
- A variable set in `:root` also changes the dark theme, unless `.dark` sets it too.
- The dark theme applies when `<html>` has the class `dark`. Put it there and not on an inner element: dialogs are rendered at the end of `<body>`.
- `className` changes one component, and wins over its own classes.

## Components

| Component | What it does |
|---|---|
| `Button` | Variants `primary`, `secondary`, `outline`, `ghost` and `destructive`; sizes `sm`, `md` and `icon`. The one that sends a form needs `type="submit"`. With `loading` it shows a spinner and cannot be pressed |
| `buttonVariants` | The classes of a button, for a link: `<a className={buttonVariants({ variant: 'outline' })}>` |
| `Input` | A text input |
| `Select` | Chooses one option of a list, with the native picker of the browser. Its children are the `<option>` |
| `SelectMenu` | Chooses one option of a list with the look of the kit. It goes in a `Controller` of react-hook-form |
| `DateRangePicker` | Chooses a range of dates in a calendar, with the shortcuts of the application. It goes in a `Controller` of react-hook-form |
| `Textarea` | A text input with several lines. `rows` sets its height |
| `Checkbox` | Chooses yes or no, over the native one of the browser |
| `Field` | Joins a control with its label, description and error. `orientation="horizontal"` puts the label at the side of a `Checkbox` |
| `Card`, `CardTitle`, `CardDescription` | A box with a border |
| `Dialog` and its parts | A modal window, which closes with Escape and gives the focus back |
| `AlertDialog` and its parts | A modal window that needs an answer, such as confirming a deletion. A click outside does not close it, and Escape does |
| `Sheet` and its parts | A panel at the right side, which fills a narrow screen. With `modal={false}` the page behind can still be used |
| `ToastProvider`, `useToast` | Short messages that close by themselves, with an optional action. Variants `neutral`, `success`, `warning` and `destructive`: the text has to say it too |
| `DropdownMenu` and its parts | A menu of actions and links, such as those of a row or of the user. An item can be `destructive` |
| `Navbar` | The header of an application: its name, its links and its actions. Under 768 px, the links and the actions are in a menu |
| `NavbarLink`, `NavbarAction` | A link of the navbar, and a `Button` of it. Both close the menu |
| `Tabs`, `TabsList`, `Tab`, `TabsPanel` | Splits a page in sections. With `value` and `onValueChange`, an application can keep the tab in the URL. Sections with their own page are links, not tabs |
| `Alert` | A message that stays in the page, with room for an action. Variants `neutral`, `success`, `warning` and `destructive`: the text has to say it too. Give it `role="alert"` or `role="status"` if it appears later, so a screen reader announces it |
| `Avatar` | The picture of a person, and a fallback while it loads, when it fails or when there is none. Sizes `sm`, `md` and `lg` |
| `AvatarGroup` | Several avatars, one over the other, with one size. With `max` it shows how many are left out |
| `Badge` | A short status. Variants `primary`, `secondary`, `outline`, `success`, `warning` and `destructive` |
| `badgeVariants` | The classes of a badge, for a link |
| `Spinner` | Says that something is running. `label` is what a screen reader says |
| `Skeleton` | The place of what is loading, with the size of its `className`. A screen reader ignores it, so its container has to tell that it is loading |
| `Empty` | What a list shows without results, in a page, in a `Card` or in a cell of a table: a title, and optionally a description, an icon and an action |
| `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableHead`, `TableCell` | A native table. When it is too wide it scrolls inside its own container, so give it a name with `aria-label` |
| `Pagination` | Moves a list of `react-kit` to the previous and next page, and to a page by its number |
| `SortableHead` | The header of a column that sorts a list of `react-kit` |
| `DataTable` | A list of `react-kit`: a `Table` with its columns that sort, its pages, and what to show while it loads, when it fails and when it is empty |
| `cn` | Joins classes. When two set the same property, the last one wins |

The kit has no texts of its own: the application gives them, in its language.

### Forms

```tsx
import { setServerErrors } from '@jsisques/react-kit/forms';
import { Button, Checkbox, Field, Input, useToast } from '@jsisques/ui-kit';

const showToast = useToast();
const form = useForm<NewOrder>();
const { errors } = form.formState;
const { mutate, isPending } = useMutation({
  mutationFn: (order: NewOrder) => placeOrder.execute(order),
  onError: (error) =>
    setServerErrors(form, error) || showToast({ title: 'The order was not sent', description: error.message, variant: 'destructive' }),
});

<form onSubmit={form.handleSubmit((order) => mutate(order))}>
  <Field label="Email" description="We send the receipt here" error={errors.email?.message}>
    <Input type="email" {...form.register('email', { required: 'Write your email' })} />
  </Field>
  <Field label="Send me the news" orientation="horizontal">
    <Checkbox {...form.register('news')} />
  </Field>
  <Button type="submit" loading={isPending}>Send</Button>
</form>;
```

The system draws the list of a `Select`. For one with the look of the kit, use `SelectMenu`, which takes the `field` of a `Controller`:

```tsx
<Field label="Status" error={errors.status?.message}>
  <Controller
    name="status"
    control={form.control}
    rules={{ required: 'Choose a status' }}
    render={({ field }) => (
      <SelectMenu
        {...field}
        placeholder="Choose one"
        options={[
          { value: 'open', label: 'Open' },
          { value: 'closed', label: 'Closed' },
        ]}
      />
    )}
  />
</Field>
```

`Select` is the one by default: it works with `form.register`, and a phone shows its own picker.

### Dates

A `DateRangePicker` gives the first and the last day, both included, as `YYYY-MM-DD`:

```tsx
import { DateRangePicker, type IDateRange } from '@jsisques/ui-kit';

const [range, setRange] = useState<IDateRange | null>(null);

<Field label="Dates">
  <DateRangePicker
    value={range}
    onChange={setRange}
    locale="en-GB"
    placeholder="Choose the dates"
    min="2020-01-01"
    max="2026-12-31"
    shortcuts={[{ label: 'Last year', range: { start: '2025-01-01', end: '2025-12-31' } }]}
    labels={{
      calendar: 'Choose the dates',
      previous: 'Previous month',
      next: 'Next month',
      month: 'Month',
      year: 'Year',
      start: 'first day',
      end: 'last day',
    }}
  />
</Field>;
```

- `locale` sets the names of the days and months, and the first day of the week. With a region, such as `en-GB`, it is the one of that region.
- The range changes once its two days are chosen. Until then, Escape leaves it as it was.
- `min` and `max` limit the calendar, and not the `shortcuts`.
- Without `max`, the years go up to ten from now. Without `min`, they start a hundred years ago.

### Toasts

`useToast` needs the provider, once, at the root of the application:

```tsx
<ToastProvider label="Notifications" closeLabel="Close">
  <App />
</ToastProvider>
```

A toast closes after 5 seconds, but not while it has the focus or the pointer over it. The key F6 moves the focus to the toasts.

A toast can have one action. Pressing it also closes the toast:

```tsx
showToast({ title: 'Issue closed', action: { label: 'Undo', onClick: () => reopen(issue.id) } });
```

The toasts are at the bottom right. `regionClassName` moves them, for example above a bar that a narrow screen has at the bottom. They never go over the top of the screen:

```tsx
<ToastProvider label="Notifications" closeLabel="Close" regionClassName="bottom-20 sm:bottom-3">
```

### Lists

`DataTable` takes the result of `useListState` and of `usePaginatedQuery`:

```tsx
import { useListState } from '@jsisques/react-kit/list-state';
import { Badge, DataTable, Empty } from '@jsisques/ui-kit';

const list = useListState(useListUrl(), orderListOptions);
const orders = useOrderList(list.criteria); // uses `usePaginatedQuery`

<DataTable
  list={list}
  query={orders}
  rowKey={(order) => order.id}
  columns={[
    { id: 'customer', header: 'Customer', sortField: 'customer', cell: (order) => order.customer },
    { id: 'status', header: 'Status', cell: (order) => <Badge variant="outline">{order.status}</Badge> },
  ]}
  empty={<Empty title="No orders yet" />}
  labels={{
    table: 'Orders',
    loading: 'Loading the orders',
    updating: 'Updating the orders',
    error: 'The orders could not be loaded',
    retry: 'Try again',
    nav: 'Pages of orders',
    previous: 'Previous',
    next: 'Next',
    status: (page, total) => `Page ${page} of ${total}`,
  }}
/>;
```

It has no selection of rows, no resizing of columns and no virtual rows. A list that needs something else uses its parts:

```tsx
import { useListState } from '@jsisques/react-kit/list-state';
import { Pagination, SortableHead, Table, TableBody, TableHead, TableHeader, TableRow } from '@jsisques/ui-kit';

const list = useListState(useListUrl(), orderListOptions);
const { data } = useOrderList(list.criteria); // uses `usePaginatedQuery`

<Table aria-label="Orders">
  <TableHeader>
    <TableRow>
      <SortableHead field="customer" list={list}>Customer</SortableHead>
      <SortableHead field="createdAt" list={list}>Date</SortableHead>
      <TableHead>Status</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>{/* The rows */}</TableBody>
</Table>;

{data && (
  <Pagination
    page={data}
    list={list}
    labels={{ nav: 'Pages of orders', previous: 'Previous', next: 'Next', status: (page, total) => `Page ${page} of ${total}` }}
  />
)}
```

`SortableHead` sorts ascending, then descending, and then removes the sort. The list has one sort at a time.

`Pagination` shows the page numbers when `labels` has the name of their buttons: ``page: (page) => `Go to page ${page}` ``. The status is then only for screen readers.

### Lists without results

There is nothing yet, or the filters find nothing. Each case has its own next step:

```tsx
{list.criteria.filters.length === 0 ? (
  <Empty title="No orders yet" description="They will appear here" action={<Button>New order</Button>} />
) : (
  <Empty
    title="No order matches the filters"
    action={<Button variant="outline" onClick={() => list.setFilters([])}>Remove the filters</Button>}
  />
)}
```

Inside a table, put it in one cell: `<TableCell colSpan={3}>`.

### Loading

A `Skeleton` says nothing to a screen reader. Its container does, with a text:

```tsx
<div>
  <span role="status" className="sr-only">Loading the order</span>
  <Skeleton className="h-4 w-32" />
</div>
```

### Avatars

The application gives the fallback, such as the initials. `alt` is empty when the name is already next to it:

```tsx
<Avatar src={user.picture} alt="" fallback="AL" /> Ada Lovelace

<AvatarGroup size="sm" max={3} moreLabel={(count) => `${count} more people`}>
  {team.map((member) => (
    <Avatar key={member.id} src={member.picture} alt={member.name} fallback={member.initials} />
  ))}
</AvatarGroup>
```

### Dialogs

```tsx
<Dialog>
  <DialogTrigger render={<Button variant="outline" />}>Edit</DialogTrigger>
  <DialogContent closeLabel="Close">
    <DialogTitle>Edit the order</DialogTitle>
    <DialogDescription>The customer gets an email with the changes</DialogDescription>
    <OrderForm order={order} />
  </DialogContent>
</Dialog>
```

To confirm something that cannot be undone, use an `AlertDialog`. This one stays open while the action runs, and closes when it ends:

```tsx
const [open, setOpen] = useState(false);
const { mutate, isPending } = useMutation({
  mutationFn: () => deleteOrder.execute(order.id),
  onSuccess: () => setOpen(false),
});

<AlertDialog open={open} onOpenChange={(next) => !isPending && setOpen(next)}>
  <AlertDialogTrigger render={<Button variant="destructive" />}>Delete</AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogTitle>Delete the order</AlertDialogTitle>
    <AlertDialogDescription>It cannot be undone</AlertDialogDescription>
    <div className="flex justify-end gap-2">
      <AlertDialogClose render={<Button variant="outline" />}>Keep it</AlertDialogClose>
      <Button variant="destructive" loading={isPending} onClick={() => mutate()}>Delete</Button>
    </div>
  </AlertDialogContent>
</AlertDialog>;
```

### Sheets

This one shows the order that is open, and the list behind can open another one without closing it:

```tsx
<Sheet modal={false} open={order !== undefined} onOpenChange={(open) => !open && closeOrder()}>
  <SheetContent closeLabel="Close" className="sm:max-w-lg">
    <SheetHeader>
      <SheetTitle>{order?.customer}</SheetTitle>
      <SheetDescription>{order?.status}</SheetDescription>
    </SheetHeader>
    <SheetBody>{/* It scrolls, and the header and the footer stay in view */}</SheetBody>
    <SheetFooter>
      <Button>Send</Button>
    </SheetFooter>
  </SheetContent>
</Sheet>
```

### Menus

An item that needs a confirmation opens an `AlertDialog`. The dialog goes outside the menu, which is gone once it closes:

```tsx
const [confirming, setConfirming] = useState(false);

<>
  <DropdownMenu>
    <DropdownMenuTrigger render={<Button variant="outline" />}>Actions</DropdownMenuTrigger>
    <DropdownMenuContent>
      {/* `Link` is the one of the router of the application */}
      <DropdownMenuLinkItem render={<Link to="/orders/1" />}>Open</DropdownMenuLinkItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem variant="destructive" onClick={() => setConfirming(true)}>Delete…</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
  <AlertDialog open={confirming} onOpenChange={setConfirming}>{/* The confirmation */}</AlertDialog>
</>;
```

### Navbar

```tsx
// `Link` and `NavLink` are those of the router of the application
<Navbar
  brand={<Link to="/">Atalaya</Link>}
  links={
    <>
      <NavbarLink render={<NavLink to="/" end />}>Board</NavbarLink>
      <NavbarLink render={<NavLink to="/repositories" />}>Repositories</NavbarLink>
    </>
  }
  actions={
    <>
      <ThemeToggle />
      <NavbarAction variant="outline" onClick={signOut}>Sign out</NavbarAction>
    </>
  }
  labels={{ nav: 'Main', open: 'Open the menu', close: 'Close the menu' }}
/>
```

- The link of the current page needs `aria-current`. A `NavLink` of react-router sets it by itself.
- `links` and `actions` are rendered twice while the menu is open, so do not give them an `id`.
- It stays at the top when the page scrolls. `className="static"` turns that off.

## What belongs here

| The piece | Goes in |
|---|---|
| A component that an application needs and another one would repeat | `ui-kit` |
| A component of the [closed list](docs/decisions/0004-a-closed-list-of-components-ahead-of-need.md), before an application needs it | `ui-kit` |
| Logic without markup | `react-kit` |
| A component that knows about one product, such as a plant card | The application |

## Documentation

- [Decisions](docs/decisions/README.md): why the kit is built this way
- [Development and release](docs/operations/development.md)

## License

[MIT](LICENSE)
