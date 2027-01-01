// CommonJS consumer of the built package (resolved by its own name through "exports").
import IntervalTree, { Interval, Node } from '@flatten-js/interval-tree';

export const tree: IntervalTree<string> = new IntervalTree<string>();
export const node: Node<string> | undefined = tree.insert(new Interval(1, 2), 'a');
export const values: string[] = tree.search([1, 2]);
