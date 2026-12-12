import {
  DEFAULT_OUTLINE_WIDTH_PX,
  ELLIPSE_STEPS,
  PEN_UNITS_PER_PX,
  elementKind,
  freehandStroke,
  outlineWidthPx,
  shapeOutline,
  shapeStroke,
} from '../src/outline';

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
