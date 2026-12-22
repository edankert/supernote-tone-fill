import {
  DEFAULT_OUTLINE_WIDTH_PX,
  ELLIPSE_STEPS,
  PEN_UNITS_PER_PX,
  elementKind,
  freehandStroke,
  inkStrokes,
  outlineWidthPx,
  shapeOutline,
  shapeStroke,
} from '../src/outline';
import {findInside, type OutlineStroke} from '../src/tone';

const dist = (a: {x: number; y: number}, b: {x: number; y: number}) => Math.hypot(a.x - b.x, a.y - b.y);

describe('shapeOutline', () => {
  it('gives a straight line its own points, also a line with many points', () => {
    expect(shapeOutline({type: 'straightLine', points: [{x: 1, y: 2}, {x: 30, y: 40}]})).toEqual([{x: 1, y: 2}, {x: 30, y: 40}]);
    const many = [{x: 0, y: 0}, {x: 10, y: 5}, {x: 20, y: 0}];
    expect(shapeOutline({type: 'straightLine', points: many})).toEqual(many);
  });
  it('closes a polygon by repeating its first point at the end', () => {
    const tri = [{x: 0, y: 0}, {x: 100, y: 0}, {x: 50, y: 80}];
    expect(shapeOutline({type: 'GEO_polygon', points: tri})).toEqual([...tri, {x: 0, y: 0}]);
  });
  it('does not close twice a polygon stored closed', () => {
    const closed = [{x: 0, y: 0}, {x: 100, y: 0}, {x: 50, y: 80}, {x: 0, y: 0}];
    expect(shapeOutline({type: 'GEO_polygon', points: closed})).toEqual(closed);
  });
  it('goes round a circle in 72 points, closed, all at the radius', () => {
    const pts = shapeOutline({type: 'GEO_circle', ellipseCenterPoint: {x: 500, y: 400}, ellipseMajorAxisRadius: 100, ellipseMinorAxisRadius: 100});
    expect(ELLIPSE_STEPS).toBe(72);
    expect(pts).toHaveLength(73);
    expect(pts[72]).toEqual(pts[0]);
    for (const p of pts) {
      expect(dist(p, {x: 500, y: 400})).toBeCloseTo(100, 6);
    }
  });
  it('takes a circle whose radius is stored in one field only', () => {
    const pts = shapeOutline({type: 'GEO_circle', ellipseCenterPoint: {x: 0, y: 0}, ellipseMajorAxisRadius: 50, ellipseMinorAxisRadius: 0});
    expect(pts).toHaveLength(73);
    expect(dist(pts[10], {x: 0, y: 0})).toBeCloseTo(50, 6);
  });
  it('goes round an ellipse with the major radius along its angle', () => {
    const level = shapeOutline({type: 'GEO_ellipse', ellipseCenterPoint: {x: 0, y: 0}, ellipseMajorAxisRadius: 200, ellipseMinorAxisRadius: 50, ellipseAngle: 0});
    expect(level).toHaveLength(73);
    expect(Math.max(...level.map(p => p.x))).toBeCloseTo(200, 6);
    expect(Math.max(...level.map(p => p.y))).toBeCloseTo(50, 6);
    // Turned by 90 degrees, the long side stands upright.
    const upright = shapeOutline({type: 'GEO_ellipse', ellipseCenterPoint: {x: 0, y: 0}, ellipseMajorAxisRadius: 200, ellipseMinorAxisRadius: 50, ellipseAngle: 90});
    expect(Math.max(...upright.map(p => p.y))).toBeCloseTo(200, 6);
    expect(Math.max(...upright.map(p => p.x))).toBeCloseTo(50, 6);
  });
  it('gives no points for a round shape without a centre or a radius, an unknown type, or nothing', () => {
    expect(shapeOutline({type: 'GEO_circle', ellipseCenterPoint: null, ellipseMajorAxisRadius: 10})).toEqual([]);
    expect(shapeOutline({type: 'GEO_ellipse', ellipseCenterPoint: {x: 1, y: 1}})).toEqual([]);
    expect(shapeOutline({type: 'GEO_star', points: [{x: 1, y: 1}, {x: 2, y: 2}]})).toEqual([]);
    expect(shapeOutline(null)).toEqual([]);
  });
  it('leaves out points that are not numbers', () => {
    const pts = [{x: 0, y: 0}, {x: NaN, y: 1}, null, {x: 5, y: 5}] as unknown as {x: number; y: number}[];
    expect(shapeOutline({type: 'straightLine', points: pts})).toEqual([{x: 0, y: 0}, {x: 5, y: 5}]);
  });
});

describe('widths', () => {
  it('turns thickness into pixels at 96 units a pixel, else the pen width, else 2 px', () => {
    expect(PEN_UNITS_PER_PX).toBe(96);
    expect(outlineWidthPx(192)).toBe(2);
    expect(outlineWidthPx(undefined, 480)).toBe(5);
    expect(outlineWidthPx(0, 0)).toBe(DEFAULT_OUTLINE_WIDTH_PX);
    expect(outlineWidthPx(null)).toBe(2);
  });
});

describe('outline lines', () => {
  it('makes a shape into one outline line with its width', () => {
    const tri = [{x: 0, y: 0}, {x: 100, y: 0}, {x: 50, y: 80}];
    expect(shapeStroke({type: 'GEO_polygon', points: tri, penWidth: 288})).toEqual({points: [...tri, {x: 0, y: 0}], widthPx: 3});
    expect(shapeStroke({type: 'GEO_polygon', points: tri, penWidth: 288}, 96)?.widthPx).toBe(1);
  });
  it('gives no line for a shape or a stroke with fewer than two points', () => {
    expect(shapeStroke({type: 'straightLine', points: [{x: 1, y: 1}]})).toBeNull();
    expect(freehandStroke([{x: 1, y: 1}], 200)).toBeNull();
    expect(freehandStroke(null)).toBeNull();
  });
  it('makes a freehand stroke into one outline line', () => {
    expect(freehandStroke([{x: 1, y: 1}, {x: 2, y: 3}], 384)).toEqual({points: [{x: 1, y: 1}, {x: 2, y: 3}], widthPx: 4});
    expect(freehandStroke([{x: 1, y: 1}, {x: 2, y: 3}])?.widthPx).toBe(2);
  });
  it('reads strokes and shapes, and leaves out every other kind of element', () => {
    expect(elementKind({type: 0})).toBe('stroke');
    expect(elementKind({type: 700, geometry: {type: 'straightLine'}})).toBe('shape');
    expect(elementKind({type: 700, geometry: null})).toBe('skip');
    expect(elementKind({type: 500})).toBe('skip');
    expect(elementKind(null)).toBe('skip');
  });
});

describe('partly erased strokes, read from the outline of their ink (TASK-0075)', () => {
  type P = {x: number; y: number};
  const ringOf = (corners: number[][]): P[] => corners.map(([x, y]) => ({x, y}));
  const PAGE = {width: 1920, height: 2560};
  // Two edges of a rectangle on a real page, as the Supernote stored them after the eraser cut them (2026-12-22).
  const RIGHT_EDGE = ringOf([[934.25, 335.5], [934.25, 1157.75], [934.75, 1157.75], [935, 1158], [935.25, 1158], [935.5, 1158.25], [936, 1158.25], [936.25, 1158.5], [936.5, 1158.5], [936.75, 1158.75], [937, 1158.75], [937.25, 1159], [937.5, 1159], [937.75, 1159.25], [938, 1159.25], [938.25, 1159.5], [938.25, 336.75], [937, 336.75], [936.75, 336.5], [936.5, 336.5], [936.25, 336.25], [935.75, 336.25], [935.5, 336], [935.25, 336], [935, 335.75], [934.75, 335.75], [934.5, 335.5]]);
  const TOP_EDGE = ringOf([[314.25, 335.25], [314, 335.5], [313.5, 335.5], [312.5, 336.5], [312.5, 337], [312.25, 337.25], [312.25, 338.5], [312.5, 338.75], [312.5, 339.25], [313.5, 340.25], [314, 340.25], [314.25, 340.5], [935.5, 340.5], [935.75, 340.25], [936.25, 340.25], [937.25, 339.25], [937.25, 338.75], [937.5, 338.5], [937.5, 337.25], [937.25, 337], [937.25, 336.75], [937, 336.75], [936.75, 336.5], [936.5, 336.5], [936.25, 336.25], [935.75, 336.25], [935.5, 336], [935.25, 336], [935, 335.75], [934.75, 335.75], [934.5, 335.5], [934.25, 335.5], [934, 335.25]]);
  // The other edges of the same rectangle, which were not erased and still have their points.
  const straight = (x0: number, y0: number, x1: number, y1: number, units: number): OutlineStroke => freehandStroke([{x: x0, y: y0}, {x: x1, y: y1}], units)!;
  const LEFT = straight(314, 339, 314, 1152, 520);
  const BOTTOM = straight(314, 1152, 936, 1152, 520);
  const NEW_RIGHT = straight(936, 339, 936, 1151, 620);
  /** A circle as a ring of corners. */
  const circle = (r: number, n = 90): P[] => Array.from({length: n}, (_, i) => ({x: 500 + r * Math.cos((2 * Math.PI * i) / n), y: 500 + r * Math.sin((2 * Math.PI * i) / n)}));

  it('makes the ink of a straight stroke into its middle line, at the width of the pen', () => {
    const [line, ...others] = inkStrokes([TOP_EDGE], 520);
    expect(others).toEqual([]);
    expect(line.widthPx).toBeCloseTo(520 / 96);
    expect(line.points.every(p => Math.abs(p.y - 338) <= 1)).toBe(true);
    const xs = line.points.map(p => p.x).sort((a, b) => a - b);
    expect(xs[0]).toBeLessThan(317);
    expect(xs[xs.length - 1]).toBeGreaterThan(933);
  });

  it('closes the rectangle that was reported to have a gap, in both states it was lassoed in', () => {
    const top = inkStrokes([TOP_EDGE], 520);
    const right = inkStrokes([RIGHT_EDGE], 400);
    const off = {closeGaps: 'off', inner: 'fill'} as const;
    expect(findInside([LEFT, BOTTOM], PAGE, off)).toEqual({ok: false, reason: 'open'});
    for (const lines of [[LEFT, BOTTOM, ...top, ...right], [LEFT, BOTTOM, NEW_RIGHT, ...top]]) {
      const found = findInside(lines, PAGE, off);
      expect(found.ok).toBe(true);
      if (found.ok) {
        expect(found.region.areas).toBe(1);
        expect(found.region.areaPx).toBeGreaterThan(610 * 800);
      }
    }
  });

  it('keeps a real gap open: ink that stops short of the corner does not close the rectangle', () => {
    const short = TOP_EDGE.map(p => ({x: Math.min(p.x, 900), y: p.y}));
    expect(findInside([LEFT, BOTTOM, NEW_RIGHT, ...inkStrokes([short], 520)], PAGE, {closeGaps: 'off', inner: 'fill'})).toEqual({ok: false, reason: 'open'});
  });

  it('reads a closed loop, whose ink has a hole, as one closed line and not as a line through its middle', () => {
    const lines = inkStrokes([circle(102.5), circle(97.5)], 480);
    expect(lines.length).toBe(1);
    expect(lines[0].widthPx).toBe(5);
    expect(lines[0].points[0]).toEqual(lines[0].points[lines[0].points.length - 1]);
    expect(lines[0].points.every(p => Math.abs(Math.hypot(p.x - 500, p.y - 500) - 100) < 1)).toBe(true);
    const found = findInside(lines, PAGE, {closeGaps: 'off', inner: 'fill'});
    expect(found.ok && found.region.areas).toBe(1);
  });

  it('does the same whichever way round the corners run', () => {
    const lines = inkStrokes([circle(102.5).reverse(), circle(97.5)], 480);
    expect(lines.length).toBe(1);
    expect(lines[0].points.every(p => Math.abs(Math.hypot(p.x - 500, p.y - 500) - 100) < 1)).toBe(true);
    const other = inkStrokes([circle(102.5), circle(97.5).reverse()], 480);
    expect(other[0].points.every(p => Math.abs(Math.hypot(p.x - 500, p.y - 500) - 100) < 1)).toBe(true);
  });

  it('keeps the loose end of a loop: the outer ring is read too when the hole does not account for all the ink', () => {
    // The loop with a tail of 5 px wide that runs 200 px to the right.
    const outer = circle(102.5, 360).filter(p => p.x < 500 || Math.abs(p.y - 500) > 2.5);
    const withTail = [{x: 800, y: 497.5}, {x: 800, y: 502.5}, ...outer];
    const lines = inkStrokes([withTail, circle(97.5)], 480);
    expect(lines.length).toBe(2);
    expect(Math.max(...lines[1].points.map(p => p.x))).toBeGreaterThan(790);
  });

  it('gives nothing for an outline without a usable ring', () => {
    expect(inkStrokes(null, 400)).toEqual([]);
    expect(inkStrokes([], 400)).toEqual([]);
    expect(inkStrokes([[{x: 1, y: 1}, {x: 2, y: 2}], 'x', [{x: NaN, y: 1}, {x: 1, y: 2}, {x: 3, y: 2}]], 400)).toEqual([]);
  });
});
