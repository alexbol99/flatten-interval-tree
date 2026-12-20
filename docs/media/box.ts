/**
 * Minimal 2D axis-aligned box used to test custom interval keys.
 * It does NOT extend IntervalBase: it only implements the structural IntervalLike contract,
 * and exposes low/high as getters (not fields), the way @flatten-js/core Box does.
 */
import type { IntervalLike } from '../../src';

export interface PointLike {
    x: number;
    y: number;
}

export class Box implements IntervalLike<PointLike> {
    constructor(
        public xmin: number,
        public ymin: number,
        public xmax: number,
        public ymax: number
    ) {}

    get low(): PointLike {
        return { x: this.xmin, y: this.ymin };
    }

    get high(): PointLike {
        return { x: this.xmax, y: this.ymax };
    }

    get max(): Box {
        return new Box(this.xmin, this.ymin, this.xmax, this.ymax);
    }

    private static pointLess(a: PointLike, b: PointLike): boolean {
        return a.x < b.x || (a.x === b.x && a.y < b.y);
    }

    private static pointEq(a: PointLike, b: PointLike): boolean {
        return a.x === b.x && a.y === b.y;
    }

    // Lexicographic order by low corner, then high corner
    less_than(other: Box): boolean {
        return Box.pointLess(this.low, other.low) ||
            (Box.pointEq(this.low, other.low) && Box.pointLess(this.high, other.high));
    }

    equal_to(other: Box): boolean {
        return Box.pointEq(this.low, other.low) && Box.pointEq(this.high, other.high);
    }

    // True 2D overlap (closed boxes)
    intersect(other: Box): boolean {
        return !(this.xmax < other.xmin || other.xmax < this.xmin ||
            this.ymax < other.ymin || other.ymax < this.ymin);
    }

    // Bounding box of both
    merge(other: Box): Box {
        return new Box(
            Math.min(this.xmin, other.xmin),
            Math.min(this.ymin, other.ymin),
            Math.max(this.xmax, other.xmax),
            Math.max(this.ymax, other.ymax)
        );
    }

    output(): [number, number, number, number] {
        return [this.xmin, this.ymin, this.xmax, this.ymax];
    }

    // Subtree pruning compares x only: boxes that do not overlap in x cannot intersect
    comparable_less_than(a: PointLike, b: PointLike): boolean {
        return a.x < b.x;
    }
}
