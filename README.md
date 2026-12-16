# @glook/downshift-primitives

Headless compound components for combobox, multi-combobox and select, built on [downshift](https://github.com/downshift-js/downshift).

No styles, no markup opinions. Every part is a slot you render yourself; state is exposed through `data-*` attributes. Async loading, cursor pagination, debounced filtering and floating positioning are handled for you.

```bash
npm install @glook/downshift-primitives
```

Peer deps: `react` / `react-dom` `^16.14 || ^17 || ^18 || ^19` — every major is run in CI.

## Usage

```tsx
import {Arrow, Combobox, Input, Listbox, ListBoxItems, Option, OptionState, SelectedItem, Trigger} from '@glook/downshift-primitives';

<Combobox<City, number>
    getItems={getCities}
    getOptionValue={(city) => city.id}
    itemToString={(city) => city?.name ?? ''}
    renderSelectedItem={(city) => <span>{city.name}</span>}
    debounceTime={300}
>
    <Trigger asChild>
        <span className="trigger">
            <Input asChild placeholder="Start typing a city">
                <input className="input" />
            </Input>
            <SelectedItem className="selectedItem" />
            <Arrow className="arrow">▾</Arrow>
        </span>
    </Trigger>

    <Listbox asChild>
        <ul className="listbox">
            <ListBoxItems<City>>
                {({values}) => (
                    <>
                        {values.map((value) => (
                            <Option asChild key={value.value} value={value}>
                                <li className="option">{value.rawValue.name}</li>
                            </Option>
                        ))}
                        <OptionState type="loading" asChild>
                            <li>Loading…</li>
                        </OptionState>
                        <OptionState type="noResults" asChild>
                            <li>Nothing found</li>
                        </OptionState>
                    </>
                )}
            </ListBoxItems>
        </ul>
    </Listbox>
</Combobox>;
```

Every component is exported twice — namespaced (`DownshiftCombobox`) and short (`Combobox`). Pick one and stay consistent.

## Loading items

All three roots take a single `getItems` function. It is called on open, on filter change and on scroll to the bottom:

```ts
const getCities: DownshiftGetItemsFn<City, number> = async ({filterText, signal}, cursor) => {
    const page = cursor ?? 0;
    const res = await fetch(`/cities?q=${filterText ?? ''}&page=${page}`, {signal});
    const items = await res.json();

    // returning a cursor enables infinite scroll; omit it to signal the last page
    return {items, cursor: items.length ? page + 1 : undefined};
};
```

Items are cleared when the menu closes and re-fetched on open. In-flight requests are aborted through `signal`.

### `minLength`

`Combobox` and `MultiCombobox` accept `minLength`: while the (debounced) filter text is shorter, `getItems` is not called, the list stays empty and `loadingState` is `idle`. The menu still opens, so use `<OptionState type="belowMinLength">` for the hint - `noResults` is hidden below the threshold because no search happened.

```tsx
<Combobox getItems={getCities} minLength={3} …>
    …
    <OptionState type="belowMinLength">Type at least 3 characters</OptionState>
    <OptionState type="noResults">Nothing found</OptionState>
</Combobox>
```

## Roots

| Root | Selection | Required props |
| --- | --- | --- |
| `Combobox` | single, with text input | `getItems`, `getOptionValue`, `itemToString`, `renderSelectedItem` |
| `MultiCombobox` | multiple, with chips | `getItems`, `getOptionValue`, `renderSelectedItem`, `selectedItems`, `onChange` |
| `Select` | single, no text input | `getItems`, `getOptionValue`, `renderSelectedItem` |

`getOptionValue` is the item identity: selection and highlight are compared by it, and `MultiCombobox` hides the already selected items by it. `ListBoxItems` can override it for one list.

`MultiCombobox` is controlled: it holds no selection of its own. By default picked items leave the list; with `keepSelectedItems` they stay in place with `isSelected` / `data-is-selected` set, and picking one again removes it, so a checkmark list can show what is selected.

Anything else from downshift's `useCombobox` / `useSelect` (`onSelectedItemChange`, `stateReducer`, …) is passed straight through.

## Parts

`Trigger`, `Input`, `Label`, `Popup`, `ListboxAction`, `Listbox`, `ListBoxItems`, `Option`, `OptionState`, `SelectedItem`, `SelectedItems`, `Chip`, `ChipRemove`, `Clear`, `Arrow`, `LoadingIndicator`.

Parts that read the root: `Trigger`, `Clear` and `SelectedItem` render the right variant automatically. Parts that do not apply render nothing — `Input` inside a `Select`, `Placeholder` inside a `Combobox`.

`ListBoxItems` hands its render prop `values: DownshiftListBoxValue[]` - `{value, rawValue, index, isSelected, isDisabled, isHighlighted}` - and `Option` takes one of them as `value`. The `data-is-selected` / `data-is-active` / `data-is-disabled` attributes come straight from it.

`OptionState` takes `type: 'loading' | 'loadingMore' | 'noResults' | 'error' | 'belowMinLength'` and decides on its own whether to show.

Most parts accept `asChild` and merge their props into your element, so you keep full control of the markup.

### Portal

`Listbox` can render its element outside the trigger's tree - useful inside dialogs or any ancestor with `overflow: hidden` / `transform`:

```tsx
<Listbox portal={true}>…</Listbox>            // into document.body
<Listbox portal={dialogElement}>…</Listbox>   // into a specific element
```

The decision is made on the first render and the container must already exist: pass an element, not `null`, and let whoever owns the container (a modal wrapper, for example) render the combobox only once the node is available. Positioning keeps working through `useDropdownMenuFloating`; `z-index` and the rest of the styling stay yours. The portal is client-only - during server rendering a portaled `Listbox` renders nothing, and SSR is not otherwise tested.

### Popup and ListboxAction

Wrap `Listbox` in `Popup` when the dropdown holds something that is not an option - a header, a footer, a button. The `Popup` becomes the menu: it is positioned and portaled (set `portal` there), carries the `data-*` state attributes, and clicks inside it keep the menu open. The `Listbox` keeps `role="listbox"` and stays the scroll container, so let it scroll rather than the `Popup`.

```tsx
<Popup portal={true}>
    <ListboxAction asChild={true}>
        <input type="checkbox" aria-label="Select all" />
    </ListboxAction>
    <Listbox>…</Listbox>
</Popup>
```

`ListboxAction` (`MultiCombobox` only) is a control the keyboard reaches from the input: <kbd>Tab</kbd> moves to it, <kbd>Space</kbd> / <kbd>Enter</kbd> click it, typing or arrows go back to the list, <kbd>Shift</kbd>+<kbd>Tab</kbd> returns to the input. Focus is virtual: DOM focus stays in the input, `aria-activedescendant` points at the action and it gets `data-is-focused`. With `asChild` pass the control itself, not a wrapper around it. Without a `ListboxAction` the keyboard behaves as before.

## Styling

There is no CSS. Hook onto the data attributes:

`data-is-open`, `data-is-loading`, `data-loading-state`, `data-is-selected`, `data-is-active`, `data-is-disabled`, `data-is-hovered`, `data-is-focused`, `data-has-item`, `data-has-no-items`, `data-has-error`, `data-has-selected-item`, `data-has-input-value`.

```css
.option[data-is-active] { background: #eee; }
.option[data-is-selected] { font-weight: 600; }
```

The listbox is positioned with floating-ui and exposes `--list-box-reference-width` and `--list-box-available-height` as CSS variables. Tune it with `dropdownMenuFloatingOptions`:

```tsx
<Combobox dropdownMenuFloatingOptions={{placement: 'bottom-start', offset: 5, applyWidth: true}} />
```

`applyWidth` (default `true`) also hard-sets the listbox `width` / `maxWidth` from the trigger.

## Breaking changes

### 0.11

- `getOptionValue` is a required prop of every root (`Select`, `Combobox`, `MultiCombobox`); `ListBoxItems.getOptionValue` became an optional override.
- `Option` takes `value={value}` (an entry of `values`) instead of `rawValue` + `index`.

Migration - move `getOptionValue` from `ListBoxItems` to the root and hand `Option` the whole entry:

```tsx
// 0.10
<ListBoxItems<City> getOptionValue={(city) => city.id}>
    {({values}) => values.map(({rawValue}, index) => (
        <Option key={rawValue.id} rawValue={rawValue} index={index}>{rawValue.name}</Option>
    ))}
</ListBoxItems>

// 0.11 - getOptionValue lives on the root: <Select getOptionValue={(city) => city.id} …>
<ListBoxItems<City>>
    {({values}) => values.map((value) => (
        <Option key={value.value} value={value}>{value.rawValue.name}</Option>
    ))}
</ListBoxItems>
```

## Development

```bash
npm run storybook   # component catalogue, the only way to run things by hand
npm run build       # dist/index.{js,cjs,d.ts}
npm run typecheck
npm test            # vitest + jsdom
```

Testing against another major locally mirrors the CI matrix, for example:

```bash
npm install --no-save react@17 react-dom@17 @types/react@17 @types/react-dom@17 @testing-library/react@12
npm ci              # back to the React 18 dev stack
```

## License

MIT © Andrey Polyakov
