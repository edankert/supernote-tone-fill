/**
 * Turns lassoed shapes into outline lines for the tone maths. No device calls here; it is unit-tested with `npm test`.
 * The device reads live in `src/supernote.ts`; this file only reshapes what they hand back.
 */
import {estimate, inOutline, inside, PRESSURE, toOutline, toSegment} from './erased';
import type {Point} from './geometry';
import type {OutlineStroke} from './tone';

/** Pen width units in one page pixel, as measured for the thinnest pen. Wider pens may not follow it. */
export const PEN_UNITS_PER_PX = 96;

/** The width in page pixels given to an outline line whose width the device did not say. */
export const DEFAULT_OUTLINE_WIDTH_PX = 2;

/** How many points go round a circle or an ellipse, before the first point is repeated to close it. */
export const ELLIPSE_STEPS = 72;

/** The stored form of a shape (a straight line, a polygon, a circle or an ellipse), as narrow as this file needs. */
export type ShapeGeometry = {
  type?: string;
  points?: Point[] | null;
  penWidth?: number;
  ellipseCenterPoint?: Point | null;
  ellipseMajorAxisRadius?: number;
  ellipseMinorAxisRadius?: number;
  ellipseAngle?: number;
};

const isPoint = (p: unknown): p is Point =>
  !!p && typeof (p as Point).x === 'number' && typeof (p as Point).y === 'number' && isFinite((p as Point).x) && isFinite((p as Point).y);

/**
 * The points along a shape's edge, in page pixels.
 * A straight line gives its own points; a Smart Straight Line with many points gives all of them.
 * A polygon gives its points with the first repeated at the end, so its last side is drawn too.
 * A circle or an ellipse gives ELLIPSE_STEPS points round its centre, plus the first point again at the end.
 * Any other shape, or one with missing numbers, gives no points.
 */
export function shapeOutline(geometry: ShapeGeometry | null | undefined): Point[] {
  if (!geometry) {
    return [];
  }
  const points = Array.isArray(geometry.points) ? geometry.points.filter(isPoint).map(p => ({x: p.x, y: p.y})) : [];
  switch (geometry.type) {
    case 'straightLine':
      return points;
    case 'GEO_polygon': {
      if (points.length < 2) {
        return points;
      }
      const first = points[0];
      const last = points[points.length - 1];
      // A polygon the device already stores closed is not closed twice.
      return first.x === last.x && first.y === last.y ? points : [...points, {...first}];
    }
    case 'GEO_circle':
    case 'GEO_ellipse':
      return ellipsePoints(geometry);
    default:
      return [];
  }
}

/**
 * The edge of a circle or an ellipse as a closed list of points.
 * The major radius lies along the ellipse's angle and the minor radius across it; a circle may give only one of the two.
 * The angle is read as degrees, turning clockwise on the page (y points down), as Android draws.
 * No shape stored with an angle has been read on a device yet, so the unit is a guess.
 */
function ellipsePoints(geometry: ShapeGeometry): Point[] {
  const centre = geometry.ellipseCenterPoint;
  if (!isPoint(centre)) {
    return [];
  }
  const major = finiteOr(geometry.ellipseMajorAxisRadius, 0);
  const minor = finiteOr(geometry.ellipseMinorAxisRadius, 0);
  // A circle may carry its radius in one of the two fields only.
  const a = major > 0 ? major : minor;
  const b = minor > 0 ? minor : major;
  if (!(a > 0) || !(b > 0)) {
    return [];
  }
  const turn = (finiteOr(geometry.ellipseAngle, 0) * Math.PI) / 180;
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  const points: Point[] = [];
  for (let i = 0; i < ELLIPSE_STEPS; i++) {
    const t = (2 * Math.PI * i) / ELLIPSE_STEPS;
    const u = a * Math.cos(t);
    const v = b * Math.sin(t);
    points.push({x: centre.x + u * cos - v * sin, y: centre.y + u * sin + v * cos});
  }
  points.push({...points[0]});
  return points;
}

const finiteOr = (n: unknown, fallback: number): number => (typeof n === 'number' && isFinite(n) ? n : fallback);

/**
 * A line's width in page pixels, from the element's `thickness` in pen width units, else the shape's `penWidth`.
 * When neither is a positive number, the width is DEFAULT_OUTLINE_WIDTH_PX.
 */
export function outlineWidthPx(thickness?: number | null, penWidth?: number | null): number {
  const units = typeof thickness === 'number' && thickness > 0 ? thickness : typeof penWidth === 'number' && penWidth > 0 ? penWidth : null;
  return units === null ? DEFAULT_OUTLINE_WIDTH_PX : units / PEN_UNITS_PER_PX;
}

/** A lassoed shape as one outline line for the tone maths, or null when it gives fewer than two points. */
export function shapeStroke(geometry: ShapeGeometry | null | undefined, thickness?: number | null): OutlineStroke | null {
  const points = shapeOutline(geometry);
  if (points.length < 2) {
    return null;
  }
  return {points, widthPx: outlineWidthPx(thickness, geometry?.penWidth)};
}

/** A freehand stroke's points as one outline line, or null when it has fewer than two usable points. */
export function freehandStroke(points: unknown[] | null | undefined, thickness?: number | null): OutlineStroke | null {
  const usable = Array.isArray(points) ? points.filter(isPoint).map(p => ({x: p.x, y: p.y})) : [];
  if (usable.length < 2) {
    return null;
  }
  return {points: usable, widthPx: outlineWidthPx(thickness)};
}

// ---- A partly erased stroke -------------------------------------------------------------------------------------------

/** How far, in pixels, a middle line may miss the ink it was made from: the ink's corners are jagged, and its ends are cut flat. */
const INK_SLACK_PX = 2;
/** The step between the points of a line that follows the edge of the ink, in pixels. */
const EDGE_STEP_PX = 4;
/** A ring with more corners than one every this many pixels is thinned to that: a freehand stroke's ink has a corner every quarter pixel. */
const RING_STEP_PX = 2;

/**
 * A partly erased stroke as outline lines. The Supernote gives such a stroke no points, only the outline of its ink: closed
 * rings of corners in page pixels, a ring inside another one being a hole.
 * - Ink in one ring becomes its middle line, at the pen's width.
 * - Ink with a hole, such as a closed loop whose loose end was rubbed off, has no single middle line. The same goes for one
 *   ring whose middle line does not fit the ink. Each ring then becomes a closed line, moved into the ink by half the pen's
 *   width, so that at the pen's width it covers the ink from that edge.
 * An empty list when there is no usable ring.
 */
export function inkStrokes(contours: unknown[] | null | undefined, thickness?: number | null): OutlineStroke[] {
  const rings = (Array.isArray(contours) ? contours : [])
    .map(ring => (Array.isArray(ring) ? ring.filter(isPoint).map(p => ({x: p.x, y: p.y})) : []))
    .filter(ring => ring.length >= 3)
    .map(ring => {
      const even = evenPoints(ring, RING_STEP_PX);
      return even.length < ring.length ? even : ring;
    });
  if (rings.length === 0) {
    return [];
  }
  const widthPx = outlineWidthPx(thickness);
  if (rings.length === 1) {
    const middle = estimate(rings, widthPx * PEN_UNITS_PER_PX, PRESSURE)?.[0].samples.map(s => ({x: s.x, y: s.y})) ?? [];
    if (middle.length >= 2 && fitsInk(middle, rings, widthPx)) {
      return [{points: middle, widthPx}];
    }
  }
  // Holes first: the outer ring of a plain loop then lies on the line its hole gave, and is left out.
  const isHole = (ring: Point[]) => rings.filter(other => other !== ring && inside(ring[0], other)).length % 2 === 1;
  const ordered = [...rings.filter(isHole), ...rings.filter(ring => !isHole(ring))];
  const lines: Point[][] = [];
  for (const ring of ordered) {
    const line = edgeLine(ring, isHole(ring), widthPx / 2);
    if (!lines.some(kept => line.every(p => toLine(p, kept) <= INK_SLACK_PX))) {
      lines.push(line);
    }
  }
  return lines.map(points => ({points, widthPx}));
}

/** The distance from a point to a line of points. */
function toLine(p: Point, line: Point[]): number {
  let best = Infinity;
  for (let i = 1; i < line.length; i++) {
    best = Math.min(best, toSegment(p, line[i - 1], line[i]));
  }
  return best;
}

/** Whether a middle line fits its ink: it stays on the ink, and at the pen's width it reaches every corner of it. */
function fitsInk(line: Point[], rings: Point[][], widthPx: number): boolean {
  // The corner of an end that was cut flat is further from the middle line than half the width, by up to 0.71 of it.
  const reach = widthPx * 0.75 + INK_SLACK_PX;
  return line.every(p => inOutline(p, rings) || toOutline(p, rings) <= INK_SLACK_PX) && rings.every(ring => ring.every(p => toLine(p, line) <= reach));
}

/** The edge of the ink along one ring as a closed line, moved into the ink by `by` pixels. */
function edgeLine(ring: Point[], isHole: boolean, by: number): Point[] {
  const pts = evenPoints(ring, EDGE_STEP_PX);
  let twiceArea = 0;
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length];
    twiceArea += p.x * q.y - q.x * p.y;
  });
  // To the left of the way round lies the inside of a ring with a positive area. The ink of a hole is outside its ring.
  const side = twiceArea > 0 === isHole ? -by : by;
  const moved = pts.map((p, i) => {
    const before = pts[(i + pts.length - 1) % pts.length];
    const after = pts[(i + 1) % pts.length];
    const long = Math.hypot(after.x - before.x, after.y - before.y);
    return long === 0 ? p : {x: p.x - ((after.y - before.y) / long) * side, y: p.y + ((after.x - before.x) / long) * side};
  });
  return [...moved, {...moved[0]}];
}

/** Points at about equal steps round a ring, at least three, the first one not repeated. */
function evenPoints(ring: Point[], step: number): Point[] {
  const closed = [...ring, ring[0]];
  const at = [0];
  for (let i = 1; i < closed.length; i++) {
    at.push(at[i - 1] + Math.hypot(closed[i].x - closed[i - 1].x, closed[i].y - closed[i - 1].y));
  }
  const total = at[at.length - 1];
  const count = Math.max(3, Math.round(total / step));
  const out: Point[] = [];
  let seg = 1;
  for (let k = 0; k < count; k++) {
    const want = (total * k) / count;
    while (seg < closed.length - 1 && at[seg] < want) {
      seg += 1;
    }
    const long = at[seg] - at[seg - 1];
    const t = long === 0 ? 0 : (want - at[seg - 1]) / long;
    out.push({x: closed[seg - 1].x + (closed[seg].x - closed[seg - 1].x) * t, y: closed[seg - 1].y + (closed[seg].y - closed[seg - 1].y) * t});
  }
  return out;
}

/** Element types from sn-plugin-lib: 0 is a freehand stroke, 700 a shape. Every other kind is left out of the outline. */
export const ELEMENT_STROKE = 0;
export const ELEMENT_SHAPE = 700;

/** What the outline read does with one lassoed element: read its stroke points, read its shape, or leave it out. */
export function elementKind(el: {type?: unknown; geometry?: unknown} | null | undefined): 'stroke' | 'shape' | 'skip' {
  if (el?.type === ELEMENT_STROKE) {
    return 'stroke';
  }
  if (el?.type === ELEMENT_SHAPE && el.geometry) {
    return 'shape';
  }
  return 'skip';
}
