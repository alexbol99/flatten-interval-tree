/**
 * Created by Alex Bol on 4/1/2017.
 */
import { IntervalBase } from './Interval.cjs';
import { type NodeColor } from '../utils/constants.cjs';
import type { AnyIntervalLike, KeyInput, MaxOf } from '../types.cjs';
declare class Node<V = any, K extends AnyIntervalLike = IntervalBase> {
    left: Node<V, K> | null;
    right: Node<V, K> | null;
    parent: Node<V, K> | null;
    color: NodeColor;
    item: {
        key?: K;
        values: V[];
    };
    max: MaxOf<K> | undefined;
    constructor(key?: KeyInput<K>, value?: V, left?: Node<V, K> | null, right?: Node<V, K> | null, parent?: Node<V, K> | null, color?: NodeColor);
    isNil(): boolean;
    private requireKey;
    less_than(other_node: Node<V, K>): boolean;
    _value_equal(other_node: Node<V, K>): boolean;
    equal_to(other_node: Node<V, K>): boolean;
    intersect(other_node: Node<V, K>): boolean;
    copy_data(other_node: Node<V, K>): void;
    update_max(): void;
    not_intersect_left_subtree(search_node: Node<V, K>): boolean;
    not_intersect_right_subtree(search_node: Node<V, K>): boolean;
}
export default Node;
//# sourceMappingURL=Node.d.cts.map