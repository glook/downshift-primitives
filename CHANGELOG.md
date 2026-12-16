# Changelog

## [0.13.0](https://github.com/glook/downshift-primitives/compare/v0.12.0...v0.13.0) (2026-12-16)


### Features

* add popup and listbox action parts for controls above the list ([5034d34](https://github.com/glook/downshift-primitives/commit/5034d34e3eb6bf92dfbed510d0cbe9f76de4ce6c))

## [0.12.0](https://github.com/glook/downshift-primitives/compare/v0.11.0...v0.12.0) (2026-12-09)


### Features

* keepSelectedItems option for MultiCombobox ([8d789d4](https://github.com/glook/downshift-primitives/commit/8d789d4d861d24cefa2fba948c2846e82937fdc9))
* keepSelectedItems option for MultiCombobox ([10fc5fe](https://github.com/glook/downshift-primitives/commit/10fc5fee65005230394ce4402a593b503ee3a491))

## [0.11.0](https://github.com/glook/downshift-primitives/compare/v0.10.1...v0.11.0) (2026-09-18)


### ⚠ BREAKING CHANGES

* **option:** `Option` takes `value: DownshiftListBoxValue<T>` - one entry of the `values` that `ListBoxItems` hands to its render prop - instead of `rawValue` + `index`; `data-is-selected` / `data-is-active` come from that entry. Before/after: [README, "Breaking changes"](./README.md#breaking-changes)
* **root:** `getOptionValue` is a required prop of `Select` and `Combobox`, as it already was of `MultiCombobox`; `ListBoxItems.getOptionValue` became an optional per-list override
* **context:** the internal `DownshiftListBoxProvider` / `useDownshiftListBoxContext` pair is removed (it was never exported from the package entry) - `Option` no longer derives selection and highlight through a per-list context

### Features

* getOptionValue on the root and value-based Option ([c489fa9](https://github.com/glook/downshift-primitives/commit/c489fa99ad2cc7317ec551798515180bf83643f1))
* getOptionValue on the root and value-based Option ([7308606](https://github.com/glook/downshift-primitives/commit/73086068761d4328ca2474bb2de23787a802615e))
* minLength threshold for combobox loading ([c51af58](https://github.com/glook/downshift-primitives/commit/c51af58549d5d8dff295ce0a6365d2228ac12836))
* minLength threshold for combobox loading ([2ce929f](https://github.com/glook/downshift-primitives/commit/2ce929fbac623cbc3878e525d9119d981fdaa9aa))
* portal mode for Listbox ([72754c1](https://github.com/glook/downshift-primitives/commit/72754c16bdbc532cb236ffc47ad46c8e7749ee61))
* portal mode for Listbox ([99c2781](https://github.com/glook/downshift-primitives/commit/99c278115362c05a30b09ae9dc456c634b7bf6aa))


### Bug Fixes

* stable ref callbacks for Trigger and Listbox ([1bd83ac](https://github.com/glook/downshift-primitives/commit/1bd83ac3aa6f05050a8a3991c4a5e57fcd762534))
* stable ref callbacks for Trigger and Listbox ([69c5eca](https://github.com/glook/downshift-primitives/commit/69c5ecac398915f6dd31999443a48324f29d7d4b))

## [0.10.1](https://github.com/glook/downshift-primitives/compare/v0.10.0...v0.10.1) (2026-09-18)


### Bug Fixes

* require downshift 9 so outside-touch detection reads live refs ([17a4e20](https://github.com/glook/downshift-primitives/commit/17a4e206230e1923f82eab2218a56627d479b58c))
* require downshift 9 so outside-touch detection reads live refs ([4a37540](https://github.com/glook/downshift-primitives/commit/4a375404e758bdc29de308c8435cbdfa5f9595b2))

## [0.10.0](https://github.com/glook/downshift-primitives/compare/v0.9.1...v0.10.0) (2026-07-20)


### Features

* support react 16.14 through 19 ([3e1d238](https://github.com/glook/downshift-primitives/commit/3e1d238f31c3203c34cc72a6f986a684dc601b9d))


### Bug Fixes

* stop autoUpdate while the dropdown menu is closed ([e4a7b61](https://github.com/glook/downshift-primitives/commit/e4a7b614a0207d632b44d0e5aee8bbf1f497e9b5))

## [0.9.1](https://github.com/glook/downshift-primitives/compare/v0.9.0...v0.9.1) (2026-07-20)


### Bug Fixes

* keep initialInputValue undefined so downshift derives it from selectedItem ([4428e53](https://github.com/glook/downshift-primitives/commit/4428e53df9a782b0e35c605ccd6dfe3edcf5bbc3))
* render Clear in multi-combobox and let it drop all chips ([55eb826](https://github.com/glook/downshift-primitives/commit/55eb82639a5f607873285447f36be5f3bd720976))

## [0.9.0](https://github.com/glook/downshift-primitives/compare/v0.8.6...v0.9.0) (2026-07-12)


### Features

* multiple selection mode (MultiCombobox) ([887798b](https://github.com/glook/downshift-primitives/commit/887798b45de855ea18ff3ee66005b1fe69eca51a))
