/**
 * Runtime tests for custom interval keys: a Box class that implements IntervalLike
 * structurally, with low/high getters, and does not extend IntervalBase.
 */
import { expect } from 'chai';
import IntervalTree, { IntervalBase } from '../dist/main.mjs';
import { Box } from './fixtures/box.js';

describe('#IntervalTree with custom IntervalLike keys', function () {
    const boxes = [
        new Box(0, 0, 2, 2),
        new Box(1, 5, 3, 7),
        new Box(4, 4, 6, 6),
        new Box(5, 0, 9, 1),
        new Box(8, 8, 10, 10),
        new Box(-3, -3, -1, -1),
        new Box(4, 0, 4.5, 9),
    ];

    function buildTree() {
        const tree = new IntervalTree<string, Box>();
        boxes.forEach((b, i) => tree.insert(b, `b${i}`));
        return tree;
    }

    function bruteForce(query: Box): string[] {
        return boxes
            .map((b, i) => [b, `b${i}`] as const)
            .filter(([b]) => b.intersect(query))
            .map(([, name]) => name)
            .sort();
    }

    it('Box is not an IntervalBase and has no own low/high fields', function () {
        const b = new Box(0, 0, 1, 1);
        expect(b).to.not.be.an.instanceof(IntervalBase);
        expect(Object.prototype.hasOwnProperty.call(b, 'low')).to.be.false;
        expect(Object.prototype.hasOwnProperty.call(b, 'high')).to.be.false;
    });
    it('May insert custom keys and keep red-black properties', function () {
        const tree = buildTree();
        expect(tree.size).to.equal(boxes.length);
        expect(tree.testRedBlackProperty()).to.be.true;
        expect(tree.testBlackHeightProperty(tree.root!)).to.be.a('number');
    });
    it('Keys are sorted by the key class less_than and returned via output()', function () {
        const tree = buildTree();
        const sorted = [...boxes].sort((a, b) => (a.less_than(b) ? -1 : b.less_than(a) ? 1 : 0));
        expect(tree.keys).to.deep.equal(sorted.map((b) => b.output()));
    });
    it('Search returns exactly the boxes that intersect the query', function () {
        const tree = buildTree();
        const queries = [
            new Box(1, 1, 1.5, 1.5),
            new Box(3.5, 3.5, 5.5, 5.5),
            new Box(0, 0, 10, 10),
            new Box(-10, -10, -5, -5),
            new Box(4.2, 8, 4.3, 8.5),
            new Box(2.5, 6.5, 8.5, 8.5),
        ];
        for (const q of queries) {
            expect(tree.search(q).sort()).to.deep.equal(bruteForce(q));
            expect(tree.intersect_any(q)).to.equal(bruteForce(q).length > 0);
        }
    });
    it('Search mapper receives the original key object', function () {
        const tree = buildTree();
        const keys = tree.search(new Box(0, 0, 2, 2), (_v, key) => key);
        expect(keys).to.have.lengthOf(1);
        expect(keys[0]).to.equal(boxes[0]);
    });
    it('Exist and remove work with custom keys', function () {
        const tree = buildTree();
        expect(tree.exist(new Box(4, 4, 6, 6))).to.be.true;
        expect(tree.exist(new Box(4, 4, 6, 6), 'b2')).to.be.true;
        expect(tree.exist(new Box(4, 4, 6, 7))).to.be.false;
        tree.remove(new Box(4, 4, 6, 6), 'b2');
        tree.remove(new Box(0, 0, 2, 2));
        expect(tree.size).to.equal(boxes.length - 2);
        expect(tree.testRedBlackProperty()).to.be.true;
        expect(tree.search(new Box(0, 0, 10, 10)).sort())
            .to.deep.equal(['b1', 'b3', 'b4', 'b6']);
    });
    it('Iterate and map work with custom keys', function () {
        const tree = buildTree();
        const values = [...tree.iterate()];
        expect(values).to.have.lengthOf(boxes.length);
        const fromQuery = [...tree.iterate(new Box(4, 4, 4.2, 4.2), (_v, key) => key.output())];
        expect(fromQuery[0]).to.deep.equal([4, 0, 4.5, 9]);
        const mapped = tree.map((v) => v.toUpperCase());
        expect(mapped.size).to.equal(boxes.length);
        expect(mapped.search(new Box(8, 8, 8, 8))).to.deep.equal(['B4']);
    });
    it('A default tree (no K given) also accepts custom keys', function () {
        const tree = new IntervalTree<string>();
        tree.insert(new Box(0, 0, 1, 1), 'a');
        tree.insert(new Box(2, 2, 3, 3), 'b');
        expect(tree.search(new Box(0.5, 0.5, 2.5, 2.5)).sort()).to.deep.equal(['a', 'b']);
    });
});
