/**
 * Compile-time tests for generic interval keys. Checked by `npm run test:types` (tsc --noEmit);
 * this file is never executed. Each `@ts-expect-error` line must fail to compile, otherwise tsc
 * reports an unused directive and the check fails.
 */
import IntervalTree, {
    Interval,
    Interval2D,
    IntervalBase,
    type IntervalInput,
    type IntervalLike,
    type Comparable,
    Node,
} from '../../src';
import { Box, type PointLike } from '../fixtures/box';

type Equals<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
function assertType<T extends true>(_: T = true as T): void {}

// ---------------------------------------------------------------------------
// Existing usage is unchanged
// ---------------------------------------------------------------------------
{
    const tree = new IntervalTree<string>();
    tree.insert([1, 2], 'a');
    tree.insert(new Interval(3, 4), 'b');
    tree.insert(new Interval2D([0, 0], [1, 1]), 'c');
    const ints: IntervalInput[] = [[1, 2], new Interval(5, 6)];
    for (const i of ints) tree.insert(i, 'd');

    const values: string[] = tree.search([0, 10]);
    const mapped: number[] = tree.search([0, 10], (v, k) => {
        assertType<Equals<typeof k, IntervalBase>>();
        return v.length + Number(k.low);
    });
    tree.forEach((k, v) => {
        assertType<Equals<typeof k, IntervalBase>>();
        assertType<Equals<typeof v, string>>();
    });
    for (const v of tree.iterate()) assertType<Equals<typeof v, string>>();
    for (const n of tree.iterate([0, 1], (_v, k) => k.clone())) assertType<Equals<typeof n, IntervalBase>>();

    // keys/items keep their `any` key output for the default key type
    const k0: number = tree.keys[0][0];
    const item0: number = tree.items[0].key[1];
    void values; void mapped; void k0; void item0;

    const mappedTree = tree.map((v) => v.length);
    assertType<Equals<typeof mappedTree, IntervalTree<number, IntervalBase>>>();
    assertType<Equals<typeof mappedTree, IntervalTree<number>>>();

    const node = tree.insert([1, 2], 'x');
    assertType<Equals<typeof node, Node<string, IntervalBase> | undefined>>();
    // node.max keeps the IntervalBase API (clone, not_intersect, ...)
    node?.max?.clone();
    node?.item.key?.not_intersect(new Interval(0, 1));

    const untyped = new IntervalTree();
    untyped.insert([1, 2]);
    untyped.exist([1, 2]);
    untyped.remove([1, 2]);
    untyped.intersect_any([1, 2]);
}

// IntervalBase and its subclasses satisfy IntervalLike
{
    const a: IntervalLike = new Interval(1, 2);
    const b: IntervalLike<Comparable> = new Interval2D([0, 0], [1, 1]);
    const c: IntervalLike<any> = new Interval(1n, 2n);
    void a; void b; void c;
}

// ---------------------------------------------------------------------------
// Custom key class with getter low/high implementing IntervalLike, no casts
// ---------------------------------------------------------------------------
{
    const box: IntervalLike<PointLike> = new Box(0, 0, 1, 1);
    void box;

    const tree = new IntervalTree<string, Box>();
    tree.insert(new Box(0, 0, 1, 1), 'a');
    tree.exist(new Box(0, 0, 1, 1));
    tree.exist(new Box(0, 0, 1, 1), 'a');
    tree.remove(new Box(0, 0, 1, 1), 'a');
    tree.intersect_any(new Box(0, 0, 1, 1));

    const found: string[] = tree.search(new Box(0, 0, 2, 2));
    const boxes = tree.search(new Box(0, 0, 2, 2), (_v, key) => key);
    assertType<Equals<typeof boxes, Box[]>>();
    tree.forEach((key) => assertType<Equals<typeof key, Box>>());
    for (const k of tree.iterate(new Box(0, 0, 2, 2), (_v, key) => key)) assertType<Equals<typeof k, Box>>();

    assertType<Equals<typeof tree.keys, [number, number, number, number][]>>();
    assertType<Equals<typeof tree.items, Array<{ key: [number, number, number, number]; value: string }>>>();

    const lengths = tree.map((v) => v.length);
    assertType<Equals<typeof lengths, IntervalTree<number, Box>>>();

    const node = tree.insert(new Box(1, 1, 2, 2), 'b');
    assertType<Equals<typeof node, Node<string, Box> | undefined>>();
    const key: Box | undefined = node?.item.key;
    void found; void key;

    // A numeric pair would become a 1D Interval mixed with Box keys: rejected for custom keys
    // @ts-expect-error
    tree.insert([1, 2], 'c');
    // @ts-expect-error
    tree.search([1, 2]);
    // Keys of another interval type are rejected too
    // @ts-expect-error
    tree.insert(new Interval(1, 2), 'c');
}

// Values default to the key when no value type is given
{
    const tree = new IntervalTree<Box, Box>();
    const b = new Box(0, 0, 1, 1);
    tree.insert(b);
    const res: Box[] = tree.search(b);
    void res;
}

// ---------------------------------------------------------------------------
// A class missing a member is rejected
// ---------------------------------------------------------------------------
class NoMerge {
    get low(): PointLike { return { x: 0, y: 0 }; }
    get high(): PointLike { return { x: 1, y: 1 }; }
    get max(): NoMerge { return this; }
    less_than(_o: NoMerge): boolean { return false; }
    equal_to(_o: NoMerge): boolean { return false; }
    intersect(_o: NoMerge): boolean { return false; }
    output(): unknown { return null; }
    comparable_less_than(a: PointLike, b: PointLike): boolean { return a.x < b.x; }
}

class NoComparator {
    readonly low = 0;
    readonly high = 1;
    get max(): NoComparator { return this; }
    less_than(_o: NoComparator): boolean { return false; }
    equal_to(_o: NoComparator): boolean { return false; }
    intersect(_o: NoComparator): boolean { return false; }
    merge(o: NoComparator): NoComparator { return o; }
    output(): unknown { return null; }
}

// @ts-expect-error - missing merge
const missingMerge: IntervalLike<PointLike> = new NoMerge();
// @ts-expect-error - missing merge
new IntervalTree<string, NoMerge>();
// @ts-expect-error - missing comparable_less_than
new IntervalTree<string, NoComparator>();
// @ts-expect-error - missing comparable_less_than
new IntervalTree<string>().insert(new NoComparator(), 'x');
void missingMerge;

// Plain objects with the wrong shape are rejected
// @ts-expect-error
new IntervalTree().insert({ low: 1, high: 2 });

// IntervalInput is widened to IntervalLike, so a default tree also accepts custom keys
// (mapper keys are then typed as IntervalBase: pass K explicitly for precise key types)
{
    const anyInput: IntervalInput = new Box(0, 0, 1, 1);
    new IntervalTree<string>().insert(anyInput, 'a');
    new IntervalTree<string>().insert(new Box(0, 0, 1, 1), 'a');
}
