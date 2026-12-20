# Changelog

All notable changes to this project are documented in this file.
For the 2.0.0 release details see [RELEASE_NOTES.md](RELEASE_NOTES.md).

## 2.1.0

Types only: no runtime or behavior changes, and no breaking changes for existing TypeScript users.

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
