/**
 * The calculation that rebuilds a partly erased stroke from the hidden original the note file still holds: which strokes
 * of a note file are hidden originals, eraser strokes and pieces (a piece is a stroke the Supernote's eraser made, with an
 * outline and no points), which points of the original lie inside a piece's outline, how far each cut end is pulled
 * back, and an estimate from the outline alone. It imports only ./note-file and makes no device call. The copy in each
 * plugin is byte-identical to the one in supernote-plugins-common and is never edited there.
 * @format
 */
import type {NoteStroke, Point} from './note-file';

export interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** How many pixels one width unit draws: 1/96, measured on an A5 X2 (2026-12-21). */
export const PX_PER_UNIT = 1 / 96;

/** The drawn width of a stroke in pixels, from its width in units (the item's thickness). */
export function drawnWidth(units: number): number {
  return units * PX_PER_UNIT;
}

/** The box around a list of points, or null when there are none. */
export function boxOfPoints(points: Point[]): Rect | null {
  if (points.length === 0) {
    return null;
  }
  // One by one: Math.min(...xs) runs out of stack on the Supernote with the corners of a few hundred pieces.
  const box = {left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity};
  for (const p of points) {
    box.left = Math.min(box.left, p.x);
    box.top = Math.min(box.top, p.y);
    box.right = Math.max(box.right, p.x);
    box.bottom = Math.max(box.bottom, p.y);
  }
  return box;
}

/** Whether a point lies inside a polygon (even-odd rule). */
export function inside(p: Point, poly: Point[]): boolean {
  let yes = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i];
    const b = poly[j];
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) {
      yes = !yes;
    }
  }
  return yes;
}

/** The pressure used when a stroke has none. */
export const PRESSURE = 1500;
/** A run of at most this many points outside the outline, each at most RUN_GAP_REACH px from it, does not break a run. */
export const RUN_GAP = 3;
export const RUN_GAP_REACH = 2;
/** The steps of the estimated centre line, in pixels. */
export const ESTIMATE_STEP = 4;
/** When the file cannot be read, this many numbers past the highest listed one are asked for, and at most this many. */
export const ASK_PAST = 5;
export const ASK_MOST = 60;

export function isEraserPass(s: NoteStroke): boolean {
  return s.eraserDid.length > 0 || s.code === 601 || s.code === 602;
}

export function isFilePiece(s: NoteStroke): boolean {
  return !s.hidden && s.points.length === 0 && s.contours.length > 0 && s.hierarchy.length > 0 && (s.original >= 0 || s.cutBy.length > 0);
}

export function hiddenNumbers(strokes: NoteStroke[]): number[] {
  return strokes.filter(s => s.hidden).map(s => s.num);
}

/** The original a piece names, or null when it is gone: the stroke with that number must be hidden. */
export function originalOf(strokes: NoteStroke[], num: number): NoteStroke | null {
  const piece = strokes.find(s => s.num === num && !s.hidden);
  if (piece === undefined || piece.original < 0) {
    return null;
  }
  return strokes.find(s => s.num === piece.original && s.hidden) ?? null;
}

/** The numbers to ask the library for when the file cannot be read: those missing from its list, and a few past it. */
export function missingNumbers(listed: number[]): number[] {
  const have = new Set(listed);
  const top = listed.reduce((m, n) => Math.max(m, n), 0) + ASK_PAST;
  const out: number[] = [];
  for (let n = 1; n <= top && out.length < ASK_MOST; n++) {
    if (!have.has(n)) {
      out.push(n);
    }
  }
  return out;
}

const length = (a: Point, b: Point): number => Math.hypot(b.x - a.x, b.y - a.y);

/** The distance from a point to the straight piece between a and b. */
export function toSegment(p: Point, a: Point, b: Point): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const long = dx * dx + dy * dy;
  const t = long === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / long));
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
}

/** The distance from a point to the nearest edge of an outline. */
export function toOutline(p: Point, contours: Point[][]): number {
  let best = Infinity;
  for (const c of contours) {
    for (let i = 0; i < c.length; i++) {
      best = Math.min(best, toSegment(p, c[i], c[(i + 1) % c.length]));
    }
  }
  return best;
}

/** Whether a point lies inside an outline. A point inside an odd number of contours is inside, so holes are not. */
export function inOutline(p: Point, contours: Point[][]): boolean {
  return contours.filter(c => inside(p, c)).length % 2 === 1;
}

/** One point of a stroke with what the other lists hold for it. */
export interface Sample {
  x: number;
  y: number;
  pressure: number;
  angle: Point | null;
  flag: boolean;
  mark: unknown;
}

export interface Track {
  points: Point[];
  pressures: unknown[] | null;
  angles: unknown[] | null;
  flags: unknown[] | null;
  marks: unknown[] | null;
}

/** The samples of a stroke. A list that is not as long as the points is left out, and its default used. */
export function samplesOf(t: Track): Sample[] {
  const n = t.points.length;
  const at = <T>(list: unknown[] | null, i: number, otherwise: T): T => (list !== null && list.length === n ? (list[i] as T) : otherwise);
  return t.points.map((p, i) => ({
    x: p.x,
    y: p.y,
    pressure: at(t.pressures, i, PRESSURE),
    angle: at<Point | null>(t.angles, i, null),
    flag: at(t.flags, i, true),
    mark: at<unknown>(t.marks, i, null),
  }));
}

/** The runs of points that lie inside an outline, as first and last index, at least 2 points each. */
export function runsInside(points: Point[], contours: Point[][]): {start: number; end: number}[] {
  const within = points.map(p => inOutline(p, contours));
  const runs: {start: number; end: number}[] = [];
  let i = 0;
  while (i < points.length) {
    if (!within[i]) {
      i += 1;
      continue;
    }
    let last = i;
    for (let k = i + 1; k < points.length && k - last - 1 <= RUN_GAP; k++) {
      if (within[k]) {
        last = k;
      } else if (toOutline(points[k], contours) > RUN_GAP_REACH) {
        break;
      }
    }
    if (last > i) {
      runs.push({start: i, end: last});
    }
    i = last + 1;
  }
  return runs;
}

const lengthAlong = (s: Sample[]): number => s.reduce((sum, p, i) => (i === 0 ? 0 : sum + length(s[i - 1], p)), 0);

/** The samples from distance d on, the first one placed exactly there, on whole pixels. */
function fromDistance(s: Sample[], d: number): Sample[] {
  let gone = 0;
  for (let i = 1; i < s.length; i++) {
    const step = length(s[i - 1], s[i]);
    if (gone + step > d) {
      const t = (d - gone) / step;
      const mix = (a: number, b: number) => Math.round(a + (b - a) * t);
      const first = {...s[i], x: mix(s[i - 1].x, s[i].x), y: mix(s[i - 1].y, s[i].y), pressure: mix(s[i - 1].pressure, s[i].pressure)};
      const rest = s.slice(i);
      return first.x === rest[0].x && first.y === rest[0].y ? rest : [first, ...rest];
    }
    gone += step;
  }
  return s.slice(-1);
}

/**
 * Moves the ends that were cut back along the stroke by d pixels, so the round end stays inside the old edge. A stroke
 * too short for that keeps its two middle points.
 */
export function pullBack(s: Sample[], head: boolean, tail: boolean, d: number): {samples: Sample[]; head: number; tail: number; middle: boolean} {
  const ends = (head ? d : 0) + (tail ? d : 0);
  if (ends === 0) {
    return {samples: s, head: 0, tail: 0, middle: false};
  }
  if (lengthAlong(s) <= ends) {
    const from = Math.max(0, Math.floor((s.length - 1) / 2));
    return {samples: s.slice(from, from + 2), head: 0, tail: 0, middle: true};
  }
  let out = head ? fromDistance(s, d) : s;
  out = tail ? fromDistance(out.slice().reverse(), d).reverse() : out;
  return {samples: out, head: head ? d : 0, tail: tail ? d : 0, middle: false};
}

/** One stroke to write for a piece. */
export interface NewStrokePlan {
  samples: Sample[];
  /** How many points of the original it came from. */
  kept: number;
  /** How far each end was moved back, in pixels. */
  head: number;
  tail: number;
  middle: boolean;
}

/** A corner of a piece this close to its original's outline counts as inside it. */
export const PLACE_REACH = 2;
/** The share of a piece's corners that must lie inside its original's outline. */
export const PLACE_SHARE = 0.98;
/** At most about this many corners of a piece are looked at. */
const PLACE_CORNERS = 300;

/**
 * Whether a piece still lies where its original was drawn. The eraser only takes ink away, so a piece that never moved
 * lies wholly inside its original's outline. In the notes of 2026-12-21 and 22 all 13 such pieces had every corner
 * inside, and shifted by 10 px or more none had over 94% inside. The box is no good for this: the outline of a pressure
 * pen or a marker differs from the nominal width by more than NEAR.
 *
 * The eraser leaves nearly every corner where it was, so a corner is first looked up among the original's own, to the
 * pixel, which is well within PLACE_REACH. Only the others are measured against every edge: measuring all of them took
 * two minutes for 100 pieces on the tablet.
 */
export function inPlace(contours: Point[][], original: Point[][]): boolean {
  const all = contours.flat();
  const step = Math.max(1, Math.floor(all.length / PLACE_CORNERS));
  const some = all.filter((_, i) => i % step === 0);
  const pixel = (p: Point) => Math.round(p.x) + ',' + Math.round(p.y);
  const corners = new Set(original.flat().map(pixel));
  const within = some.filter(p => corners.has(pixel(p)) || inOutline(p, original) || toOutline(p, original) <= PLACE_REACH).length;
  return some.length > 0 && within >= PLACE_SHARE * some.length;
}

/** How far the box of a stored outline goes beyond the ink its points give, in pixels. Null without points or outline. */
export function beyondInk(points: Point[], contours: Point[][], units: number): number | null {
  const ink = boxOfPoints(points);
  const outline = boxOfPoints(contours.flat());
  if (ink === null || outline === null) {
    return null;
  }
  const most = Math.max(ink.left - outline.left, outline.right - ink.right, ink.top - outline.top, outline.bottom - ink.bottom);
  return Math.round((most - drawnWidth(units) / 2) * 10) / 10;
}

/**
 * The strokes that the original leaves inside a piece's outline, each cut end moved back by half the drawn width. Null
 * when the piece no longer lies inside the original's outline, or holds none of its points.
 */
export function fromOriginal(track: Track, contours: Point[][], units: number, original: Point[][]): NewStrokePlan[] | null {
  if (!inPlace(contours, original)) {
    return null;
  }
  const all = samplesOf(track);
  const half = drawnWidth(units) / 2;
  const strokes = runsInside(track.points, contours).map(run => {
    const pulled = pullBack(all.slice(run.start, run.end + 1), run.start > 0, run.end < all.length - 1, half);
    return {samples: pulled.samples, kept: run.end - run.start + 1, head: pulled.head, tail: pulled.tail, middle: pulled.middle};
  });
  return strokes.length > 0 ? strokes : null;
}

/** The points at equal steps along a path, the first and the last included. */
function resample(path: Point[], steps: number): Point[] {
  const at = [0];
  for (let i = 1; i < path.length; i++) {
    at.push(at[i - 1] + length(path[i - 1], path[i]));
  }
  const total = at[at.length - 1];
  const out: Point[] = [];
  let seg = 1;
  for (let k = 0; k <= steps; k++) {
    const want = (total * k) / steps;
    while (seg < path.length - 1 && at[seg] < want) {
      seg += 1;
    }
    const long = at[seg] - at[seg - 1];
    const t = long === 0 ? 0 : (want - at[seg - 1]) / long;
    out.push({x: path[seg - 1].x + (path[seg].x - path[seg - 1].x) * t, y: path[seg - 1].y + (path[seg].y - path[seg - 1].y) * t});
  }
  return out;
}

const pathLength = (path: Point[]): number => path.reduce((sum, p, i) => (i === 0 ? 0 : sum + length(path[i - 1], p)), 0);

/** At most this many corners are compared when the two ends of an outline are looked for. */
const END_CORNERS = 600;

/**
 * A centre line estimated from an outline alone. The two corners that lie furthest apart, both along the outline and in
 * a straight line, are its ends. Both sides are walked from one end to the other in equal steps of about 4 px, and the
 * points halfway are taken. Both ends are then moved in by half the drawn width. Null when the outline is too small.
 */
export function estimate(contours: Point[][], units: number, pressure: number): NewStrokePlan[] | null {
  const around = (c: Point[]) => pathLength([...c, c[0]]);
  const ring = contours.filter(c => c.length >= 3).sort((a, b) => around(b) - around(a))[0];
  if (ring === undefined) {
    return null;
  }
  const n = ring.length;
  const along = [0];
  for (let i = 1; i <= n; i++) {
    along.push(along[i - 1] + length(ring[i - 1], ring[i % n]));
  }
  const step = Math.ceil(n / END_CORNERS);
  let best = {score: -1, i: 0, j: 0};
  for (let i = 0; i < n; i += step) {
    for (let j = i + step; j < n; j += step) {
      const arc = along[j] - along[i];
      const score = Math.min(arc, along[n] - arc) + length(ring[i], ring[j]);
      if (score > best.score) {
        best = {score, i, j};
      }
    }
  }
  const one = ring.slice(best.i, best.j + 1);
  const other = [...ring.slice(best.j), ...ring.slice(0, best.i + 1)].reverse();
  const steps = Math.max(1, Math.ceil(Math.max(pathLength(one), pathLength(other)) / ESTIMATE_STEP));
  const a = resample(one, steps);
  const b = resample(other, steps);
  const line = a.map((p, i) => ({x: Math.round((p.x + b[i].x) / 2), y: Math.round((p.y + b[i].y) / 2)}));
  const samples = samplesOf({points: line, pressures: line.map(() => pressure), angles: null, flags: null, marks: null});
  const pulled = pullBack(samples, true, true, drawnWidth(units) / 2);
  return pulled.samples.length < 2 ? null : [{samples: pulled.samples, kept: line.length, head: pulled.head, tail: pulled.tail, middle: pulled.middle}];
}

/** The middle one of some numbers, or PRESSURE when there are none. */
export function middlePressure(values: unknown[]): number {
  const sorted = values.filter((v): v is number => typeof v === 'number').sort((a, b) => a - b);
  return sorted.length === 0 ? PRESSURE : sorted[Math.floor(sorted.length / 2)];
}

