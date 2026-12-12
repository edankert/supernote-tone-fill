/**
 * Turns lassoed shapes into outline lines for the tone maths. No device calls here; it is unit-tested with `npm test`.
 * The device reads live in `src/supernote.ts`; this file only reshapes what they hand back.
 */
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
