// ES module consumer of the built package (resolved by its own name through "exports").
import DefaultTree, { Interval, IntervalTree, Node } from '@flatten-js/interval-tree';
import type { IntervalLike } from '@flatten-js/interval-tree';
import * as cjs from './cjs.cjs';

export const tree: IntervalTree<string> = new DefaultTree<string>();
export const key: IntervalLike = new Interval(1, 2);
export const node: Node<string> | undefined = tree.insert([1, 2], 'a');

// The declarations must really resolve: an unresolved import would silently turn into `any`.
// @ts-expect-error values are strings
tree.insert([1, 2], 3);

// ESM and CommonJS consumers must see the same classes, in both directions.
export const fromCjs: IntervalTree<string> = cjs.tree;
export const nodeFromCjs: Node<string> | undefined = cjs.node;
export const toCjs: typeof cjs.tree = tree;
export const nodeToCjs: typeof cjs.node = node;
