# marcn

shadcn-style React Native components. Plain `StyleSheet`, no styling library.

## Setup

In an Expo / React Native app without a `components.json`, install the native deps first so versions match your Expo SDK:

    npx expo install react-native-svg react-native-reanimated react-native-gesture-handler lucide-react-native

Add `"@/*"` to `compilerOptions.paths` in `tsconfig.json`:

    "paths": { "@/*": ["./*"] }

Create `components.json` at the app root:

    {
      "$schema": "https://ui.shadcn.com/schema.json",
      "style": "new-york",
      "rsc": false,
      "tsx": true,
      "tailwind": { "config": "", "css": "", "baseColor": "neutral", "cssVariables": false },
      "aliases": {
        "components": "@/components",
        "ui": "@/components/ui",
        "lib": "@/lib",
        "utils": "@/lib/utils",
        "hooks": "@/hooks"
      },
      "registries": { "@marcn": "https://hiiiid.github.io/marcn/r/{name}.json" }
    }

## Install

Add the registry to your `components.json`:

    "registries": { "@marcn": "https://hiiiid.github.io/marcn/r/{name}.json" }

Then:

    npx shadcn add @marcn/button

Components install with a shared `theme.ts` in your `lib` alias. Edit its tokens to restyle every component.

## Components

`icon`, `text`, `button`, `badge`, `card`, `input`, `textarea`, `label`, `alert`, `skeleton`, `separator`, `spinner`, `empty`, `item`, `avatar`, `switch`, `checkbox`, `radio-group`, `progress`, `collapsible`, `accordion`, `tabs`, `toggle`, `toggle-group`, `slider`, `dialog`, `popover`, `sheet`, `drawer`, `alert-dialog`, `tooltip`, `dropdown-menu`, `context-menu`, `select`, `combobox`, `command`, `calendar`, `date-picker`, `input-otp`, `field`, `form-hook-form`, `form-tanstack`, `sonner`, `breadcrumb`, `pagination`, `table`, `data-table`, `button-group`, `input-group`, `scroll-area`, `carousel`, `chart`, `aspect-ratio`, plus the `theme`, `render`, `scale`, `use-controllable-state`, `search-filter`, `popover-position`, `back-stack`, `motion`, `use-presence`, `use-keyboard-inset` and `use-anchored-position` lib items. `portal`, `overlay`, `menu` and `font-scale` (shared infrastructure with JSX) are `ui` items.

Components are designed to be edited in place: once added, the code is yours.

## The `render` prop

Button, Text, Badge and Card (root) accept `render`, like Base UI: pass an element to swap the underlying component while keeping marcn's styling, accessibility props and handlers, or a function `(props, state) => element`.

    <Button render={(props) => <Link href="/settings" asChild><Pressable {...props} /></Link>}>Settings</Button>
    <Card render={<Animated.View entering={FadeIn} />} />
    <Button render={(props, { pressed }) => <MyPressable {...props} />}>Go</Button>

Merging: the element's own props win; `style` becomes `[marcn, element]`; `onX` handlers run element first, then marcn's (skipped if the event is default-prevented); refs are merged. Children come from the marcn component. With `render`, Button tracks `pressed` via `onPressIn`/`onPressOut`, so the rendered element must forward those to a pressable. In function form, attach `props.ref` yourself. Requires React 19 (`ref` as a prop). expo-router's `Link` renders a `Text` unless `asChild` is set, so wrap a `Pressable` as shown instead of passing `<Link />` directly.

## Form controls

`collapsible`, `accordion`, `tabs`, `toggle`, `toggle-group` and `slider` follow the shadcn/ui prop names (`value`/`defaultValue`/`onValueChange`, `type="single" | "multiple"`, `value: number[]` for Slider). Differences on native: no keyboard or focus navigation, no RTL, `Tabs` `activationMode` is accepted but both modes select on press, and Collapsible animates height with reanimated.

`slider` needs `react-native-gesture-handler`: wrap your app root in `GestureHandlerRootView` (`style={{ flex: 1 }}`). A `render` element on Slider must be a native view that accepts a ref.

## Calendar

`calendar` takes `mode="single" | "multiple" | "range"` with `selected`/`defaultSelected`/`onSelect` (`Date`, `Date[]`, `{ from, to }`), controllable `month`/`onMonthChange`, `startMonth`/`endMonth` bounds, `disabled` matchers (`Date`, `{ before }`, `{ after }`, `{ from, to }`, `{ dayOfWeek }`, a function, or an array of them), `weekStartsOn`, `showOutsideDays`, `fixedWeeks`, `numberOfMonths` and `captionLayout="label" | "dropdown"`.

Differences from shadcn/ui on native:
- `captionLayout="dropdown"` makes the caption tappable and swaps the grid for an inline month picker, with a year picker one tap further. It does not use native selects.
- `numberOfMonths > 1` stacks the months vertically, steps one month per arrow, and hides outside days.
- In range mode, after the first tap you can also press and drag across the grid (any direction, across months), then release on the end day. While a range start is pending the calendar claims every touch on its grid, so it will not scroll a parent `ScrollView` and taps are resolved by hit-testing; the arrows and the rest of the screen are unaffected, and the claim ends once the range is complete.
- Month and weekday names come from `Intl` via `locale` (Hermes ships Intl in current React Native). `weekStartsOn` is not derived from the locale.

## Date Picker

`date-picker` is the shadcn/ui Date Picker recipe as one component: an outline `Button` (calendar icon plus the formatted date, or `placeholder`) that opens a `Calendar` in a `Popover`, so it needs `PortalHost` like the other overlays.

```tsx
<DatePicker selected={date} onSelect={setDate} />
<DatePicker mode="range" selected={range} onSelect={setRange} numberOfMonths={2} />
```

- `mode="single"` (default) or `"range"` with `selected`/`defaultSelected`/`onSelect`; the other Calendar props (`locale`, `disabled`, `startMonth`/`endMonth`, `captionLayout`, ...) are forwarded. Passing `selected` makes it controlled even while it is `undefined`, so `useState<Date>()` works and setting it back to `undefined` clears the label. `mode="multiple"` is not supported.
- The label uses `Intl` with `locale` (`dateStyle: 'long'`, ranges as `Jan 20, 2024 – Feb 09, 2024`); pass `formatDate` to override.
- The popover closes when a date is picked, or when a range has both ends; set `closeOnSelect={false}` to keep it open. `open`/`defaultOpen`/`onOpenChange` control it, `side`/`align`/`sideOffset`/`alignOffset` place it, `contentStyle` styles it.
- `style`, `ref` and `testID` go to the trigger. Use `triggerDisabled` to disable it (`disabled` is the Calendar's day matcher).
- The calendar opens on the selected month each time.

## Overlays

`dialog`, `popover` and `sheet` render through a JS portal so they can stack (for example a Dialog opened from a Sheet). Mount `PortalHost` once at your app root; it also provides the `GestureHandlerRootView` that `slider` and `sheet` need and a `SafeAreaProvider` (`react-native-safe-area-context`) so overlays keep clear of the status bar, gesture bar and, on Android, the navigation bar under the keyboard:

    import { PortalHost } from '@/lib/portal';

    export default function App() {
      return <PortalHost>{/* your app */}</PortalHost>;
    }

Without a host, overlays render nothing and log a dev warning. Overlays follow the shadcn/ui prop names (`open`/`defaultOpen`/`onOpenChange`). Differences on native: no react-native-web support and no Tab-key focus trap. Screen-reader focus is contained to the topmost modal layer, moves into the overlay on open and back to the trigger on close; Android back and the iOS accessibility escape gesture dismiss the topmost layer. `Popover` is non-modal by default (`modal` adds a scrim and contains focus), positions with `side`/`align`/offsets and flips or clamps near screen edges (`collisionPadding`). `Sheet` supports `side` and `snapPoints` (fractions of the window, pixels, or `'auto'` to fit the content, measured once on open; `snapIndex`/`defaultSnapIndex`/`onSnapIndexChange` pick the current one). The body drags too (`dragBody`, on by default): use `SheetScrollView`/`SheetFlatList` for lists inside a sheet so a downward drag hands over to the sheet once the list is at its top (for other list libraries pass `SheetScrollView` as their scroll component, e.g. FlashList's `renderScrollComponent={SheetScrollView}`; anything else needs `dragBody={false}`). Dragging snaps between the snap points, stretches with a spring-back past the largest, and dismisses when pulled down from the smallest. With several snap points the handle is an `adjustable` for screen readers (increment/decrement steps between them). Dialog and Sheet lift above the keyboard; Popover repositions around it. Compose `SheetClose` for a close button; Dialog has a built-in corner close (`showCloseButton`).

`drawer` is shadcn's Drawer naming over `sheet` (`Drawer`, `DrawerTrigger`, `DrawerContent`, `DrawerHeader`, `DrawerFooter`, `DrawerTitle`, `DrawerDescription`, `DrawerClose`, `DrawerScrollView`, `DrawerFlatList`); every part is the matching `Sheet*` export, which already defaults to the bottom edge with a drag handle and drag-from-anywhere. It takes `side` on `DrawerContent` rather than shadcn's `direction` on the root, to match `sheet`.

## Menus, Select, Tooltip and Alert Dialog

`dropdown-menu`, `select`, `tooltip` and `alert-dialog` use the same `PortalHost` as the other overlays. `DropdownMenu` and `Select` open an anchored, scrollable list under the trigger (flipping or clamping near screen edges). Items follow shadcn names: `DropdownMenuItem` (`variant="destructive"`, `onSelect` with `event.preventDefault()` to keep the menu open), `DropdownMenuCheckboxItem`, `DropdownMenuRadioGroup`/`DropdownMenuRadioItem`, `DropdownMenuLabel`, `DropdownMenuSeparator`, `DropdownMenuShortcut`. Sub-menus (`DropdownMenuSub`, `DropdownMenuSubTrigger`, `DropdownMenuSubContent`) open as a second layer; selecting a nested item closes the whole menu. `ContextMenu` opens on a long press of `ContextMenuTrigger`, anchored at the touch point (flipping or clamping near screen edges), and shares its item components with `DropdownMenu`; it has no sub-menus. The trigger also exposes an "Open menu" accessibility action that anchors the menu to the trigger, for screen-reader users who cannot long-press precisely. `Select` takes `value`/`defaultValue`/`onValueChange`; give `SelectItem` a string child (or `label`) so `SelectValue` can show it while the list is closed.

Differences on native: `Tooltip` opens on long press (there is no hover) and closes `duration` ms (default 2000) after release; `AlertDialog` ignores backdrop taps, focuses `Cancel` first, and closes on Android back; `Select` is a popover-style list rather than item-aligned and does not scroll to the selected item; there is no typeahead or keyboard navigation.

`combobox` follows the Base UI version of shadcn's Combobox: the text input is the control. `<Combobox items={...}>` holds `ComboboxInput` (an inline field; `showTrigger` chevron on by default, `showClear` off) and `ComboboxContent` with `ComboboxEmpty` and `ComboboxList`. Typing, focusing or tapping the input opens a popup anchored to it and filters the list; picking fills the input and closes. Items are strings, `{ value, label?, disabled?, keywords? }` (extra fields reach the list's render function, `<ComboboxList>{(item) => <ComboboxItem value={item.value}>...</ComboboxItem>}</ComboboxList>`; without one it renders a row per item) or groups `{ value, items }` (the default list draws a label per group; custom lists use `ComboboxGroup`, `ComboboxLabel`, `ComboboxCollection`, `ComboboxSeparator`). For `multiple`, replace the input with `ComboboxChips` holding `ComboboxValue` (render a `ComboboxChip value=...` per selected option) and `ComboboxChipsInput`; picking toggles, clears the typed text and keeps the popup open, and Backspace on an empty input removes the last chip. It takes `value`/`defaultValue`/`onValueChange` (`string | null`, or `string[]` with `multiple`), `inputValue`/`defaultInputValue`/`onInputValueChange`, `open`/`onOpenChange` and `filter` (default: case- and accent-insensitive match on label and keywords; `null` to filter the items yourself). Only text you typed filters, so opening with the selected label showing lists everything, and emptying the text clears a single value. Enter picks the first enabled match. On mobile the popup has no scrim but a backdrop with a hole over the input, sits above the input when the keyboard leaves no room below, and the list keeps taps working while the keyboard is up; Android Back hides the keyboard first, then the popup. The screen's ScrollView needs `keyboardShouldPersistTaps="handled"`, otherwise the first tap on the chevron, clear or chip buttons only hides the keyboard. `disabled` goes on `Combobox` (or on `ComboboxInput`). For the input-inside-popup layout, put a standalone `ComboboxTrigger` (children plus a chevron; it becomes the anchor) next to `ComboboxContent` and a `ComboboxInput` inside the content: the search box starts focused and empty, and the choice shows on the trigger via `ComboboxValue`. Not ported: arrow-key highlight, `autoHighlight`, `inline`/`grid`/virtualized lists.

`command` ports shadcn's Command (built on cmdk; Base UI has no primitive for it). `<Command>` holds `CommandInput`, `CommandList`, `CommandEmpty`, `CommandGroup heading`, `CommandItem` (`value`, `keywords`, `disabled`, `onSelect(value)`), `CommandShortcut` and `CommandSeparator`; items are plain JSX children, not an `items` prop. `CommandDialog` (`open`/`onOpenChange`, `title`, `description`, `showCloseButton`) wraps it in a `Dialog`, autofocuses the input and does not close itself on select: call `onOpenChange(false)` in `onSelect`. The search (`value`/`defaultValue`/`onValueChange`) is scored fuzzily (word starts and consecutive letters rank higher, accents and case ignored, `keywords` count) and visible items are sorted by score. Pass `filter={(value, search, keywords) => number}` (0 hides) to change that, or `shouldFilter={false}` to filter yourself. Reordering reads `CommandItem`/`CommandGroup` elements that are direct children of the list or group (fragments and arrays are fine); items inside your own wrapper components still filter and hide but keep their place. An item matches on `value`, else its text (nested text included, so a `CommandShortcut` is part of it): set `value` when the children are not plain text. There is no arrow-key highlight on touch: while a search is active the best match is highlighted, and the keyboard's search key runs it. Put `keyboardShouldPersistTaps="handled"` on any outer ScrollView, as with Combobox. Not ported: global hotkey, `loop`, virtualization.

## Motion

Every animation reads its timing from one module, `motion` (shadcn Nova's values: `ENTER` and `EXIT` 100ms, `MOVE` 150ms, `SLIDE` 200ms, plus `ZOOM_FROM` and `SLIDE_DISTANCE`). Edit it to retune the whole kit. Each Reanimated config carries `reduceMotion: ReduceMotion.System` and the JS-driven pieces (`use-presence`, spinner, skeleton, caret) check `useReducedMotion()`, so with the system Reduce Motion setting on, state changes are instant and loops stand still. Nothing animates on first render.

Dialogs, alert dialogs, popovers, menus, tooltips and comboboxes fade and zoom from 95%; anchored surfaces also slide in from their trigger side. Sheets slide over 200ms (ease-in-out), and snap or drag releases settle on the same curve without overshoot. Button press, Toggle, and the Input, InputGroup and Textarea border ease between states, and the Tabs highlight slides to the selected trigger.

## Input OTP

`input-otp` follows shadcn/ui (`InputOTP`, `InputOTPGroup`, `InputOTPSlot`, `InputOTPSeparator`): `maxLength`, `value`/`defaultValue`/`onChange`, `onComplete`, `pattern` (a single-character RegExp, digits by default). A transparent `TextInput` sits over the slots, so paste and SMS autofill (`oneTimeCode`) work; `inputRef` reaches it and `ref` reaches the container. The caret is always at the end (no mid-code editing) and slots are bordered individually. Every part accepts `render`.

## Field

`field` follows shadcn/ui (`Field`, `FieldGroup`, `FieldSet`, `FieldLegend`, `FieldLabel`, `FieldDescription`, `FieldError`) and only lays things out: `orientation="vertical" | "horizontal"` (use horizontal for checkbox and switch rows) and `invalid`/`disabled`, which tint and dim `FieldLabel`. Controls are not wired automatically; pass `aria-invalid` and `disabled` to the control yourself, or read them with `useField()`. `FieldError` takes `message` or children and renders nothing when empty. `Field` accepts `render`.

`form-hook-form` and `form-tanstack` (install either or both; each only needs `field`) wire a form library into `Field`, like shadcn's Form guides do. `<FormField control={form.control} name="email">` (React Hook Form, wraps `Controller`; takes `rules`, `defaultValue`...) or, inside `<form.Field name="email">`, `<FormField field={field}>` (TanStack Form, you keep `form.Field` for typed names and validators). Both render a `Field` that is `invalid` when the field has a visible error (RHF: any error; TanStack: touched and invalid, and submit touches everything) and pass a render function the bindings: `{...f.text}` for `Input`/`Textarea` (value, `onChangeText`, `onBlur`, `aria-invalid`, plus a `ref` in RHF so a failed submit focuses the first invalid input), `{...f.checked}` for `Checkbox`/`Switch`, `{...f.choice}` for `RadioGroup`/`Select`/single `ToggleGroup`, and `f.error`/`f.invalid` for `<FieldError message={f.error} />`. The error text is also set as `accessibilityHint` on the control because React Native has no `aria-describedby`. Validators are yours: zod via `@hookform/resolvers` or a standard-schema `validators` entry (messages in `{ message }` issues are unwrapped). Put `keyboardShouldPersistTaps="handled"` on the screen's `ScrollView` so tapping a checkbox or the submit button with the keyboard open works on the first tap.

## Typography, Aspect Ratio, Scale

`Text` covers shadcn's typography: `h1`-`h4`, `p`, `lead`, `large`, `small`, `muted`, `blockquote` (italic, left border) and `code` (inline, monospace on a muted background). Lists have no component; render bullets in `Text`. `AspectRatio` takes `ratio` (default 1), is full width and accepts `render`.

### Custom fonts and live font size

React Native ignores `fontWeight` for custom fonts that ship one file per weight. Register a resolver once, before the first render; `Text`, `Input`, `Textarea` and the combobox inputs pass their flattened style through it, so every variant picks the right file. Without a resolver styles pass through untouched.

```tsx
import { setFontResolver } from '@/lib/theme';

const families = { '400': 'Inter_400Regular', '500': 'Inter_500Medium', '600': 'Inter_600SemiBold', '800': 'Inter_800ExtraBold' };

setFontResolver(({ fontWeight, fontStyle, ...style }) => ({
  ...style,
  fontFamily: style.fontFamily ?? families[fontWeight ?? '400'] ?? families['400'],
}));
```

Keeping an existing `fontFamily` leaves the `code` variant monospace. The resolver also receives `fontStyle`, so it can pick italic files.

Android can keep stale text measurements when the user changes the system font size while the app runs. Wrap your app in the optional `FontScaleProvider` (`font-scale` item) and every `Text` remounts when `PixelRatio.getFontScale()` changes (checked on `Dimensions` changes and when the app becomes active). Without the provider nothing changes.

### Large text sizes

Controls with a fixed height (`Button`, `Toggle`, `ToggleGroupItem`, `SelectTrigger`, `ButtonGroupText`, inline `InputGroupAddon`, combobox trigger and chips, `InputOTPSlot`) would clip their label when the system text size is large (iOS Dynamic Type, Android font scale 1.3 and up). So any `Text` inside them gets `maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE}` (1.5, exported from `theme.ts`), `numberOfLines={1}` and a tail ellipsis. Single-line `Input`, `ComboboxInput`, the chips input and the OTP input get the same multiplier; `Textarea` and other multiline inputs do not. `variant="link"` and `size="inline"` buttons sit in running text and keep scaling fully, as does any `Text` outside a control.

The cap is set through `ControlTextContext` (in `text.tsx`), which a control provides and `Text` reads. Change the number in `theme.ts` to cap more or less, or pass `maxFontSizeMultiplier` / `numberOfLines` on one `Text` to override it there (props on the `Text` win). To make your own fixed-height control behave the same, wrap its content in `<ControlTextContext.Provider value>`.

Fixed heights come from one scale, `controlHeight` in `theme.ts` (`xs` 24, `chip` 26, `sm` 32, `md` 36, `lg` 40, then 44 to 56). `Button`, `Toggle`, `Input`, `Select`, `InputGroup` and `ButtonGroup` read it, so controls side by side use the same step and always match.

`scale` is optional and not used by any component. It exports `scale`, `moderateScale` and `font`, which size values relative to a design frame width (`GUIDELINE_WIDTH`, 390 by default; `MAX_SCALE_WIDTH` keeps tablets phone-sized). To opt in, wrap your theme tokens, for example `fontSize: { base: font(16) }`. It is separate from the OS font scale (`allowFontScaling`). The `font` +-0.5 platform nudge is tuned per font family.

## Spinner, Empty, Item

These follow shadcn/ui. `Spinner` is a rotating `Loader2` icon (16px) that takes its color from a parent `TextStyleContext`, so it matches Button text. `Empty` has no border by default, as in shadcn; pass `style={{ borderWidth: 1 }}` for the dashed outline. `Item` is not pressable by itself: use `render={<Pressable onPress={...} />}`. Icons inside `EmptyMedia`/`ItemMedia` need an explicit `size` (24 and 16 in shadcn).

`breadcrumb`, `pagination`, `button-group` and `input-group` follow the Base UI version of shadcn. `BreadcrumbLink` accepts `render` (wrap expo-router's `Link` in a `Pressable`, as with Button). Pagination is composition only: you compute the page range and own the state, and `PaginationPrevious`/`PaginationNext` always show their text on mobile (`text={null}` for icon-only). `ButtonGroup` joins its direct children by cloning them with a position style, so children must forward `style` (Button, Select trigger and `ButtonGroupText` do; fragments are not flattened). `InputGroup` owns the border and focus ring: use `InputGroupInput`/`InputGroupTextarea` (a plain `Input` does not join) and place addons in render order (React Native has no `order`; `align="block-*"` makes an addon take a full line).

`table` ports shadcn's Table (`Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead`, `TableCell`, `TableCaption`). It scrolls horizontally; columns share the width equally (`minWidth` 96) unless you give a head or cell a numeric `style={{ width }}` (that column becomes fixed: no grow, `minWidth` equals the width), and `colSpan` is a flex weight (spanning a fixed column does not line up). Text wraps instead of staying on one line. Use `selected` on `TableRow` instead of `data-state="selected"`. There is no hover state, `TableCaption` always renders last, rows must be direct children of `TableBody`, and nothing is virtualized, so paginate long data. `data-table` follows shadcn's data-table guide on TanStack Table v9: `DataTable` takes `columns` and `data` and owns the table state, `data-table-features.ts` declares the features you use, and `DataTableColumnHeader`, `DataTablePagination` and `DataTableViewOptions` are the Tasks example parts. Define your own `select` and `actions` columns as in the guide; a column `size` makes it a fixed-width column (`columnSizingFeature` is registered for that). The filter targets an `email` column and the first/last page buttons appear from 1024px wide. Headers and cells are rendered by calling the column's `header`/`cell` and wrapping a returned string in `Text`, because React Native cannot render raw strings in a `View`.

`scroll-area` is a `ScrollView` with a themed thumb that fades in while scrolling (no drag-to-scrub). `carousel` runs on a native `ScrollView`: items snap by default (`snap={false}` for free scrolling), `CarouselItem basis` is a fraction of the viewport (or pixels above 1), `index`/`defaultIndex`/`onIndexChange` control the slide, and `useCarousel()` exposes `index`, `count`, `scrollTo`, `scrollPrev` and `scrollNext` for custom dots. Not ported: `loop`, autoplay, Embla plugins and `setApi`.

## Chart

`chart` wraps [TanStack Charts](https://tanstack.com/charts) (`@tanstack/charts` 1.1.0, React Native adapter on `react-native-svg`). You keep writing the TanStack definition (`defineChart`, marks, scales); marcn adds the shadcn layer. `ChartContainer` takes a `config` (`{ key: { label, color | theme: { light, dark } } }`, where `color` is a literal or a theme token such as `chart1`..`chart5`), an `accessibilityLabel` (required by TanStack) and a `definition`, either a ready definition or `({ config, colors, color }) => defineChart(...)` so series colors follow light/dark (`color` is the `{ domain, range }` for the chart-level `color` option). `ChartLegend` renders a themed native legend from the config, `chartTooltip(config)` is the tooltip option mapping series labels, and `useChart` / `useChartColors` expose the resolved colors. Tooltips open on tap for bar, line and area (pie/donut only shows a focus dot, no tooltip) and the tooltip card is drawn by TanStack (always light). The native surface paints the final state only (no animation). Verified marks: bar, line, area, pie/donut (`@tanstack/charts/polar`). The adapter is experimental upstream.

Metro needs package exports, because `@tanstack/charts` has no `main`. In `metro.config.js`:

```js
const { getDefaultConfig } = require("expo/metro-config");
const config = getDefaultConfig(__dirname);
config.resolver.unstable_enablePackageExports = true;
config.resolver.unstable_conditionNames = ["react-native", "import", "require", "default"];
module.exports = config;
```

## Toasts

`sonner` follows Sonner: mount `<Toaster position="top" | "bottom" visibleToasts={3} duration={4000} />` once inside `PortalHost`, then call `toast('Saved')` from anywhere, including outside React. `toast.success/error/info/warning/loading`, `toast.custom((id) => <View />)`, `toast.promise(promise, { loading, success, error })` and `toast.dismiss(id?)` are available; options are `description`, `duration` (`Infinity` to persist), `dismissible`, `action`, `cancel`, `onDismiss`, `onAutoClose`. Passing an existing `id` updates that toast in place.

Differences on native: toasts stack newest-in-front; tap the stack to expand it and tap again to collapse (it also collapses after 5 s idle). Timers pause while a toast is touched or the stack is expanded. Swipe toward the screen edge or sideways to dismiss. There is no per-toast position and no hover behavior. The toast layer keeps the stacking position it got when the first toast appeared: a toast fired while a modal is open (and no toasts were showing) appears above it, but while toasts are already showing, new ones sit under a modal opened later until it closes.

## Development

Run `corepack enable` once, then `yarn install` (in the repo root and in `apps/example`). Use `yarn test`, `yarn typecheck`, `yarn registry:validate` and `yarn example:sync`.

## License

[MIT](./LICENSE)
