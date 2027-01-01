# Changelog

All notable changes to this project are documented in this file.

## 2.1.2

Typings only; the runtime code is unchanged.

### Fixed
- Type declarations now resolve under `module`/`moduleResolution` `node16` and `nodenext` without
  `skipLibCheck`: relative imports have file extensions (no more TS2834).
- CommonJS consumers get CommonJS declarations (`.d.cts`) instead of ESM ones. Both formats share the same
  class declarations, so a tree or node can be passed between ESM and CommonJS code.

### Added
- `npm run test:consumer` (part of `npm test`) type-checks the built package as an ESM and a CommonJS
  consumer under `nodenext`, `node16` and `bundler` resolution.

## 2.1.1

First release published from GitHub Actions through npm trusted publishing (OIDC), with provenance.

### Fixed
- `iterate()` with no interval threw `Cannot read properties of null` on a tree emptied by `remove()`;
  it now yields nothing.

### Changed
- Release workflow publishes via trusted publishing (npm >= 11.5.1, no `NPM_TOKEN`), can be started
  manually, and skips publishing a version that is already on npm.

## 2.1.0

Adds generic key typings, fixes `iterate(interval)` start position, and drops an unused dependency.
No breaking changes for existing TypeScript users.

### Fixed
- `iterate(interval)` now starts from the first stored interval that intersects `interval`, regardless of
  insertion history; previously it could start from a later intersecting interval (#61, thanks @romikzo).

### Added
- `IntervalLike<T>` interface: the structural contract for tree keys. Any class implementing it can
  be used as a key without extending `IntervalBase`. `low`/`high` may be getters; comparison
  methods take `other: this`, so implementations can use their own class as the parameter type.
- Second type parameter on the tree: `IntervalTree<V = unknown, K extends IntervalLike<any> = IntervalBase>`.
  `K` flows through `Node<V, K>`, `insert`/`exist`/`remove`/`search`/`intersect_any`/`iterate`,
  the mapper's `key` argument, `forEach`, `map` (returns `IntervalTree<U, K>`), `keys` and `items`.
- Exported helper types: `AnyIntervalLike`, `KeyInput`, `KeyOutput`, `MaxOf`.
- Type tests (`npm run test:types`, also run by `npm test`) and runtime tests for a custom 2D box key.

### Changed
- `IntervalInput` is widened to `IntervalLike<any> | [number, number]`; `IntervalBase` now
  declares `implements IntervalLike<Comparable>`.
- `IntervalTree<V>` (default key type) still accepts numeric pairs and `IntervalBase` instances, and
  now also any `IntervalLike`. `keys`/`items` keep returning `any` keys for the default key type.
- With a custom key type, e.g. `IntervalTree<V, Box>`, only `Box` keys are accepted (no numeric pairs).

### Removed
- `tslib` runtime dependency: the bundles never imported it. It is now a dev dependency (needed by the
  Rollup TypeScript plugin), and `importHelpers` is off so any future helpers are inlined. Bundles are unchanged.

## 2.0.0 (2025-10-14)

Full notes: [v2.0.0 GitHub Release](https://github.com/alexbol99/flatten-interval-tree/releases/tag/v2.0.0).

### Breaking changes
- **Bucketed values per key.** Identical interval keys share one node holding an array of values.
  - `exist(key)` checks that the key exists; `exist(key, value)` checks for that value in the bucket
    (strict equality, unless the value implements `equal_to(other)`).
  - `remove(key)` removes the whole node; `remove(key, value)` removes one value, and the node once its bucket is empty.
- **Interval comparison and augmentation.** Static comparison helpers were removed; ordering and
  intersection are instance methods of `IntervalBase` and its subclasses, and the augmented `max`
  is computed with instance `merge()`.

### Added
- `IntervalBase` abstraction, with `Interval` (1D: number, bigint, string, Date endpoints) and
  `Interval2D` (lexicographic 2D intervals with `[x, y]` endpoints).
- `iterate()` with no arguments yields all values in ascending key order; `iterate(interval)` starts
  from the lowest intersecting or following key. Optional `(value, key) => output` mapper for `search` and `iterate`.
- BigInt endpoints for the default `Interval`.
- Public types `Comparable` and `IntervalInput`; overloads infer mapper output types; declaration
  shims for `dist/main*.d.ts`.

### Changed
- Codebase migrated to TypeScript, built with Rollup; tests migrated to TypeScript.
- TypeDoc API docs under `docs/` with live RunKit examples.

### Migration from 1.x
1. If you relied on separate nodes for identical intervals, work with value buckets instead, using
   `exist(key, value)` and `remove(key, value)` for individual values.
2. Custom interval types: extend `IntervalBase` and override instance methods instead of static helpers
   (since 2.1.0 you can also implement `IntervalLike` instead).
3. Import from the package root (`@flatten-js/interval-tree`) to get the main types.
4. When mixing BigInt and number endpoints, cast where needed to satisfy TypeScript.

Notes: `Date` endpoints work with the default `Interval`. `Interval2D` uses lexicographic ordering;
check that it matches your spatial semantics before using it for geometry.
