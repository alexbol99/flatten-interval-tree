/**
 * Shared type definitions for the interval-tree library
 */

import type { IntervalBase } from './classes/Interval.js';

// Values that can be compared in this library
// Includes primitives, Date, and simple tuple used by Interval2D
export type Comparable = number | bigint | string | Date | [number, number];

/**
 * Structural contract for anything that can be used as a key in IntervalTree.
 *
 * It lists only the members the tree actually uses, so a class can become a tree key
 * by implementing this interface instead of extending IntervalBase.
 *
 * - `low` / `high` are read-only, so plain fields and getters both satisfy them.
 * - Comparison methods take `other: this`, so an implementing class may declare its
 *   parameters with its own type (e.g. `less_than(other: Box): boolean`).
 * - `max` is the augmentation value of a single key (usually a copy of the key itself);
 *   the tree combines `max` values of subtrees with `merge()` and then reads `low`/`high`
 *   of the result.
 * - `comparable_less_than(a, b)` compares two endpoint values.
 * - `output()` is what `keys`, `items` and the default search/iterate mapper return.
 *
 * @typeParam T - endpoint type (type of `low` and `high`)
 */
export interface IntervalLike<T = Comparable> {
    readonly low: T;
    readonly high: T;
    readonly max: IntervalLike<T>;
    less_than(other: this): boolean;
    equal_to(other: this): boolean;
    intersect(other: this): boolean;
    merge(other: this): IntervalLike<T>;
    output(): unknown;
    comparable_less_than(a: T, b: T): boolean;
}

/** Any interval key, whatever its endpoint type. Used as the constraint of the tree key type. */
export type AnyIntervalLike = IntervalLike<any>;

// Input type accepted by IntervalTree methods where an interval can be either
// an interval instance (IntervalBase subclass or any IntervalLike implementation)
// or a tuple [low, high] for default 1D
export type IntervalInput = AnyIntervalLike | [number, number];

/**
 * Key argument accepted by the methods of `IntervalTree<V, K>`.
 * - For the default key type (K = IntervalBase) and broader ones, any `IntervalInput` is
 *   accepted, as before: an interval instance or a numeric pair `[low, high]`, which the tree
 *   converts to the default 1D `Interval`.
 * - For a custom key type (e.g. `IntervalTree<V, Box>`) only K itself is accepted, so a numeric
 *   pair can't be mixed with custom keys.
 */
export type KeyInput<K extends AnyIntervalLike> =
    IntervalBase extends K ? IntervalInput : K;

/**
 * Type of a key's `output()` as exposed by `keys` and `items`.
 * Kept as `any` for the default key type for backward compatibility.
 */
export type KeyOutput<K extends AnyIntervalLike> =
    IntervalBase extends K ? any : ReturnType<K['output']>;

/** Type of the augmented `max` value stored in tree nodes for key type K. */
export type MaxOf<K extends AnyIntervalLike> = K['max'] | ReturnType<K['merge']>;
