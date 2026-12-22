/**
 * The tone maths: the inside of a lassoed outline, and the lines and dots that fill it.
 * The rules being checked are in TASK-0002, "Find the inside of an outline and make the tone marks".
 */
import {
  CLOSE_GAP_CELLS,
  CORE_DARK_FROM,
  CORE_HALF_SHARE,
  CORE_HALF_TO,
  CORE_SOFT_END,
  DOT_LENGTH_PX,
  DOT_PITCH_PX,
  EDGE_MIN_MARK_PX,
  EDGE_WIDTH_PX,
  FREE_END_PX,
  LINE_WIDTH_PX,
  NO_FADE,
  PLAIN_PROFILE,
  REACH_SHARE,
  SOLID_LINE_PX,
  SOLID_PITCH_PX,
  HAND_AMOUNTS,
  LAYER_FROM,
  LAYER_TURNS,
  STROKE_LENGTH_PX,
  STROKE_SLANT_DEGREES,
  THIN_TOLERANCE_PX,
  TONE_CELL,
  dashLongest,
  edgeBandFrom,
  edgeLines,
  edgeMarks,
  edgeShare,
  fadeShare,
  findEdgeBand,
  findEdgeGround,
  findInside,
  findInsideBoth,
  wallMeasuresFor,
  handSeed,
  inRegion,
  isBentLine,
  piecesOf,
  profileShare,
  thinPath,
  toneLines,
  toneMarks,
  type Angle,
  type BentLine,
  type Boundary,
  type EdgeBand,
  type EdgeGround,
  type EdgeOptions,
  type Light,
  type Shadow,
  type EdgeToneOptions,
  type Fade,
  type FadeDirection,
  type FadeToward,
  type InnerShapes,
  type CloseGaps,
  type OutlineStroke,
  type Region,
  type ShadowProfile,
  type ToneLine,
  type ToneMark,
  type ToneOptions,
} from '../src/tone';
import type {Point} from '../src/geometry';
import {PATTERN_CHOICES, drawnElements} from '../src/plan';

/**
 * The limit for a speed test, in ms. The tests time real work with the wall clock, so a busy machine slows them: a 1000 ms
 * test failed once with parallel workers (TASK-0042), and a shared CI runner is slower still. They are there to catch a
 * slowdown of several times, so the limit is doubled, and doubled again on CI.
 */
function speedLimit(ms: number): number {
  return ms * (process.env.CI ? 4 : 2);
}


const PAGE = {width: 1404, height: 1872};

/** A square outline from (x0, y0) to (x1, y1) as four separate strokes. */
function squareStrokes(x0: number, y0: number, x1: number, y1: number, widthPx = 2): OutlineStroke[] {
  const a = {x: x0, y: y0};
  const b = {x: x1, y: y0};
  const c = {x: x1, y: y1};
  const d = {x: x0, y: y1};
  return [
    {points: [a, b], widthPx},
    {points: [b, c], widthPx},
    {points: [c, d], widthPx},
    {points: [d, a], widthPx},
  ];
}

/** The same square as one closed stroke. */
function squareLoop(x0: number, y0: number, x1: number, y1: number, widthPx = 2): OutlineStroke {
  return {
    points: [
      {x: x0, y: y0},
      {x: x1, y: y0},
      {x: x1, y: y1},
      {x: x0, y: y1},
      {x: x0, y: y0},
    ],
    widthPx,
  };
}

function regionOf(strokes: OutlineStroke[], closeGaps: CloseGaps = 'off', inner: InnerShapes = 'fill'): Region {
  const found = findInside(strokes, PAGE, {closeGaps, inner});
  if (!found.ok) {
    throw new Error('expected an area, got ' + found.reason);
  }
  return found.region;
}

/** The 300 x 300 px square most tests fill. */
const SQUARE = regionOf(squareStrokes(100, 100, 400, 400));

function opts(over: Partial<ToneOptions>): ToneOptions {
  return {pattern: 'lines', angle: 45, density: 30, size: 'medium', fade: NO_FADE, ...over};
}

function length(m: ToneMark): number {
  return Math.hypot(m.b.x - m.a.x, m.b.y - m.a.y);
}

/** The ink a set of lines puts down: the sum of length times width. */
function lineInk(marks: ToneMark[]): number {
  return marks.reduce((sum, m) => sum + length(m) * m.widthPx, 0);
}

/** Points along a mark, every half pixel, ends included. */
function pointsAlong(m: ToneMark): Point[] {
  const steps = Math.max(1, Math.ceil(length(m) * 2));
  const out: Point[] = [];
  for (let k = 0; k <= steps; k++) {
    out.push({x: m.a.x + ((m.b.x - m.a.x) * k) / steps, y: m.a.y + ((m.b.y - m.a.y) * k) / steps});
  }
  return out;
}

/** True when the point lies in the region or in a cell next to one (a diagonal mark can clip a cell corner between two samples). */
function nearRegion(region: Region, p: Point): boolean {
  for (const dx of [-1, 0, 1]) {
    for (const dy of [-1, 0, 1]) {
      if (inRegion(region, {x: p.x + dx * region.cell, y: p.y + dy * region.cell})) {
        return true;
      }
    }
  }
  return false;
}

/** The direction a mark runs, as an angle from 0 to 180 degrees with y pointing up as on paper. */
function directionOf(m: ToneMark): number {
  const deg = (Math.atan2(-(m.b.y - m.a.y), m.b.x - m.a.x) * 180) / Math.PI;
  return Math.round((deg + 360) % 180);
}

/** How many distinct lines the marks lie on, found from each mark's offset along the normal. */
function lineCount(marks: ToneMark[], angle: number): number {
  const t = (angle * Math.PI) / 180;
  const n = {x: Math.sin(t), y: Math.cos(t)};
  return new Set(marks.map(m => Math.round((m.a.x * n.x + m.a.y * n.y) * 100))).size;
}

/** A fade toward one side or corner, ending at `to` percent. */
function straight(direction: FadeDirection, to = 0): Fade {
  return {shape: 'straight', direction, toward: 'edges', to};
}

function mirrored(direction: FadeDirection, toward: FadeToward, to = 0): Fade {
  return {shape: 'mirrored', direction, toward, to};
}

function round(toward: FadeToward, to = 0): Fade {
  return {shape: 'round', direction: 'down', toward, to};
}

/** The unit vector toward each side and corner, with y pointing down as on the page. */
const TOWARD: Record<FadeDirection, Point> = {
  left: {x: -1, y: 0},
  right: {x: 1, y: 0},
  up: {x: 0, y: -1},
  down: {x: 0, y: 1},
  upLeft: {x: -Math.SQRT1_2, y: -Math.SQRT1_2},
  upRight: {x: Math.SQRT1_2, y: -Math.SQRT1_2},
  downLeft: {x: -Math.SQRT1_2, y: Math.SQRT1_2},
  downRight: {x: Math.SQRT1_2, y: Math.SQRT1_2},
};

/** The centres of the region's filled cells. Kept per region, because the fade tests ask for them at every sample. */
const centresOf = new WeakMap<Region, Point[]>();
function cellCentres(region: Region): Point[] {
  const kept = centresOf.get(region);
  if (kept) {
    return kept;
  }
  const out: Point[] = [];
  centresOf.set(region, out);
  for (let r = 0; r < region.rows; r++) {
    for (let c = 0; c < region.cols; c++) {
      if (region.cells[r * region.cols + c] === 1) {
        out.push({x: region.origin.x + (c + 0.5) * region.cell, y: region.origin.y + (r + 0.5) * region.cell});
      }
    }
  }
  return out;
}

/** How far the filled cells reach along a direction: the smallest and largest value of (corner · direction). */
function reachAlong(region: Region, direction: Point): {min: number; max: number} {
  let min = Infinity;
  let max = -Infinity;
  const half = region.cell / 2;
  for (const p of cellCentres(region)) {
    for (const dx of [-half, half]) {
      for (const dy of [-half, half]) {
        const v = (p.x + dx) * direction.x + (p.y + dy) * direction.y;
        min = Math.min(min, v);
        max = Math.max(max, v);
      }
    }
  }
  return {min, max};
}

/**
 * The fade share of a straight fade, as the task notes define it: 1 at the side the fade starts from, 0 at the side
 * it runs toward, measured over the filled cells. For left, right, up and down this is the share across the bounds.
 */
function straightShare(region: Region, direction: FadeDirection): (p: Point) => number {
  const axis = TOWARD[direction];
  const {min, max} = reachAlong(region, axis);
  return p => Math.min(1, Math.max(0, (max - (p.x * axis.x + p.y * axis.y)) / (max - min)));
}

/** The fade share of any fade, from the rules of TASK-0005. */
function shareOf(region: Region, fade: Fade): (p: Point) => number {
  if (fade.shape === 'none') {
    return () => 1;
  }
  if (fade.shape === 'round') {
    const b = region.bounds;
    const cx = (b.left + b.right) / 2;
    const cy = (b.top + b.bottom) / 2;
    const distance = (p: Point) => Math.hypot((p.x - cx) / ((b.right - b.left) / 2), (p.y - cy) / ((b.bottom - b.top) / 2));
    const half = region.cell / 2;
    let far = 0;
    for (const p of cellCentres(region)) {
      for (const dx of [-half, half]) {
        for (const dy of [-half, half]) {
          far = Math.max(far, distance({x: p.x + dx, y: p.y + dy}));
        }
      }
    }
    const outward = (p: Point) => Math.min(1, distance(p) / far);
    return fade.toward === 'middle' ? outward : p => 1 - outward(p);
  }
  const along = straightShare(region, fade.direction);
  if (fade.shape === 'straight') {
    return along;
  }
  const fromMiddle = (p: Point) => Math.abs(2 * along(p) - 1);
  return fade.toward === 'middle' ? fromMiddle : p => 1 - fromMiddle(p);
}

/** The share function of each straight fade asked for so far, per region: working one out reads every cell. */
const straightShares = new WeakMap<Region, Map<FadeDirection, (p: Point) => number>>();
function fadeShareAt(region: Region, direction: FadeDirection, p: Point): number {
  let known = straightShares.get(region);
  if (!known) {
    known = new Map();
    straightShares.set(region, known);
  }
  let share = known.get(direction);
  if (!share) {
    share = straightShare(region, direction);
    known.set(direction, share);
  }
  return share(p);
}

const bandOf = (share: number) => Math.min(9, Math.floor((1 - share) * 10));

/** Ink split by fade share into ten bands: band 0 is the dark tenth (share 0.9 to 1), band 9 the light tenth. */
function inkByBand(shareAt: (p: Point) => number, marks: ToneMark[], dots: boolean): number[] {
  const bands = new Array(10).fill(0);
  for (const m of marks) {
    if (dots) {
      bands[bandOf(shareAt({x: (m.a.x + m.b.x) / 2, y: m.a.y}))] += (Math.PI * m.widthPx * m.widthPx) / 4;
      continue;
    }
    const pts = pointsAlong(m);
    const each = (length(m) * m.widthPx) / pts.length;
    for (const p of pts) {
      bands[bandOf(shareAt(p))] += each;
    }
  }
  return bands;
}

/**
 * The share of each band's area that is ink: band 0 is the tenth of the fade nearest its start, band 9 the tenth at
 * its end. The bands of a corner, mirrored or round fade differ in area, so their ink is compared per unit of area.
 */
function inkShareByBand(region: Region, fade: Fade, marks: ToneMark[], dots: boolean): number[] {
  const shareAt = shareOf(region, fade);
  const area = new Array(10).fill(0);
  for (const p of cellCentres(region)) {
    area[bandOf(shareAt(p))] += region.cell * region.cell;
  }
  return inkByBand(shareAt, marks, dots).map((ink, k) => (area[k] > 0 ? ink / area[k] : 0));
}

const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;

/** A round outline as one closed stroke of 72 points. */
function circleLoop(cx: number, cy: number, radius: number, widthPx = 2): OutlineStroke {
  const points: Point[] = [];
  for (let k = 0; k <= 72; k++) {
    const a = (k * 2 * Math.PI) / 72;
    points.push({x: cx + radius * Math.cos(a), y: cy + radius * Math.sin(a)});
  }
  return {points, widthPx};
}

/** A short fingerprint of the marks: FNV-1a over every coordinate and width. Coordinates go to 4 decimals and the width as it is; with `decimals` given, all of them go to that many decimals. */
/* eslint-disable no-bitwise -- a hash works on the bits of whole numbers. */
function fingerprint(lines: ToneLine[], decimals?: number): string {
  const places = decimals ?? 4;
  let h = 0x811c9dc5;
  const add = (s: string) => {
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
  };
  for (const line of lines) {
    const pts = isBentLine(line) ? line.points : [line.a, line.b];
    add(isBentLine(line) ? (line.closed ? 'c' : 'o') : 'm');
    for (const p of pts) {
      add(p.x.toFixed(places) + ',' + p.y.toFixed(places) + ';');
    }
    add('w' + (decimals === undefined ? line.widthPx : line.widthPx.toFixed(decimals)));
  }
  return lines.length + ':' + h.toString(16);
}
/* eslint-enable no-bitwise */

describe('findInside', () => {
  it('finds one area the size of a square drawn as four strokes', () => {
    expect(SQUARE.areas).toBe(1);
    expect(SQUARE.cell).toBe(TONE_CELL);
    expect(Math.abs(SQUARE.areaPx - 300 * 300) / (300 * 300)).toBeLessThan(0.03);
    expect(Math.abs(SQUARE.bounds.left - 100)).toBeLessThanOrEqual(3);
    expect(Math.abs(SQUARE.bounds.top - 100)).toBeLessThanOrEqual(3);
    expect(Math.abs(SQUARE.bounds.right - 400)).toBeLessThanOrEqual(3);
    expect(Math.abs(SQUARE.bounds.bottom - 400)).toBeLessThanOrEqual(3);
    expect(inRegion(SQUARE, {x: 250, y: 250})).toBe(true);
    expect(inRegion(SQUARE, {x: 50, y: 250})).toBe(false);
    expect(inRegion(SQUARE, {x: 450, y: 450})).toBe(false);
  });

  it('gives the same result for the square drawn as one closed stroke', () => {
    const loop = regionOf([squareLoop(100, 100, 400, 400)]);
    expect(loop.areas).toBe(SQUARE.areas);
    expect(loop.areaPx).toBe(SQUARE.areaPx);
    expect(loop.bounds).toEqual(SQUARE.bounds);
  });

  /** A square whose top side has a gap of `gap` px in the middle. */
  function squareWithGap(gap: number): OutlineStroke[] {
    const mid = 250;
    return [
      {points: [{x: 100, y: 100}, {x: mid - gap / 2, y: 100}], widthPx: 2},
      {points: [{x: mid + gap / 2, y: 100}, {x: 400, y: 100}, {x: 400, y: 400}, {x: 100, y: 400}, {x: 100, y: 100}], widthPx: 2},
    ];
  }

  it('reports a 6 px gap as open with Close gaps Off and fills it with Small', () => {
    expect(findInside(squareWithGap(6), PAGE, {closeGaps: 'off', inner: 'fill'})).toEqual({ok: false, reason: 'open'});
    const small = findInside(squareWithGap(6), PAGE, {closeGaps: 'small', inner: 'fill'});
    expect(small.ok).toBe(true);
    if (small.ok) {
      expect(small.region.areas).toBe(1);
      expect(Math.abs(small.region.areaPx - 90000) / 90000).toBeLessThan(0.05);
    }
  });

  it('reports a 16 px gap as open with Small and fills it with Large', () => {
    expect(findInside(squareWithGap(16), PAGE, {closeGaps: 'small', inner: 'fill'})).toEqual({ok: false, reason: 'open'});
    const large = findInside(squareWithGap(16), PAGE, {closeGaps: 'large', inner: 'fill'});
    expect(large.ok).toBe(true);
    if (large.ok) {
      expect(Math.abs(large.region.areaPx - 90000) / 90000).toBeLessThan(0.05);
    }
  });

  it('answers open for a lone open line and nothing for no usable lines', () => {
    const line: OutlineStroke = {points: [{x: 100, y: 100}, {x: 300, y: 250}, {x: 500, y: 120}], widthPx: 3};
    expect(findInside([line], PAGE, {closeGaps: 'large', inner: 'fill'})).toEqual({ok: false, reason: 'open'});
    expect(findInside([], PAGE, {closeGaps: 'off', inner: 'fill'})).toEqual({ok: false, reason: 'nothing'});
    expect(findInside([{points: [{x: 5, y: 5}], widthPx: 2}], PAGE, {closeGaps: 'off', inner: 'fill'})).toEqual({ok: false, reason: 'nothing'});
  });

  describe('inner shapes', () => {
    const big = squareStrokes(100, 100, 400, 400);
    const middle = squareStrokes(175, 175, 325, 325);
    const small = squareStrokes(225, 225, 275, 275);
    const inRing = {x: 190, y: 250}; // between the middle and the small square
    const inMiddle = {x: 250, y: 250};
    const inBig = {x: 130, y: 250};

    it("'fill' tones both levels", () => {
      const r = regionOf([...big, ...middle], 'off', 'fill');
      expect(r.areas).toBe(2);
      expect(inRegion(r, inBig)).toBe(true);
      expect(inRegion(r, inMiddle)).toBe(true);
    });

    it("'skip' leaves the shape inside empty", () => {
      const r = regionOf([...big, ...middle], 'off', 'skip');
      expect(r.areas).toBe(1);
      expect(inRegion(r, inBig)).toBe(true);
      expect(inRegion(r, inMiddle)).toBe(false);
      expect(inRegion(r, {x: 200, y: 200})).toBe(false);
    });

    it("'skip' tones a third shape inside the second again", () => {
      const r = regionOf([...big, ...middle, ...small], 'off', 'skip');
      expect(r.areas).toBe(2);
      expect(inRegion(r, inBig)).toBe(true);
      expect(inRegion(r, inRing)).toBe(false);
      expect(inRegion(r, inMiddle)).toBe(true);
      const all = regionOf([...big, ...middle, ...small], 'off', 'fill');
      expect(all.areas).toBe(3);
      expect(inRegion(all, inRing)).toBe(true);
    });

    it("'skip' with Close gaps Large still tells the levels apart", () => {
      const r = regionOf([...big, ...middle, ...small], 'large', 'skip');
      expect(inRegion(r, inBig)).toBe(true);
      expect(inRegion(r, inRing)).toBe(false);
      expect(inRegion(r, inMiddle)).toBe(true);
    });
  });

  it('covers a thin line inside the area, so tone lines crossing it are not cut in two', () => {
    const fold: OutlineStroke = {points: [{x: 150, y: 251}, {x: 350, y: 251}], widthPx: 2};
    for (const closeGaps of ['off', 'small', 'large'] as CloseGaps[]) {
      const r = regionOf([...squareStrokes(100, 100, 400, 400), fold], closeGaps);
      expect(r.areas).toBe(1);
      const marks = toneMarks(r, opts({angle: 90, density: 30, size: 'medium'}));
      const crossing = marks.filter(m => m.a.x > 160 && m.a.x < 340);
      expect(crossing.length).toBeGreaterThan(10);
      for (const m of crossing) {
        expect(Math.min(m.a.y, m.b.y)).toBeLessThan(110);
        expect(Math.max(m.a.y, m.b.y)).toBeGreaterThan(390);
      }
    }
  });

  it('never tones a cell more than one cell beyond the outer edge of the outline', () => {
    const w = 4;
    const outer = {left: 100 - w / 2, top: 100 - w / 2, right: 400 + w / 2, bottom: 400 + w / 2};
    for (const closeGaps of ['off', 'small', 'large'] as CloseGaps[]) {
      const r = regionOf(squareStrokes(100, 100, 400, 400, w), closeGaps);
      const beyond: string[] = [];
      for (let row = 0; row < r.rows; row++) {
        for (let col = 0; col < r.cols; col++) {
          if (r.cells[row * r.cols + col] === 1) {
            const x = r.origin.x + col * r.cell;
            const y = r.origin.y + row * r.cell;
            if (x < outer.left - r.cell || y < outer.top - r.cell || x + r.cell > outer.right + r.cell || y + r.cell > outer.bottom + r.cell) {
              beyond.push(`${closeGaps}: ${x},${y}`);
            }
          }
        }
      }
      expect(beyond).toEqual([]);
    }
  });

  it('does not let the page edge close an outline, and never tones off the page', () => {
    // Three sides of a square that leans on the top-left corner of the page: open, because the page edge is no line.
    const threeSides: OutlineStroke = {points: [{x: 200, y: 0}, {x: 200, y: 200}, {x: 0, y: 200}], widthPx: 2};
    expect(findInside([threeSides], PAGE, {closeGaps: 'off', inner: 'fill'})).toEqual({ok: false, reason: 'open'});
    // A closed square running past the page edge is filled on the page only.
    const r = regionOf(squareStrokes(-50, -50, 200, 200));
    expect(r.bounds.left).toBe(0);
    expect(r.bounds.top).toBe(0);
    expect(inRegion(r, {x: -10, y: 50})).toBe(false);
  });

  it('closes gaps of the sizes CLOSE_GAP_CELLS promises', () => {
    expect(CLOSE_GAP_CELLS).toEqual({off: 0, small: 2, large: 5});
  });

  describe('underInk (white tone stops at the edge of the ink)', () => {
    /** The distance from a point to the segment from a to b. */
    function toSegment(p: Point, a: Point, b: Point): number {
      const vx = b.x - a.x;
      const vy = b.y - a.y;
      const lengthSq = vx * vx + vy * vy;
      const t = lengthSq > 0 ? Math.min(1, Math.max(0, ((p.x - a.x) * vx + (p.y - a.y) * vy) / lengthSq)) : 0;
      return Math.hypot(p.x - (a.x + t * vx), p.y - (a.y + t * vy));
    }
    /** How many cells of the region are ink: their centre lies within half the stroke width (at least half a cell) of a line. */
    function inkCellsIn(region: Region, strokes: OutlineStroke[]): number {
      let count = 0;
      for (let row = 0; row < region.rows; row++) {
        for (let col = 0; col < region.cols; col++) {
          if (region.cells[row * region.cols + col] !== 1) {
            continue;
          }
          const centre = {x: region.origin.x + (col + 0.5) * region.cell, y: region.origin.y + (row + 0.5) * region.cell};
          const isInk = strokes.some(s => {
            const radius = Math.max(s.widthPx / 2, region.cell / 2);
            return s.points.slice(1).some((p, k) => toSegment(centre, s.points[k], p) <= radius);
          });
          if (isInk) {
            count++;
          }
        }
      }
      return count;
    }
    const found = (strokes: OutlineStroke[], closeGaps: CloseGaps, underInk?: boolean): Region => {
      const result = findInside(strokes, PAGE, underInk === undefined ? {closeGaps, inner: 'fill'} : {closeGaps, inner: 'fill', underInk});
      if (!result.ok) {
        throw new Error('expected an area, got ' + result.reason);
      }
      return result.region;
    };

    it.each([2, 6])('with %i px lines: the default reaches under the ink, underInk false puts no ink cell in the region', widthPx => {
      const strokes = squareStrokes(100, 100, 400, 400, widthPx);
      const under = found(strokes, 'off');
      const edge = found(strokes, 'off', false);
      expect(found(strokes, 'off', true)).toEqual(under);
      expect(inkCellsIn(under, strokes)).toBeGreaterThan(0);
      expect(inkCellsIn(edge, strokes)).toBe(0);
      // The region still fills the inside up to the ink: it loses only the ring of cells under the lines.
      expect(edge.areaPx).toBeLessThan(under.areaPx);
      const inner = (300 - widthPx) * (300 - widthPx);
      expect(Math.abs(edge.areaPx - inner) / inner).toBeLessThan(0.03);
      expect(inRegion(edge, {x: 250, y: 250})).toBe(true);
    });

    it('with Close gaps: the tone grows back to the lines but not under them', () => {
      const strokes = squareStrokes(100, 100, 400, 400, 2);
      for (const closeGaps of ['small', 'large'] as const) {
        const under = found(strokes, closeGaps);
        const edge = found(strokes, closeGaps, false);
        expect(inkCellsIn(under, strokes)).toBeGreaterThan(0);
        expect(inkCellsIn(edge, strokes)).toBe(0);
        expect(Math.abs(edge.areaPx - 298 * 298) / (298 * 298)).toBeLessThan(0.03);
      }
    });
  });
});

describe('toneMarks: lines', () => {
  const angles: Angle[] = [0, 45, 90, 135];

  it.each(angles)('at %i degrees: marks lie in the region and run the right way, as many lines as fit', angle => {
    const marks = toneMarks(SQUARE, opts({angle, density: 30, size: 'medium'}));
    expect(marks.length).toBeGreaterThan(0);
    for (const m of marks) {
      expect(m.widthPx).toBe(LINE_WIDTH_PX.medium);
      expect(directionOf(m)).toBe(angle);
      expect(length(m)).toBeGreaterThanOrEqual(1 - 1e-9);
      expect(pointsAlong(m).every(p => nearRegion(SQUARE, p))).toBe(true);
      expect(inRegion(SQUARE, m.a)).toBe(true);
      expect(inRegion(SQUARE, m.b)).toBe(true);
    }
    // Lines are width / density apart across the region: 300 px level or upright, 300 x root 2 px on the diagonal.
    const spacing = LINE_WIDTH_PX.medium / 0.3;
    const across = angle % 90 === 0 ? 300 : 300 * Math.SQRT2;
    expect(Math.abs(lineCount(marks, angle) - across / spacing)).toBeLessThanOrEqual(3);
  });

  it.each([10, 30, 60, 100])('covers %i %% of the area with ink, within 15 %%', density => {
    for (const angle of angles) {
      for (const size of ['fine', 'medium', 'coarse'] as const) {
        const ink = lineInk(toneMarks(SQUARE, opts({angle, density, size})));
        const want = (density / 100) * SQUARE.areaPx;
        expect(Math.abs(ink - want) / want).toBeLessThan(0.15);
      }
    }
  });

  it('holds the density between 10 % and 100 %', () => {
    expect(toneMarks(SQUARE, opts({density: 0}))).toEqual(toneMarks(SQUARE, opts({density: 10})));
    expect(toneMarks(SQUARE, opts({density: 150}))).toEqual(toneMarks(SQUARE, opts({density: 100})));
  });

  it('crossed: two directions, about the same ink as lines at the same density', () => {
    for (const angle of angles) {
      const crossed = toneMarks(SQUARE, opts({pattern: 'crossed', angle, density: 30}));
      const directions = new Set(crossed.map(directionOf));
      expect([...directions].sort((a, b) => a - b)).toEqual([angle, (angle + 90) % 180].sort((a, b) => a - b));
      const lines = toneMarks(SQUARE, opts({pattern: 'lines', angle, density: 30}));
      expect(Math.abs(lineInk(crossed) - lineInk(lines)) / lineInk(lines)).toBeLessThan(0.15);
    }
  });

  it.each(angles)('at %i degrees: coarse line ends stay half a line width inside the outer edge of the outline', angle => {
    // The square's line is 2 px wide on x and y = 100 and 400, so its outer edge is at 99 and 401.
    const width = LINE_WIDTH_PX.coarse;
    const toEdge = (p: Point) => Math.min(p.x - 99, 401 - p.x, p.y - 99, 401 - p.y);
    for (const density of [30, 100]) {
      const marks = toneMarks(SQUARE, opts({angle, density, size: 'coarse'}));
      expect(marks.length).toBeGreaterThan(0);
      // No end point lies closer than half the line width, less one cell, to the outer edge.
      const tooClose = marks.filter(m => toEdge(m.a) < width / 2 - TONE_CELL || toEdge(m.b) < width / 2 - TONE_CELL);
      expect(tooClose).toEqual([]);
      // The tip of the pen's round end, half a line width beyond each end along the line, stays inside the outer edge.
      const tips = marks.flatMap(m => {
        const len = length(m);
        const ux = (m.b.x - m.a.x) / len;
        const uy = (m.b.y - m.a.y) / len;
        return [
          {x: m.a.x - (ux * width) / 2, y: m.a.y - (uy * width) / 2},
          {x: m.b.x + (ux * width) / 2, y: m.b.y + (uy * width) / 2},
        ];
      });
      expect(tips.filter(p => toEdge(p) < 0)).toEqual([]);
    }
  });

  it('pulls each end of a run in by half the line width', () => {
    // A level coarse line across the square: the run is found from x = 100 to 399, and drawn from 102 to 397.
    expect(SQUARE.bounds).toEqual({left: 100, top: 100, right: 400, bottom: 400});
    const marks = toneMarks(SQUARE, opts({angle: 0, density: 30, size: 'coarse'}));
    const xs = marks.map(m => [Math.min(m.a.x, m.b.x), Math.max(m.a.x, m.b.x)]);
    expect(Math.min(...xs.map(x => x[0]))).toBeCloseTo(102, 6);
    expect(Math.max(...xs.map(x => x[1]))).toBeCloseTo(397, 6);
  });

  it('keeps every mark out of the notch of an L shape', () => {
    // An L: the notch is the square from (250, 100) to (400, 250).
    const ell: OutlineStroke = {
      points: [
        {x: 100, y: 100},
        {x: 250, y: 100},
        {x: 250, y: 250},
        {x: 400, y: 250},
        {x: 400, y: 400},
        {x: 100, y: 400},
        {x: 100, y: 100},
      ],
      widthPx: 2,
    };
    const r = regionOf([ell]);
    expect(r.areas).toBe(1);
    const inNotch = (p: Point) => p.x > 252 && p.y < 248 && p.x < 400 && p.y > 100;
    for (const pattern of ['lines', 'crossed', 'dots'] as const) {
      for (const angle of angles) {
        const marks = toneMarks(r, opts({pattern, angle, density: 60, size: 'fine'}));
        expect(marks.length).toBeGreaterThan(0);
        const crossing = marks.filter(m => pointsAlong(m).some(inNotch));
        expect(crossing).toEqual([]);
      }
    }
  });
});

describe('toneMarks: dots', () => {
  it.each([0, 45] as Angle[])('at %i degrees: centres in the region, count near area / pitch squared, sizes by the formula', angle => {
    for (const size of ['fine', 'medium', 'coarse'] as const) {
      const pitch = DOT_PITCH_PX[size];
      const marks = toneMarks(SQUARE, opts({pattern: 'dots', angle, density: 30, size}));
      const want = SQUARE.areaPx / (pitch * pitch);
      // The grid can hold one row and one column more or fewer than the area alone gives.
      expect(Math.abs(marks.length - want)).toBeLessThanOrEqual(2 * Math.sqrt(want) + 1);
      const diameter = pitch * Math.sqrt((4 * 0.3) / Math.PI);
      for (const m of marks) {
        expect(m.b.x - m.a.x).toBeCloseTo(1, 9);
        expect(m.b.y).toBe(m.a.y);
        expect(inRegion(SQUARE, {x: (m.a.x + m.b.x) / 2, y: m.a.y})).toBe(true);
        // A dot near the outline may be made smaller to fit: three quarters or half of the formula's size.
        expect([1, 0.75, 0.5].some(share => Math.abs(m.widthPx - share * diameter) < 1e-9)).toBe(true);
      }
    }
  });

  /** A circle-like outline: 64 points on a circle of radius 150 around (300, 300). */
  const CIRCLE = regionOf([
    {
      points: Array.from({length: 65}, (_, k) => ({x: 300 + 150 * Math.cos((k * Math.PI) / 32), y: 300 + 150 * Math.sin((k * Math.PI) / 32)})),
      widthPx: 2,
    },
  ]);

  describe.each([
    ['a square', SQUARE, (p: Point, margin: number) => Math.min(p.x - 100, 400 - p.x, p.y - 100, 400 - p.y) >= margin],
    ['a circle', CIRCLE, (p: Point, margin: number) => 150 - Math.hypot(p.x - 300, p.y - 300) >= margin],
  ] as [string, Region, (p: Point, margin: number) => boolean][])('coarse dots at 50 %% in %s', (_name, region, inside) => {
    const formula = 24 * Math.sqrt((4 * 0.5) / Math.PI);
    const centreOf = (m: ToneMark) => ({x: (m.a.x + m.b.x) / 2, y: m.a.y});
    for (const angle of [0, 45] as Angle[]) {
      for (const fade of [NO_FADE, straight('right')]) {
        const marks = toneMarks(region, opts({pattern: 'dots', angle, density: 50, size: 'coarse', fade}));

        it(`fit in the region (angle ${angle}, fade ${fade.shape})`, () => {
          expect(marks.length).toBeGreaterThan(20);
          const sticking = marks.filter(m => {
            const c = centreOf(m);
            const r = (0.85 * m.widthPx) / 2;
            return [0, 1, 2, 3, 4, 5, 6, 7].some(k => !inRegion(region, {x: c.x + r * Math.cos((k * Math.PI) / 4), y: c.y + r * Math.sin((k * Math.PI) / 4)}));
          });
          expect(sticking).toEqual([]);
          expect(marks.every(m => m.widthPx >= 1.5)).toBe(true);
        });

      }
    }

    it("keep the formula's size well inside, and shrink near the edge", () => {
      const all = ([0, 45] as Angle[]).flatMap(angle => toneMarks(region, opts({pattern: 'dots', angle, density: 50, size: 'coarse'})));
      const wellInside = all.filter(m => inside(centreOf(m), formula));
      expect(wellInside.length).toBeGreaterThan(20);
      for (const m of wellInside) {
        expect(m.widthPx).toBeCloseTo(formula, 9);
      }
      const shrunk = all.filter(m => m.widthPx < formula - 1e-9);
      expect(shrunk.length).toBeGreaterThan(0);
      for (const m of shrunk) {
        expect([0.75 * formula, 0.5 * formula].some(d => Math.abs(m.widthPx - d) < 1e-9)).toBe(true);
      }
    });
  });

  it('puts one dot at the centre of the bounds, and 0 and 90 degrees give the same grid', () => {
    const b = SQUARE.bounds;
    const centre = {x: (b.left + b.right) / 2, y: (b.top + b.bottom) / 2};
    const at0 = toneMarks(SQUARE, opts({pattern: 'dots', angle: 0}));
    expect(at0.some(m => Math.abs((m.a.x + m.b.x) / 2 - centre.x) < 1e-9 && Math.abs(m.a.y - centre.y) < 1e-9)).toBe(true);
    const key = (m: ToneMark) => `${Math.round(m.a.x * 100)},${Math.round(m.a.y * 100)}`;
    const set0 = new Set(at0.map(key));
    const at90 = toneMarks(SQUARE, opts({pattern: 'dots', angle: 90}));
    expect(at90.length).toBe(at0.length);
    expect(at90.every(m => set0.has(key(m)))).toBe(true);
  });

  it('caps the dot size at 1.1 times the pitch at 100 %', () => {
    for (const size of ['fine', 'medium', 'coarse'] as const) {
      const marks = toneMarks(SQUARE, opts({pattern: 'dots', density: 100, size}));
      expect(marks.some(m => Math.abs(m.widthPx - 1.1 * DOT_PITCH_PX[size]) < 1e-9)).toBe(true);
      for (const m of marks) {
        expect([1, 0.75, 0.5].some(share => Math.abs(m.widthPx - share * 1.1 * DOT_PITCH_PX[size]) < 1e-9)).toBe(true);
      }
    }
  });
});

describe('toneMarks: fade', () => {
  const sides: FadeDirection[] = ['left', 'right', 'up', 'down'];
  const corners: FadeDirection[] = ['upLeft', 'upRight', 'downLeft', 'downRight'];
  /** The angle of the lines that run across a fade in this direction, and of the lines that run along it. */
  const ACROSS: Record<FadeDirection, Angle> = {up: 0, down: 0, left: 90, right: 90, upLeft: 45, downRight: 45, upRight: 135, downLeft: 135};
  const ALONG: Record<FadeDirection, Angle> = {up: 90, down: 90, left: 0, right: 0, upLeft: 135, downRight: 135, upRight: 45, downLeft: 45};
  const isCorner = (d: FadeDirection) => corners.includes(d);
  type Kind = {name: string; options: (d: FadeDirection) => ToneOptions};
  const kinds: Kind[] = [
    {name: 'lines across the fade', options: d => opts({angle: ACROSS[d], fade: straight(d)})},
    {name: 'lines along the fade', options: d => opts({angle: ALONG[d], fade: straight(d)})},
    {name: 'lines at 45° to the fade', options: d => opts({angle: isCorner(d) ? 0 : 135, fade: straight(d)})},
    {name: 'crossed lines', options: d => opts({pattern: 'crossed', angle: 45, fade: straight(d)})},
    {name: 'dots', options: d => opts({pattern: 'dots', angle: 45, fade: straight(d)})},
  ];

  /** Nothing lies past the cut-off each rule sets. */
  function expectNothingPastTheCutOff(kind: Kind, direction: FadeDirection, o: ToneOptions, marks: ToneMark[]): void {
    for (const m of marks) {
      const pts = o.pattern === 'dots' ? [{x: (m.a.x + m.b.x) / 2, y: m.a.y}] : [m.a, m.b];
      for (const p of pts) {
        const f = fadeShareAt(SQUARE, direction, p);
        if (o.pattern === 'dots') {
          expect(m.widthPx).toBeGreaterThanOrEqual(1.5);
        } else if (kind.name === 'lines across the fade') {
          expect(f).toBeGreaterThanOrEqual(0.1); // at 30 %, the lines stop where 0.3 x share falls under 0.04
        } else {
          expect(f).toBeGreaterThanOrEqual(1 / 16 - 1e-9); // the lowest line threshold is (0 + 0.5) / 8
        }
      }
    }
  }

  for (const kind of kinds) {
    it.each(sides)(`${kind.name}, fading %s: the dark half holds clearly more ink, the light tenth almost none`, direction => {
      const o = kind.options(direction);
      const marks = toneMarks(SQUARE, o);
      const bands = inkByBand(p => fadeShareAt(SQUARE, direction, p), marks, o.pattern === 'dots');
      const dark = bands.slice(0, 5).reduce((a, b) => a + b, 0);
      const light = bands.slice(5).reduce((a, b) => a + b, 0);
      expect(dark).toBeGreaterThan(2 * light);
      // The light tenth gets under a tenth of the ink of the dark tenth.
      expect(bands[9]).toBeLessThan(0.1 * bands[0]);
      expectNothingPastTheCutOff(kind, direction, o, marks);
    });

    it.each(corners)(`${kind.name}, fading to the corner %s: the dark end is clearly darker, the light end almost empty`, direction => {
      const o = kind.options(direction);
      const marks = toneMarks(SQUARE, o);
      expect(marks.length).toBeGreaterThan(10);
      const bands = inkShareByBand(SQUARE, o.fade, marks, o.pattern === 'dots');
      // The three dark tenths average 85 % of the chosen density, the three light tenths 15 %.
      expect(mean(bands.slice(0, 3))).toBeGreaterThan(3 * mean(bands.slice(7)));
      expect(bands[9]).toBeLessThan(0.2 * mean(bands.slice(0, 3)));
      // The dark end has close to the chosen 30 % of ink.
      expect(mean(bands.slice(0, 3))).toBeGreaterThan(0.18);
      expect(mean(bands.slice(0, 3))).toBeLessThan(0.3);
      expectNothingPastTheCutOff(kind, direction, o, marks);
    });
  }

  it('moves lines across the fade further apart toward the light side', () => {
    const marks = toneMarks(SQUARE, opts({angle: 0, fade: straight('down'), density: 50}));
    const ys = [...new Set(marks.map(m => m.a.y))].sort((a, b) => a - b);
    expect(ys.length).toBeGreaterThan(5);
    for (let k = 2; k < ys.length; k++) {
      expect(ys[k] - ys[k - 1]).toBeGreaterThan(ys[k - 1] - ys[k - 2] - 1e-9);
    }
  });

  it('moves 45° lines further apart toward the corner they fade to', () => {
    // 45° lines ("/") run across a fade toward the bottom right; their place along that direction is (x + y) / √2.
    const marks = toneMarks(SQUARE, opts({angle: 45, fade: straight('downRight'), density: 50}));
    const places = [...new Set(marks.map(m => Math.round(((m.a.x + m.a.y) / Math.SQRT2) * 1e6) / 1e6))].sort((a, b) => a - b);
    expect(places.length).toBeGreaterThan(8);
    for (let k = 2; k < places.length; k++) {
      expect(places[k] - places[k - 1]).toBeGreaterThan(places[k - 1] - places[k - 2] - 1e-6);
    }
  });

  it('makes dots smaller toward the light side', () => {
    const marks = toneMarks(SQUARE, opts({pattern: 'dots', angle: 0, fade: straight('right'), density: 60}));
    for (const m of marks) {
      const f = fadeShareAt(SQUARE, 'right', {x: (m.a.x + m.b.x) / 2, y: m.a.y});
      expect(m.widthPx).toBeCloseTo(Math.min(1.1 * 16, 16 * Math.sqrt((4 * 0.6 * f) / Math.PI)), 9);
    }
  });

  it('measures a corner fade over the area itself, so a round area starts at the full density', () => {
    // A circle 300 px across. Its box is 300 px square, and the circle does not reach the box's corners.
    const circle = regionOf([circleLoop(400, 400, 150)]);
    const marks = toneMarks(circle, opts({angle: 45, fade: straight('downRight'), density: 50}));
    const places = [...new Set(marks.map(m => Math.round(((m.a.x + m.a.y) / Math.SQRT2) * 1e6) / 1e6))].sort((a, b) => a - b);
    const pitch = LINE_WIDTH_PX.medium / 0.5;
    // The first line sits half a pitch inside the circle's own top-left edge, and the next a full-density pitch on.
    const start = reachAlong(circle, TOWARD.downRight).min;
    expect(places[0] - start).toBeCloseTo(pitch / 2, 6);
    expect(places[1] - places[0]).toBeLessThan(1.05 * pitch);
    // Measured over the box, the tone at that edge would be 85 % of the density and the lines 1.17 pitches apart.
    expect(start).toBeGreaterThan(reachAlong(SQUARE, TOWARD.downRight).min);
  });
});

describe('toneMarks: mirrored fade', () => {
  /** Ink in the left, middle and right third of the square, for a fade along the level line. */
  function thirds(marks: ToneMark[], dots: boolean): number[] {
    const out = [0, 0, 0];
    const third = (p: Point) => Math.min(2, Math.max(0, Math.floor((p.x - SQUARE.bounds.left) / ((SQUARE.bounds.right - SQUARE.bounds.left) / 3))));
    for (const m of marks) {
      if (dots) {
        out[third({x: (m.a.x + m.b.x) / 2, y: m.a.y})] += (Math.PI * m.widthPx * m.widthPx) / 4;
        continue;
      }
      const pts = pointsAlong(m);
      for (const p of pts) {
        out[third(p)] += (length(m) * m.widthPx) / pts.length;
      }
    }
    return out;
  }
  const kinds: {name: string; over: Partial<ToneOptions>}[] = [
    {name: 'lines across the fade', over: {angle: 90}},
    {name: 'lines along the fade', over: {angle: 0}},
    {name: 'crossed lines', over: {pattern: 'crossed', angle: 45}},
    {name: 'dots', over: {pattern: 'dots', angle: 0}},
  ];

  it.each(kinds)('$name, toward the edges: dark in the middle, light at both sides, and the same on both sides', ({over}) => {
    const o = opts({...over, density: 40, fade: mirrored('right', 'edges')});
    const marks = toneMarks(SQUARE, o);
    const [left, middle, right] = thirds(marks, o.pattern === 'dots');
    // The middle third averages 83 % of the density, each outer third 33 %.
    expect(middle).toBeGreaterThan(1.8 * left);
    expect(middle).toBeGreaterThan(1.8 * right);
    expect(Math.abs(left - right)).toBeLessThan(0.15 * Math.max(left, right));
    const bands = inkShareByBand(SQUARE, o.fade, marks, o.pattern === 'dots');
    expect(mean(bands.slice(0, 3))).toBeGreaterThan(3 * mean(bands.slice(7)));
  });

  it.each(kinds)('$name, toward the middle: light in the middle, dark at both sides', ({over}) => {
    const o = opts({...over, density: 40, fade: mirrored('right', 'middle')});
    const marks = toneMarks(SQUARE, o);
    const [left, middle, right] = thirds(marks, o.pattern === 'dots');
    // Each outer third averages 67 % of the density, the middle third 17 %.
    expect(left).toBeGreaterThan(2.5 * middle);
    expect(right).toBeGreaterThan(2.5 * middle);
    expect(Math.abs(left - right)).toBeLessThan(0.15 * Math.max(left, right));
    const bands = inkShareByBand(SQUARE, o.fade, marks, o.pattern === 'dots');
    expect(mean(bands.slice(0, 3))).toBeGreaterThan(3 * mean(bands.slice(7)));
  });

  it.each(['edges', 'middle'] as FadeToward[])('places lines across the fade evenly about the middle line (toward the %s)', toward => {
    const marks = toneMarks(SQUARE, opts({angle: 90, density: 50, fade: mirrored('right', toward)}));
    const xs = [...new Set(marks.map(m => Math.round(m.a.x * 1e6) / 1e6))].sort((a, b) => a - b);
    expect(xs.length).toBeGreaterThan(10);
    const middle = (SQUARE.bounds.left + SQUARE.bounds.right) / 2;
    for (let k = 0; k < xs.length; k++) {
      expect(xs[k] - middle).toBeCloseTo(middle - xs[xs.length - 1 - k], 5);
    }
    // The lines are closest together where the tone is darkest.
    const gaps = xs.slice(1).map((x, k) => x - xs[k]);
    const smallest = gaps.indexOf(Math.min(...gaps));
    if (toward === 'edges') {
      expect(Math.abs(xs[smallest] - middle)).toBeLessThan(10);
    } else {
      expect(Math.min(xs[smallest] - SQUARE.bounds.left, SQUARE.bounds.right - xs[smallest + 1])).toBeLessThan(10);
    }
  });

  it('gives the same marks for a direction and the direction opposite it', () => {
    for (const [one, other] of [
      ['left', 'right'],
      ['up', 'down'],
      ['upLeft', 'downRight'],
      ['upRight', 'downLeft'],
    ] as [FadeDirection, FadeDirection][]) {
      for (const pattern of ['lines', 'crossed', 'dots'] as const) {
        const a = toneMarks(SQUARE, opts({pattern, angle: 45, fade: mirrored(one, 'edges')}));
        const b = toneMarks(SQUARE, opts({pattern, angle: 45, fade: mirrored(other, 'edges')}));
        expect(a.length).toBe(b.length);
        expect(lineInk(a)).toBeCloseTo(lineInk(b), 6);
      }
    }
  });

  it('runs along a corner direction too', () => {
    const o = opts({pattern: 'dots', angle: 0, density: 40, fade: mirrored('upRight', 'edges')});
    const bands = inkShareByBand(SQUARE, o.fade, toneMarks(SQUARE, o), true);
    expect(mean(bands.slice(0, 3))).toBeGreaterThan(3 * mean(bands.slice(7)));
  });
});

describe('toneMarks: round fade', () => {
  const CIRCLE = regionOf([circleLoop(400, 400, 150)]);
  const kinds: {name: string; over: Partial<ToneOptions>}[] = [
    {name: 'lines', over: {angle: 45}},
    {name: 'crossed lines', over: {pattern: 'crossed', angle: 0}},
    {name: 'dots', over: {pattern: 'dots', angle: 45}},
  ];
  /** The share of the area that is ink within `inner` of the centre, and beyond `outer`, as shares of the radius. */
  function centreAndRim(region: Region, marks: ToneMark[], dots: boolean, radius: number, inner: number, outer: number): {centre: number; rim: number} {
    const b = region.bounds;
    const from = (p: Point) => Math.hypot(p.x - (b.left + b.right) / 2, p.y - (b.top + b.bottom) / 2) / radius;
    const zone = (p: Point) => (from(p) < inner ? 0 : from(p) > outer ? 1 : 2);
    const ink = [0, 0, 0];
    const area = [0, 0, 0];
    for (const p of cellCentres(region)) {
      area[zone(p)] += region.cell * region.cell;
    }
    for (const m of marks) {
      if (dots) {
        ink[zone({x: (m.a.x + m.b.x) / 2, y: m.a.y})] += (Math.PI * m.widthPx * m.widthPx) / 4;
        continue;
      }
      const pts = pointsAlong(m);
      for (const p of pts) {
        ink[zone(p)] += (length(m) * m.widthPx) / pts.length;
      }
    }
    return {centre: ink[0] / area[0], rim: ink[1] / area[1]};
  }

  it.each(kinds)('$name, toward the edges: dark in the middle of a circle, light all round its edge', ({over}) => {
    const o = opts({...over, density: 40, fade: round('edges')});
    const marks = toneMarks(CIRCLE, o);
    const {centre, rim} = centreAndRim(CIRCLE, marks, o.pattern === 'dots', 150, 0.4, 0.8);
    // Within 0.4 of the radius the tone averages 73 % of the density; beyond 0.8 it averages 10 %.
    expect(centre).toBeGreaterThan(4 * rim);
    expect(centre).toBeGreaterThan(0.2);
    const bands = inkShareByBand(CIRCLE, o.fade, marks, o.pattern === 'dots');
    expect(mean(bands.slice(0, 3))).toBeGreaterThan(3 * mean(bands.slice(7)));
  });

  it.each(kinds)('$name, toward the middle: light in the middle of a circle, dark all round its edge', ({over}) => {
    const o = opts({...over, density: 40, fade: round('middle')});
    const marks = toneMarks(CIRCLE, o);
    const {centre, rim} = centreAndRim(CIRCLE, marks, o.pattern === 'dots', 150, 0.4, 0.8);
    // Within 0.4 of the radius the tone averages 27 % of the density; beyond 0.8 it averages 90 %.
    expect(rim).toBeGreaterThan(2.5 * centre);
    const bands = inkShareByBand(CIRCLE, o.fade, marks, o.pattern === 'dots');
    expect(mean(bands.slice(0, 3))).toBeGreaterThan(3 * mean(bands.slice(7)));
  });

  it('is an ellipse with the proportions of the area: a wide area fades evenly toward all four sides', () => {
    // 400 x 200 px. Dots 60 px from the centre toward the top are as small as dots 120 px toward the side.
    const wide = regionOf([squareLoop(100, 100, 500, 300)]);
    const marks = toneMarks(wide, opts({pattern: 'dots', angle: 0, density: 50, size: 'fine', fade: round('edges')}));
    const sizeNear = (x: number, y: number) => {
      const near = marks.filter(m => Math.hypot((m.a.x + m.b.x) / 2 - x, m.a.y - y) < 8);
      expect(near.length).toBeGreaterThan(0);
      return mean(near.map(m => m.widthPx));
    };
    expect(sizeNear(300, 140)).toBeCloseTo(sizeNear(420, 200), 0);
    expect(sizeNear(300, 200)).toBeGreaterThan(1.3 * sizeNear(300, 140));
  });

  it('does not use the direction', () => {
    const a = toneMarks(CIRCLE, opts({fade: {shape: 'round', direction: 'left', toward: 'edges', to: 0}}));
    const b = toneMarks(CIRCLE, opts({fade: {shape: 'round', direction: 'downRight', toward: 'edges', to: 0}}));
    expect(a).toEqual(b);
  });
});

describe('toneMarks: outline and lit fades', () => {
  function outline(toward: FadeToward, to = 0): Fade {
    return {shape: 'outline', direction: 'down', toward, to};
  }
  function lit(direction: FadeDirection, to = 0): Fade {
    return {shape: 'lit', direction, toward: 'edges', to};
  }
  /** A closed outline through these corners. */
  function polygon(corners: [number, number][]): OutlineStroke {
    return {points: [...corners, corners[0]].map(([x, y]) => ({x, y})), widthPx: 2};
  }
  function shareAt(region: Region, fade: Fade): (x: number, y: number) => number {
    const share = fadeShare(region, fade);
    if (!share) {
      throw new Error('expected a fade');
    }
    return (x, y) => share({x, y});
  }

  /** 600 x 100 px. */
  const LONG = regionOf([squareLoop(100, 100, 700, 200)]);
  /** A thin part, 300 x 40 px, joined to the middle of the left side of a wide part, 200 x 200 px. */
  const THIN_AND_WIDE = regionOf([
    polygon([
      [100, 280],
      [400, 280],
      [400, 200],
      [600, 200],
      [600, 400],
      [400, 400],
      [400, 320],
      [100, 320],
    ]),
  ]);
  /** A pipe 60 px wide bent at a right angle: across from x 100 to 400, then down from y 100 to 500. */
  const BENT = regionOf([
    polygon([
      [100, 100],
      [400, 100],
      [400, 500],
      [340, 500],
      [340, 160],
      [100, 160],
    ]),
  ]);

  it('Outline toward Middle: the chosen density at a wall, the "Fade to" density on the centre line', () => {
    const share = shareAt(LONG, outline('middle'));
    expect(share(400, 101)).toBeGreaterThan(0.9);
    expect(share(400, 199)).toBeGreaterThan(0.9);
    expect(share(400, 150)).toBeLessThan(0.05);
    // Halfway between wall and centre line, halfway along the fade.
    expect(share(400, 125)).toBeCloseTo(0.5, 1);
  });

  it('Outline toward Edges: the other way round', () => {
    const share = shareAt(LONG, outline('edges'));
    expect(share(400, 101)).toBeLessThan(0.1);
    expect(share(400, 150)).toBeGreaterThan(0.95);
  });

  it('Outline: a thin part and a wide part each fade from their own wall to their own centre line', () => {
    const share = shareAt(THIN_AND_WIDE, outline('middle'));
    // The thin part, 20 px from wall to centre line.
    expect(share(250, 281)).toBeGreaterThan(0.85);
    expect(share(250, 300)).toBeLessThan(0.05);
    expect(share(250, 290)).toBeCloseTo(0.5, 1);
    // The wide part, 100 px from wall to centre.
    expect(share(500, 201)).toBeGreaterThan(0.9);
    expect(share(500, 300)).toBeLessThan(0.05);
    expect(share(500, 250)).toBeCloseTo(0.5, 1);
    // Near where they join, the thin part still fades over its own width.
    expect(share(370, 300)).toBeLessThan(0.1);
  });

  it('Outline follows a bend: the centre line of both arms and of the corner is light, the walls dark', () => {
    const share = shareAt(BENT, outline('middle'));
    for (const [x, y] of [
      [200, 130],
      [370, 300],
      [370, 450],
    ]) {
      expect(share(x, y)).toBeLessThan(0.05);
    }
    for (const [x, y] of [
      [200, 101],
      [200, 159],
      [341, 300],
      [399, 300],
    ]) {
      expect(share(x, y)).toBeGreaterThan(0.85);
    }
  });

  it('Outline: a part that gets narrower, like a cone, fades over its own width at every height', () => {
    // 30 px wide at the top, 260 px at the bottom, 300 px high.
    const cone = regionOf([
      polygon([
        [165, 30],
        [195, 30],
        [310, 330],
        [50, 330],
      ]),
    ]);
    const share = shareAt(cone, outline('middle'));
    for (const y of [60, 120, 200]) {
      // The centre line is at x 180; the walls move out by 115 px over the 300 px of height.
      const halfWidth = 15 + (115 * (y - 30)) / 300;
      expect(share(180, y)).toBeLessThan(0.1);
      expect(share(180 - halfWidth + 2, y)).toBeGreaterThan(0.8);
    }
  });

  // TASK-0018: on a ball the zones of the Outline fade are rings. Two centres, one on the grid of cells and one off it.
  const BALLS = [regionOf([circleLoop(300, 300, 100)]), regionOf([circleLoop(301.3, 302.7, 100)])];

  it.each([0, 1])('Outline on ball %i of radius 100 px: every cell more than 6 px from the wall has a half-width within 5 % of the radius', b => {
    const ball = BALLS[b];
    const {toWall, halfWidth} = wallMeasuresFor(ball);
    let counted = 0;
    let least = Infinity;
    let most = 0;
    for (let i = 0; i < toWall.length; i++) {
      if (ball.cells[i] === 1 && toWall[i] > 6) {
        counted++;
        least = Math.min(least, halfWidth[i]);
        most = Math.max(most, halfWidth[i]);
      }
    }
    expect(counted).toBeGreaterThan(5000);
    expect(least).toBeGreaterThan(95);
    expect(most).toBeLessThan(105);
  });

  it.each([
    [0, 300, 300],
    [1, 301.3, 302.7],
  ])('Outline on ball %i: points at the same distance from the wall, within 1 px, get shares less than 0.05 apart', (b, cx, cy) => {
    const share = shareAt(BALLS[b], outline('middle'));
    // Per whole pixel of distance from the wall: the smallest and the largest share met.
    const low: number[] = [];
    const high: number[] = [];
    for (let rho = 0; rho < 99; rho += 0.5) {
      for (let degrees = 0; degrees < 360; degrees += 3) {
        const a = (degrees * Math.PI) / 180;
        const s = share(cx + rho * Math.cos(a), cy + rho * Math.sin(a));
        const k = Math.floor(100 - rho);
        low[k] = Math.min(low[k] ?? Infinity, s);
        high[k] = Math.max(high[k] ?? -Infinity, s);
      }
    }
    const spread = low.map((l, k) => high[k] - l);
    expect(spread.length).toBe(101);
    expect(Math.max(...spread.filter(s => s >= 0))).toBeLessThan(0.05);
  });

  it('Lit from the top: the chosen density at the bottom wall, the "Fade to" density at the top wall, in both parts', () => {
    const share = shareAt(THIN_AND_WIDE, lit('up'));
    expect(share(250, 319)).toBeGreaterThan(0.9);
    expect(share(250, 281)).toBeLessThan(0.1);
    expect(share(500, 399)).toBeGreaterThan(0.9);
    expect(share(500, 201)).toBeLessThan(0.1);
    // Halfway up, halfway along the fade.
    expect(share(250, 300)).toBeCloseTo(0.5, 1);
    expect(share(500, 300)).toBeCloseTo(0.5, 1);
  });

  it('Lit from the top left: darkest at the walls away from the light, in a bend too', () => {
    const share = shareAt(BENT, lit('upLeft'));
    // The bottom wall of the level arm and the right wall of the upright arm face away from the light.
    expect(share(200, 159)).toBeGreaterThan(0.9);
    expect(share(399, 300)).toBeGreaterThan(0.9);
    // The top wall and the left wall of the upright arm face the light.
    expect(share(200, 101)).toBeLessThan(0.1);
    expect(share(341, 300)).toBeLessThan(0.1);
  });

  it('Lit: dots near the dark wall are larger than dots at the light end', () => {
    const marks = toneMarks(THIN_AND_WIDE, opts({pattern: 'dots', angle: 0, density: 60, size: 'fine', fade: lit('up', 10)}));
    const sizes = (inside: (x: number, y: number) => boolean) => marks.filter(m => inside((m.a.x + m.b.x) / 2, m.a.y)).map(m => m.widthPx);
    // In the wide part: the bottom fifth against the top fifth.
    const dark = sizes((x, y) => x > 420 && x < 580 && y > 360);
    const light = sizes((x, y) => x > 420 && x < 580 && y < 240);
    expect(dark.length).toBeGreaterThan(0);
    expect(light.length).toBeGreaterThan(0);
    // About 60 % against about 15 % of ink: twice the size.
    expect(mean(dark)).toBeGreaterThan(1.6 * mean(light));
  });

  it.each([
    {name: 'lines', over: {angle: 45 as Angle}},
    {name: 'crossed lines', over: {pattern: 'crossed' as const, angle: 0 as Angle}},
    {name: 'dots', over: {pattern: 'dots' as const, angle: 45 as Angle}},
  ])('Outline toward Middle with $name: more ink near the walls than on the centre line', ({over}) => {
    const o = opts({...over, density: 40, fade: outline('middle')});
    const marks = toneMarks(LONG, o);
    const bands = inkShareByBand(LONG, o.fade, marks, o.pattern === 'dots');
    expect(mean(bands.slice(0, 3))).toBeGreaterThan(3 * mean(bands.slice(7)));
  });

  it('Outline does not use the direction; Lit does not use "Fades toward"', () => {
    expect(toneMarks(BENT, opts({fade: {shape: 'outline', direction: 'left', toward: 'middle', to: 0}}))).toEqual(
      toneMarks(BENT, opts({fade: {shape: 'outline', direction: 'upRight', toward: 'middle', to: 0}})),
    );
    expect(toneMarks(BENT, opts({fade: {shape: 'lit', direction: 'left', toward: 'middle', to: 0}}))).toEqual(
      toneMarks(BENT, opts({fade: {shape: 'lit', direction: 'left', toward: 'edges', to: 0}})),
    );
  });

  it('Solid ignores both', () => {
    const plain = toneMarks(BENT, opts({pattern: 'solid', fade: NO_FADE}));
    expect(toneMarks(BENT, opts({pattern: 'solid', fade: outline('middle')}))).toEqual(plain);
    expect(toneMarks(BENT, opts({pattern: 'solid', fade: lit('upLeft')}))).toEqual(plain);
  });

  it('gives the same marks for the same region twice, and for a new region with the same outline', () => {
    const o = opts({pattern: 'dots', fade: outline('middle', 10)});
    const first = toneMarks(BENT, o);
    expect(toneMarks(BENT, o)).toEqual(first);
    expect(toneMarks(regionOf([squareLoop(100, 100, 700, 200)]), o)).toEqual(toneMarks(LONG, o));
  });

  it('measures a 600 x 600 px area and fills it with dots in well under a second', () => {
    const found = findInside([circleLoop(500, 500, 300)], PAGE, {closeGaps: 'off', inner: 'fill'});
    const square = findInside(squareStrokes(200, 200, 800, 800), PAGE, {closeGaps: 'off', inner: 'fill'});
    expect(found.ok && square.ok).toBe(true);
    if (found.ok && square.ok) {
      const started = Date.now();
      for (const region of [found.region, square.region]) {
        expect(toneMarks(region, opts({pattern: 'dots', size: 'fine', density: 50, fade: outline('middle')})).length).toBeGreaterThan(1000);
        expect(toneMarks(region, opts({pattern: 'dots', size: 'fine', density: 50, fade: lit('upLeft')})).length).toBeGreaterThan(1000);
      }
      expect(Date.now() - started).toBeLessThan(speedLimit(500));
    }
  });
});

describe('toneMarks: fade to', () => {
  const cases: {name: string; over: Partial<ToneOptions>}[] = [
    {name: 'lines across the fade', over: {angle: 0}},
    {name: 'lines along the fade', over: {angle: 90}},
    {name: 'crossed lines', over: {pattern: 'crossed', angle: 45}},
    {name: 'dots', over: {pattern: 'dots', angle: 0}},
  ];

  it.each(cases)('$name: a fade to the chosen density is an even tone', ({over}) => {
    const even = toneMarks(SQUARE, opts({...over, density: 40}));
    for (const fade of [straight('down', 40), mirrored('down', 'edges', 40), round('edges', 40)]) {
      const faded = toneMarks(SQUARE, opts({...over, density: 40, fade}));
      expect(faded.length).toBe(even.length);
      expect(lineInk(faded)).toBeCloseTo(lineInk(even), 6);
    }
  });

  it('sizes each dot for the density between the two ends', () => {
    const marks = toneMarks(SQUARE, opts({pattern: 'dots', angle: 0, density: 60, fade: straight('right', 30)}));
    const xs = marks.map(m => (m.a.x + m.b.x) / 2);
    // The dots reach the far side: none is left out for being too small.
    expect(Math.max(...xs)).toBeGreaterThan(SQUARE.bounds.right - 2 * DOT_PITCH_PX.medium);
    for (const m of marks) {
      const f = fadeShareAt(SQUARE, 'right', {x: (m.a.x + m.b.x) / 2, y: m.a.y});
      const ink = 0.3 + 0.3 * f;
      // A dot next to the outline may be drawn at three quarters or half its size to fit.
      const full = Math.min(1.1 * 16, 16 * Math.sqrt((4 * ink) / Math.PI));
      expect([1, 0.75, 0.5].some(s => Math.abs(m.widthPx - s * full) < 1e-9)).toBe(true);
    }
  });

  it('keeps lines across the fade going to the far side, twice as far apart where the density is half', () => {
    const marks = toneMarks(SQUARE, opts({angle: 0, density: 60, fade: straight('down', 30)}));
    const ys = [...new Set(marks.map(m => m.a.y))].sort((a, b) => a - b);
    const gaps = ys.slice(1).map((y, k) => y - ys[k]);
    const width = LINE_WIDTH_PX.medium;
    expect(gaps[0]).toBeCloseTo(width / 0.6, 0);
    expect(gaps[gaps.length - 1]).toBeCloseTo(width / 0.3, 0);
    expect(SQUARE.bounds.bottom - ys[ys.length - 1]).toBeLessThan(width / 0.3 + 1);
  });

  it.each(cases)('$name: a lighter end holds its share of ink', ({over}) => {
    // From 60 % to 30 %: the light tenth averages 31.5 %, the dark tenth 58.5 %.
    const o = opts({...over, density: 60, fade: straight('down', 30)});
    const bands = inkShareByBand(SQUARE, o.fade, toneMarks(SQUARE, o), o.pattern === 'dots');
    const ratio = mean(bands.slice(7)) / mean(bands.slice(0, 3));
    // The three light tenths average 34.5 %, the three dark tenths 55.5 %: a ratio of 0.62.
    expect(ratio).toBeGreaterThan(0.45);
    expect(ratio).toBeLessThan(0.8);
  });

  it.each(cases)('$name: a fade to a higher density gets darker toward the side named', ({over}) => {
    const o = opts({...over, density: 20, fade: straight('right', 80)});
    const marks = toneMarks(SQUARE, o);
    const bands = inkShareByBand(SQUARE, o.fade, marks, o.pattern === 'dots');
    // Band 0 is the start of the fade, at the chosen 20 %; band 9 is its end, at 80 %.
    // The three tenths at the start average 29 %, the three at the end 71 %.
    expect(mean(bands.slice(7))).toBeGreaterThan(2 * mean(bands.slice(0, 3)));
    expect(mean(bands.slice(7))).toBeGreaterThan(0.5);
  });

  it('treats a "fade to" outside 0 to 100, or one that is not a number, as the nearest end', () => {
    const o = (to: number) => toneMarks(SQUARE, opts({pattern: 'dots', angle: 0, fade: straight('down', to)}));
    expect(o(-20)).toEqual(o(0));
    expect(o(NaN)).toEqual(o(0));
    expect(o(250)).toEqual(o(100));
  });
});

describe('toneMarks: solid', () => {
  /** A rectangle region of whole cells with its top left corner at (x, y). */
  function rectRegion(x: number, y: number, width: number, height: number): Region {
    const cols = width / TONE_CELL;
    const rows = height / TONE_CELL;
    return {
      cols,
      rows,
      cell: TONE_CELL,
      origin: {x, y},
      cells: new Uint8Array(cols * rows).fill(1),
      bounds: {left: x, top: y, right: x + width, bottom: y + height},
      areaPx: width * height,
      areas: 1,
    };
  }
  const solid = (over: Partial<ToneOptions> = {}) => opts({pattern: 'solid', ...over});

  it('draws level lines 4 px wide and 3 px apart, so neighbours overlap by 1 px', () => {
    expect(SOLID_LINE_PX).toBe(4);
    expect(SOLID_PITCH_PX).toBe(3);
    const marks = toneMarks(SQUARE, solid());
    expect(marks.length).toBeGreaterThan(0);
    for (const m of marks) {
      expect(m.widthPx).toBe(4);
      expect(m.a.y).toBe(m.b.y);
      expect(m.b.x).toBeGreaterThan(m.a.x);
    }
    const ys = [...new Set(marks.map(m => m.a.y))].sort((a, b) => a - b);
    // Every line is 3 px below the one before it. The last may be closer, so that its ink ends at the bottom of the area.
    for (let k = 1; k < ys.length - 1; k++) {
      expect(ys[k] - ys[k - 1]).toBeCloseTo(3, 9);
    }
    expect(ys[ys.length - 1] - ys[ys.length - 2]).toBeGreaterThan(0);
    expect(ys[ys.length - 1] - ys[ys.length - 2]).toBeLessThanOrEqual(3);
    // The ink of the first line starts at the top of the area, and the ink of the last ends at its bottom.
    expect(ys[0] - 2).toBe(SQUARE.bounds.top);
    expect(ys[ys.length - 1] + 2).toBe(SQUARE.bounds.bottom);
  });

  it('puts about one line per 3 px of height: 93 lines for an area 312 × 280 px', () => {
    const marks = toneMarks(rectRegion(100, 100, 312, 280), solid());
    expect(marks.length).toBe(93);
    const height = SQUARE.bounds.bottom - SQUARE.bounds.top;
    expect(Math.abs(toneMarks(SQUARE, solid()).length - height / 3)).toBeLessThanOrEqual(1);
  });

  it('leaves no paper between the lines: every row of the area is under the ink of a line', () => {
    const region = rectRegion(100, 100, 312, 280);
    const ys = toneMarks(region, solid()).map(m => m.a.y);
    for (let y = region.bounds.top + 0.5; y < region.bounds.bottom; y += 1) {
      expect(ys.some(ly => Math.abs(ly - y) <= SOLID_LINE_PX / 2)).toBe(true);
    }
  });

  it('pulls each line end in by half the line width, so the pen reaches the edge of the area and no further', () => {
    const region = rectRegion(100, 100, 312, 280);
    for (const m of toneMarks(region, solid())) {
      expect(m.a.x - 2).toBe(region.bounds.left);
      expect(m.b.x + 2).toBeLessThanOrEqual(region.bounds.right);
      expect(m.b.x + 2).toBeGreaterThanOrEqual(region.bounds.right - 1);
    }
    for (const m of toneMarks(SQUARE, solid())) {
      expect(pointsAlong(m).every(p => nearRegion(SQUARE, p))).toBe(true);
    }
  });

  it('gives the same marks whatever the angle, density, size or fade', () => {
    const base = toneMarks(SQUARE, solid());
    expect(toneMarks(SQUARE, solid({angle: 135, density: 10, size: 'fine'}))).toEqual(base);
    expect(toneMarks(SQUARE, solid({angle: 0, density: 100, size: 'coarse', fade: straight('down')}))).toEqual(base);
    expect(toneMarks(SQUARE, solid({fade: {shape: 'round', direction: 'down', toward: 'middle', to: 0}}))).toEqual(base);
  });

  it('draws no line where the area is narrower than about 5 px (a sharp tip can stay unfilled)', () => {
    expect(toneMarks(rectRegion(100, 100, 4, 40), solid())).toEqual([]);
    expect(toneMarks(rectRegion(100, 100, 8, 40), solid()).length).toBeGreaterThan(0);
  });

  it('fills an area less than 4 px high with one line', () => {
    const marks = toneMarks(rectRegion(100, 100, 40, 2), solid());
    expect(marks.length).toBe(1);
    expect(marks[0].a.y).toBe(101);
  });
});

describe('toneMarks: order and speed', () => {
  it('gives the same marks for the same input twice', () => {
    for (const pattern of ['lines', 'crossed', 'dots'] as const) {
      const o = opts({pattern, angle: 135, density: 40, fade: straight('left')});
      const r1 = regionOf(squareStrokes(100, 100, 400, 400));
      const r2 = regionOf(squareStrokes(100, 100, 400, 400));
      expect(toneMarks(r1, o)).toEqual(toneMarks(r2, o));
    }
  });

  it('finds and fills a 600 x 600 px outline with 100 % fine lines in well under a second', () => {
    const started = Date.now();
    const found = findInside(squareStrokes(200, 200, 800, 800), PAGE, {closeGaps: 'large', inner: 'skip'});
    expect(found.ok).toBe(true);
    if (found.ok) {
      const marks = toneMarks(found.region, opts({angle: 45, density: 100, size: 'fine'}));
      expect(marks.length).toBeGreaterThan(800);
    }
    expect(Date.now() - started).toBeLessThan(speedLimit(500));
  });
});

describe('toneLines: Along, lines that run along the walls', () => {
  /** A rectangle with every cell to fill, its top left corner at (x, y). */
  function filledRect(x: number, y: number, width: number, height: number): Region {
    const cols = width / TONE_CELL;
    const rows = height / TONE_CELL;
    return {
      cols,
      rows,
      cell: TONE_CELL,
      origin: {x, y},
      cells: new Uint8Array(cols * rows).fill(1),
      bounds: {left: x, top: y, right: x + width, bottom: y + height},
      areaPx: width * height,
      areas: 1,
    };
  }
  const along = (over: Partial<ToneOptions> = {}) => opts({pattern: 'along', ...over});
  const bent = (region: Region, o: ToneOptions): BentLine[] => {
    const lines = toneLines(region, o);
    expect(lines.every(isBentLine)).toBe(true);
    return lines as BentLine[];
  };
  /** The distance from p to the nearest side of the rectangle. */
  const toRectSide = (p: Point, left: number, top: number, right: number, bottom: number) => {
    const inside = Math.min(Math.abs(p.x - left), Math.abs(p.x - right), Math.abs(p.y - top), Math.abs(p.y - bottom));
    return p.x >= left - 1e-9 && p.x <= right + 1e-9 && p.y >= top - 1e-9 && p.y <= bottom + 1e-9 ? inside : Infinity;
  };

  it('fills a rectangle with rectangles one inside the other, one gap apart, the first one gap from the wall', () => {
    // 2 px lines at 30 %: the gap is 2 / 0.3 = 6.67 px. The rectangle is 200 x 60, so the middle is 30 px in.
    const region = filledRect(100, 100, 200, 60);
    const lines = bent(region, along());
    const gap = LINE_WIDTH_PX.medium / 0.3;
    expect(lines.length).toBe(4);
    lines.forEach((line, k) => {
      const inset = gap * (k + 1);
      expect(line.closed).toBe(true);
      expect(line.widthPx).toBe(LINE_WIDTH_PX.medium);
      const xs = line.points.map(p => p.x);
      const ys = line.points.map(p => p.y);
      expect(Math.min(...xs)).toBeCloseTo(100 + inset, 6);
      expect(Math.max(...xs)).toBeCloseTo(300 - inset, 6);
      expect(Math.min(...ys)).toBeCloseTo(100 + inset, 6);
      expect(Math.max(...ys)).toBeCloseTo(160 - inset, 6);
      // Every point lies on that rectangle; the corners may be cut by under a pixel.
      for (const p of line.points) {
        expect(toRectSide(p, 100 + inset, 100 + inset, 300 - inset, 160 - inset)).toBeLessThan(1);
      }
      // Thinned: a rectangle needs its corners and little more.
      expect(line.points.length).toBeLessThanOrEqual(8);
    });
  });

  it('puts the lines closer together at a higher density and with thicker lines further apart', () => {
    const region = filledRect(0, 0, 120, 120);
    const firstInset = (o: ToneOptions) => Math.min(...bent(region, o)[0].points.map(p => p.x));
    expect(firstInset(along({density: 100, size: 'medium'}))).toBeCloseTo(2, 6);
    expect(firstInset(along({density: 50, size: 'coarse'}))).toBeCloseTo(8, 6);
    expect(bent(region, along({density: 60})).length).toBeGreaterThan(bent(region, along({density: 30})).length);
  });

  it('runs round a ring on both sides: circles about the centre, one gap apart', () => {
    // A ring between circles of radius 120 and 50: the outline and the inner circle, with the inside of the small one left empty.
    const region = regionOf([circleLoop(400, 400, 120), circleLoop(400, 400, 50)], 'off', 'skip');
    const lines = bent(region, along());
    const gap = LINE_WIDTH_PX.medium / 0.3;
    expect(lines.length).toBeGreaterThanOrEqual(8);
    const radii: number[] = [];
    for (const line of lines) {
      expect(line.closed).toBe(true);
      const r = line.points.map(p => Math.hypot(p.x - 400, p.y - 400));
      // Each line is a circle about the centre, to within the 2 px grid.
      expect(Math.max(...r) - Math.min(...r)).toBeLessThan(2.5);
      radii.push(mean(r));
    }
    radii.sort((a, b) => a - b);
    // Half the lines follow the inner wall, half the outer one; on each side the lines are one gap apart.
    const inner = radii.slice(0, radii.length / 2);
    const outer = radii.slice(radii.length / 2).reverse();
    expect(inner.length).toBe(outer.length);
    for (const side of [inner.map(r => r - inner[0]), outer.map(r => outer[0] - r)]) {
      side.forEach((step, k) => expect(Math.abs(step - k * gap)).toBeLessThan(1));
    }
    expect(inner[0]).toBeGreaterThan(50);
    expect(outer[0]).toBeLessThan(120);
  });

  it('with Lit draws no line at the wall that faces the light, and lines along the wall away from it', () => {
    const region = filledRect(100, 100, 200, 120);
    const gap = LINE_WIDTH_PX.medium / 0.3;
    const lit = bent(region, along({fade: {shape: 'lit', direction: 'up', toward: 'edges', to: 0}}));
    const points = lit.flatMap(l => l.points);
    expect(points.length).toBeGreaterThan(0);
    // Nothing within one gap of the top wall, which faces the light.
    expect(Math.min(...points.map(p => p.y))).toBeGreaterThan(100 + gap);
    // The first line runs along the bottom wall, one gap from it, and is cut where the tone gets too light.
    expect(points.some(p => Math.abs(p.y - (220 - gap)) < 1e-6)).toBe(true);
    expect(lit.some(l => !l.closed)).toBe(true);
    // Without a fade the first line runs along the top wall too.
    const even = bent(region, along()).flatMap(l => l.points);
    expect(Math.min(...even.map(p => p.y))).toBeCloseTo(100 + gap, 6);
  });

  it('with an Outline fade toward the middle draws the lines near the walls and none in the middle', () => {
    const region = filledRect(0, 0, 240, 240);
    const lines = bent(region, along({fade: {shape: 'outline', direction: 'down', toward: 'middle', to: 0}}));
    const inset = (p: Point) => Math.min(p.x, p.y, 240 - p.x, 240 - p.y);
    const insets = lines.flatMap(l => l.points.map(inset));
    expect(Math.min(...insets)).toBeCloseTo(LINE_WIDTH_PX.medium / 0.3, 6);
    expect(Math.max(...insets)).toBeLessThan(110);
    // Toward the edges: the other way round, nothing at the walls. The first line, one gap (6.7 px) in, is drawn only
    // where 6.7 px over the local half-width is at least 1/16. In the middle of each wall the half-width is 120 px, so
    // the line is not drawn there; toward a corner the square's diagonals bring the half-width down and it comes back,
    // from about 107 px from the corner, which is 13 px from the middle of the wall.
    const middle = bent(region, along({fade: {shape: 'outline', direction: 'down', toward: 'edges', to: 0}}));
    const nearWall = middle.flatMap(l => l.points).filter(p => inset(p) < 1.5 * LINE_WIDTH_PX.medium / 0.3);
    const fromWallMiddle = (p: Point) => Math.min(Math.abs(p.x - 120), Math.abs(p.y - 120));
    expect(middle.length).toBeGreaterThan(0);
    expect(nearWall.every(p => fromWallMiddle(p) > 8)).toBe(true);
  });

  it('fills a 600 x 600 px outline with Along at 100 % fine, a lit fade on it, in well under a second', () => {
    const started = Date.now();
    const region = regionOf(squareStrokes(200, 200, 800, 800));
    const lines = bent(region, along({density: 100, size: 'fine', fade: {shape: 'lit', direction: 'upLeft', toward: 'edges', to: 0}}));
    expect(lines.length).toBeGreaterThan(200);
    expect(Date.now() - started).toBeLessThan(speedLimit(1000));
  });

  it('gives the straight pieces of its lines to toneMarks, and the other patterns the same marks as before', () => {
    const region = filledRect(0, 0, 120, 80);
    const lines = bent(region, along());
    expect(toneMarks(region, along())).toEqual(lines.flatMap(piecesOf));
    for (const pattern of ['lines', 'crossed', 'dots', 'solid'] as const) {
      expect(toneLines(SQUARE, opts({pattern}))).toEqual(toneMarks(SQUARE, opts({pattern})));
    }
  });

  it('turns a bent line into pieces from point to point, and back to the first point when it is closed', () => {
    const points = [
      {x: 0, y: 0},
      {x: 10, y: 0},
      {x: 10, y: 10},
    ];
    expect(piecesOf({points, closed: false, widthPx: 2})).toEqual([
      {a: points[0], b: points[1], widthPx: 2},
      {a: points[1], b: points[2], widthPx: 2},
    ]);
    expect(piecesOf({points, closed: true, widthPx: 2})).toHaveLength(3);
    expect(piecesOf({points, closed: true, widthPx: 2})[2]).toEqual({a: points[2], b: points[0], widthPx: 2});
  });
});

describe('thinPath', () => {
  /** The distance from p to the nearest piece of the path. */
  function toPath(p: Point, path: Point[], closed: boolean): number {
    let best = Infinity;
    const n = path.length;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = path[i];
      const b = path[(i + 1) % n];
      const vx = b.x - a.x;
      const vy = b.y - a.y;
      const t = Math.min(1, Math.max(0, ((p.x - a.x) * vx + (p.y - a.y) * vy) / (vx * vx + vy * vy || 1)));
      best = Math.min(best, Math.hypot(p.x - a.x - t * vx, p.y - a.y - t * vy));
    }
    return best;
  }

  it('keeps every point within 0.5 px', () => {
    expect(THIN_TOLERANCE_PX).toBe(0.5);
  });

  it('keeps only the two ends of a straight run', () => {
    const run = Array.from({length: 50}, (_, i) => ({x: 10 + i * 2, y: 20 + i}));
    expect(thinPath(run, false)).toEqual([run[0], run[49]]);
  });

  it('keeps the four corners of a square traced point by point', () => {
    const square: Point[] = [];
    // Round the square, one side after the other, a point every pixel.
    for (let i = 0; i < 20; i++) {
      square.push({x: i, y: 0});
    }
    for (let i = 0; i < 20; i++) {
      square.push({x: 20, y: i});
    }
    for (let i = 0; i < 20; i++) {
      square.push({x: 20 - i, y: 20});
    }
    for (let i = 0; i < 20; i++) {
      square.push({x: 0, y: 20 - i});
    }
    const thinned = thinPath(square, true);
    expect(thinned).toHaveLength(4);
    for (const corner of [{x: 0, y: 0}, {x: 20, y: 0}, {x: 20, y: 20}, {x: 0, y: 20}]) {
      expect(thinned).toContainEqual(corner);
    }
  });

  it('leaves no point of a wavy line or a circle further than 0.5 px from the thinned line', () => {
    const wave = Array.from({length: 400}, (_, i) => ({x: i * 0.7, y: 6 * Math.sin(i / 15) + 0.3 * Math.sin(i * 1.3)}));
    const circle = Array.from({length: 300}, (_, i) => ({x: 50 * Math.cos((2 * Math.PI * i) / 300), y: 50 * Math.sin((2 * Math.PI * i) / 300)}));
    for (const [path, closed] of [
      [wave, false],
      [circle, true],
    ] as [Point[], boolean][]) {
      const thinned = thinPath(path, closed);
      expect(thinned.length).toBeLessThan(path.length / 4);
      for (const p of path) {
        expect(toPath(p, thinned, closed)).toBeLessThanOrEqual(0.5 + 1e-9);
      }
    }
  });
});

describe('Hand and "Toward the light"', () => {



  const polyStroke = (corners: [number, number][]): OutlineStroke => ({points: [...corners, corners[0]].map(([x, y]) => ({x, y})), widthPx: 2});
  const ringStroke = (cx: number, cy: number, radius: number): OutlineStroke => {
    const points: Point[] = [];
    for (let k = 0; k <= 72; k++) {
      points.push({x: cx + radius * Math.cos((k * Math.PI) / 36), y: cy + radius * Math.sin((k * Math.PI) / 36)});
    }
    return {points, widthPx: 2};
  };
  const regionFrom = (strokes: OutlineStroke[], inner: 'fill' | 'skip' = 'fill'): Region => {
    const found = findInside(strokes, {width: 1404, height: 1872}, {closeGaps: 'off', inner});
    if (!found.ok) {
      throw new Error('no area');
    }
    return found.region;
  };
  /** The shapes of the 0.1.8 comparison: a square, a bent pipe, a thin part joined to a wide one, a ball, a ring and a cone. */
  const BASELINE_SHAPES: Record<string, Region> = {
    square: regionFrom([polyStroke([[100, 100], [400, 100], [400, 400], [100, 400]])]),
    bentPipe: regionFrom([polyStroke([[100, 100], [400, 100], [400, 500], [340, 500], [340, 160], [100, 160]])]),
    thinAndWide: regionFrom([polyStroke([[100, 280], [400, 280], [400, 200], [600, 200], [600, 400], [400, 400], [400, 320], [100, 320]])]),
    ball: regionFrom([ringStroke(300, 300, 150)]),
    ring: regionFrom([ringStroke(400, 400, 120), ringStroke(400, 400, 50)], 'skip'),
    cone: regionFrom([polyStroke([[165, 30], [195, 30], [310, 330], [50, 330]])]),
  };
  const BASELINE_FADES: Record<string, Fade> = {
    none: NO_FADE,
    straight: {shape: 'straight', direction: 'upLeft', toward: 'edges', to: 0},
    mirrored: {shape: 'mirrored', direction: 'down', toward: 'middle', to: 10},
    round: {shape: 'round', direction: 'down', toward: 'edges', to: 0},
    outline: {shape: 'outline', direction: 'down', toward: 'middle', to: 0},
    lit: {shape: 'lit', direction: 'upLeft', toward: 'edges', to: 0},
  };
  const BASELINE_PATTERNS: Partial<ToneOptions>[] = [
    {pattern: 'lines', angle: 135, density: 40, size: 'medium'},
    {pattern: 'crossed', angle: 45, density: 50, size: 'fine'},
    {pattern: 'dots', angle: 0, density: 40, size: 'medium'},
    {pattern: 'solid'},
    {pattern: 'along', density: 30, size: 'medium'},
  ];

  /**
   * What build 0.1.8 drew, recorded with its code before Hand and "Toward the light" were added: per shape and pattern,
   * the count and fingerprint of the marks for each fade of BASELINE_FADES, in order. The last two of each, the Outline
   * and Lit fades, were recorded again in TASK-0018, which mended the local half-width next to a slanting wall.
   */
  const BUILD_0_1_8: Record<string, string> = {
    'square lines': '84:b8b31b47 62:d05a264 99:9f176129 43:fee512f4 156:83948c63 83:119b9473',
    'square crossed': '246:4d58aaf8 153:546d6b7b 302:cbbc7c02 122:5e224787 460:39b6b3cb 234:a00fb0f8',
    'square dots': '361:fd11a3cd 361:c16ff4fb 361:59be14c3 361:ee48a045 339:2fad67f4 297:627f6392',
    'square solid': '100:eb70865d 100:eb70865d 100:eb70865d 100:eb70865d 100:eb70865d 100:eb70865d',
    'square along': '22:938e87ed 16:29cb4c41 21:47f3bac9 31:a7888a73 44:d369c589 23:b4836395',
    'bentPipe lines': '99:228268bc 59:c922a163 86:c173ef4c 37:781c1c6c 169:ef6c741e 91:52003e93',
    'bentPipe crossed': '286:a3a54ec1 153:278c5ac5 240:ed0107a1 107:e1b5a9f8 489:2aa2d7d2 255:28afef10',
    'bentPipe dots': '160:1d5e6dc1 160:94be0424 160:7fd18817 160:22179e5c 160:939e0a14 118:77dece44',
    'bentPipe solid': '133:bef8ffbd 133:bef8ffbd 133:bef8ffbd 133:bef8ffbd 133:bef8ffbd 133:bef8ffbd',
    'bentPipe along': '5:6adc02fc 5:7eb610f 7:eaeb4f2 8:5b86060d 11:b2692234 8:4dd45809',
    'thinAndWide lines': '97:2e2409eb 60:edcdb95 88:5617743 58:e1b007eb 178:34edda26 90:12bba387',
    'thinAndWide crossed': '287:38caa1b9 156:6644d08d 280:bccbeec9 167:f41a4f21 538:90481f8b 266:19b9bf5c',
    'thinAndWide dots': '213:937b49b1 213:370519e2 213:bc8d18cb 213:6b43e2b6 195:ba17c1f5 164:ac59eb5',
    'thinAndWide solid': '67:d59e09c 67:d59e09c 67:d59e09c 67:d59e09c 67:d59e09c 67:d59e09c',
    'thinAndWide along': '14:7648fa8a 12:96fac93c 14:4deb1966 13:c9d726bb 29:5d3d2a8 14:6e666719',
    'ball lines': '62:529faf9 54:6e80e1fb 70:ba49c8c9 28:efd12857 94:2b9f711f 62:97f3fdb3',
    'ball crossed': '176:2e8f6b10 122:8311ae0b 204:77484a6a 90:afd8e5a6 266:2819f271 176:a716bc18',
    'ball dots': '277:5cafd2b2 277:b8a7e70 277:2c265b4 277:6fb90cfa 276:5f4af4e7 275:155fe20b',
    'ball solid': '100:fec65af1 100:fec65af1 100:fec65af1 100:fec65af1 100:fec65af1 100:fec65af1',
    'ball along': '22:d8d784d9 16:4847e25d 21:ff8e1f51 11:38b47ec1 11:39ed0ff5 16:145c964c',
    'ring lines': '69:ca81af18 50:8347603c 59:26021925 36:3ccf0083 122:c5589212 67:bd5e5ca0',
    'ring crossed': '200:cd9648d6 123:6ec28b5 175:21682712 94:83adfdc4 360:1759442b 189:5dac1e65',
    'ring dots': '140:80371371 146:df4de220 148:1baa84ae 148:5b5cfb87 136:d45e2080 86:6d77955f',
    'ring solid': '112:a0621fa7 112:a0621fa7 112:a0621fa7 112:a0621fa7 112:a0621fa7 112:a0621fa7',
    'ring along': '10:cc34af35 9:1c01dbe3 12:2f439722 5:c7e98337 6:1565f507 10:855191cf',
    'cone lines': '63:ed20375a 38:4e2ecac8 60:25db342f 35:dc440ae 115:e995ee2a 64:20d8a277',
    'cone crossed': '182:5c314a88 102:ebb2f845 182:3f4f5f09 107:48b9f989 336:6a9cb977 206:8307661a',
    'cone dots': '167:5ae54799 169:5e009827 169:12963f55 171:24a10c3f 156:5a12b0ab 123:a3246987',
    'cone solid': '100:2e2c6953 100:2e2c6953 100:2e2c6953 100:2e2c6953 100:2e2c6953 100:2e2c6953',
    'cone along': '13:fe07fe8a 11:3df86bfb 14:fe0538e1 16:b8912cc7 19:649d0985 14:8c9888c9',
  };

  const optionsFor = (p: Partial<ToneOptions>, fade: Fade): ToneOptions => ({pattern: 'lines', angle: 45, density: 30, size: 'medium', fade, ...p}) as ToneOptions;

  it.each([
    ['left out', {}],
    ['Even and Stops', {hand: 'even', towardLight: 'stops'}],
    ['Even and Breaks up, which changes nothing without a fade', {hand: 'even', towardLight: 'breaksUp'}],
  ] as [string, Partial<ToneOptions>][])('draws mark for mark what build 0.1.8 drew with Hand and "Toward the light" %s', (_name, style) => {
    for (const [shape, region] of Object.entries(BASELINE_SHAPES)) {
      for (const p of BASELINE_PATTERNS) {
        const fades = style.towardLight === 'breaksUp' ? {none: NO_FADE} : BASELINE_FADES;
        const got = Object.values(fades).map(fade => fingerprint(toneLines(region, optionsFor({...p, ...style}, fade))));
        const want = BUILD_0_1_8[shape + ' ' + p.pattern].split(' ').slice(0, got.length);
        expect([shape, p.pattern, got]).toEqual([shape, p.pattern, want]);
      }
    }
  });

  /**
   * What Along drew with Hand and "Toward the light", recorded with the code that looked at the whole area for each line
   * (before TASK-0076): per shape, the count and fingerprint for each of the styles below. The last two shapes are bands
   * of Edge tone.
   */
  const ALONG_BEFORE_ONE_PASS: Record<string, string> = {
    ball: '32:804af4f9 468:8408aef5 494:9e1f97ba 49:1f276509',
    bentPipe: '11:816ad408 162:4d27805a 164:e0b44525 26:7027a66a',
    cone: '29:b415549f 190:d7dc21a5 199:8ec94694 17:7eabb57b',
    'edge cast': '20:8c29322c 219:b858f676 276:99a7b45 8:7e134066',
    'edge form': '18:2f75509d 155:d6807b1b 262:2f11cc20 6:ac58d266',
    ring: '24:5b0f5f08 148:a2fce4f0 146:a6019f7d 19:be527971',
    square: '44:c8712987 471:31dca74b 428:cb559d25 55:2441d3a3',
    thinAndWide: '37:847d8975 242:95101898 250:db6ae97c 19:cfe8665f',
  };

  it('draws Along mark for mark as before its lines were found in one pass, with Hand and "Toward the light", in both tones', () => {
    const styles: Partial<ToneOptions>[] = [
      {hand: 'steady', towardLight: 'stops', density: 60},
      {hand: 'loose', towardLight: 'breaksUp', density: 60},
      {hand: 'loose', towardLight: 'stops', density: 100, size: 'fine'},
      {hand: 'even', towardLight: 'breaksUp', density: 30, size: 'coarse'},
    ];
    const got: Record<string, string> = {};
    for (const [shape, region] of Object.entries(BASELINE_SHAPES)) {
      got[shape] = styles.map(s => fingerprint(toneLines(region, optionsFor({pattern: 'along', ...s}, BASELINE_FADES.lit)))).join(' ');
    }
    for (const shadow of ['form', 'cast'] as const) {
      const found = findEdgeBand([ringStroke(300, 300, 150)], {width: 1404, height: 1872}, {light: 'upLeft', shadow, width: 'wide', closeGaps: 'off'});
      if (!found.ok) {
        throw new Error('no band');
      }
      const {band} = found;
      got['edge ' + shadow] = styles.map(s => fingerprint(edgeLines(band, optionsFor({pattern: 'along', ...s}, NO_FADE)))).join(' ');
    }
    expect(got).toEqual(ALONG_BEFORE_ONE_PASS);
  });

  /** Every straight mark, and every piece of a bent line. */
  const piecesAll = (lines: ToneLine[]): ToneMark[] => lines.flatMap(l => (isBentLine(l) ? piecesOf(l) : [l]));
  const lit: Fade = {shape: 'lit', direction: 'upLeft', toward: 'edges', to: 0};
  const outlineFade: Fade = {shape: 'outline', direction: 'down', toward: 'middle', to: 0};

  it('gives the same marks for the same area and settings twice, also for an outline found again', () => {
    for (const hand of ['steady', 'loose'] as const) {
      for (const pattern of ['lines', 'crossed', 'dots', 'along', 'layered'] as const) {
        const o = optionsFor({pattern, hand, towardLight: 'breaksUp'}, pattern === 'along' ? outlineFade : lit);
        const first = regionFrom([ringStroke(300, 300, 150)]);
        const again = regionFrom([ringStroke(300, 300, 150)]);
        expect(handSeed(again)).toBe(handSeed(first));
        expect(toneLines(again, o)).toEqual(toneLines(first, o));
        expect(toneLines(first, o)).toEqual(toneLines(first, o));
      }
    }
  });

  it('takes the unevenness from the area: a moved outline gets other marks', () => {
    const here = regionFrom([ringStroke(300, 300, 150)]);
    const moved = regionFrom([ringStroke(340, 300, 150)]);
    expect(handSeed(moved)).not.toBe(handSeed(here));
    const o = optionsFor({hand: 'loose', angle: 0}, NO_FADE);
    const shifted = toneLines(moved, o).map(l => (isBentLine(l) ? {...l, points: l.points.map(p => ({x: p.x - 40, y: p.y}))} : {...l, a: {x: l.a.x - 40, y: l.a.y}, b: {x: l.b.x - 40, y: l.b.y}}));
    expect(fingerprint(shifted)).not.toBe(fingerprint(toneLines(here, o)));
  });

  it.each(Object.keys(BASELINE_SHAPES))('Steady and Loose: no mark in the %s has a point outside the area', shape => {
    const region = BASELINE_SHAPES[shape];
    for (const hand of ['steady', 'loose'] as const) {
      for (const pattern of ['lines', 'crossed', 'dots', 'along', 'layered'] as const) {
        for (const fade of [NO_FADE, lit]) {
          // Layered at 90 %, so all four of its sets are drawn.
          const density = pattern === 'layered' ? 90 : 30;
          const lines = toneLines(region, optionsFor({pattern, hand, towardLight: 'breaksUp', size: 'fine', density}, fade));
          expect(lines.length).toBeGreaterThan(0);
          for (const line of lines) {
            const ends = isBentLine(line) ? line.points : [line.a, line.b];
            expect(ends.every(p => inRegion(region, p))).toBe(true);
          }
          // Between its ends a mark may clip the corner of a cell, as every mark of Even may.
          expect(piecesAll(lines).filter(m => !pointsAlong(m).every(p => nearRegion(region, p)))).toEqual([]);
        }
      }
    }
  });

  it('Steady moves and turns each line by an amount you can see; Loose draws a long line as more strokes than Steady, all straight', () => {
    // A long level strip, 800 x 60 px: every line is long.
    const strip = regionFrom([polyStroke([[100, 100], [900, 100], [900, 160], [100, 160]])]);
    const even = toneLines(strip, optionsFor({angle: 0}, NO_FADE)) as ToneMark[];
    const steady = toneLines(strip, optionsFor({angle: 0, hand: 'steady'}, NO_FADE));
    const loose = toneLines(strip, optionsFor({angle: 0, hand: 'loose'}, NO_FADE));
    expect(steady.length).toBe(even.length);
    expect(steady.every(l => !isBentLine(l))).toBe(true);
    const steadyMarks = steady as ToneMark[];
    const gap = LINE_WIDTH_PX.medium / 0.3;
    const amounts = HAND_AMOUNTS.steady;
    // Each Steady line sits off its place by up to a quarter of the gap: at 226 dpi, a gap of 6.7 px is 0.75 mm.
    const middle = (m: ToneMark) => (m.a.y + m.b.y) / 2;
    const moved = steadyMarks.map((m, k) => Math.abs(middle(m) - middle(even[k])));
    expect(amounts.shift).toBe(0.25);
    expect(Math.max(...moved)).toBeGreaterThan(0.6 * amounts.shift * gap);
    expect(Math.max(...moved)).toBeLessThanOrEqual(amounts.shift * gap + 0.5);
    // It is turned: its ends move by up to turnShare of the gap each, so some lines are a pixel or more off level.
    const tilt = steadyMarks.map(m => Math.abs(m.a.y - m.b.y));
    expect(tilt.filter(d => d >= 1).length).toBeGreaterThan(steadyMarks.length / 4);
    expect(Math.max(...tilt)).toBeLessThanOrEqual(2 * amounts.turnShare * gap + 1e-9);
    // And it stops short at the walls.
    expect(steadyMarks.reduce((s, m) => s + length(m), 0)).toBeLessThan(even.reduce((s, m) => s + length(m), 0) - steadyMarks.length * amounts.shortPx * 0.5);
    // Loose: about one stroke per 50 to 120 px of line, every one straight.
    expect(loose.length).toBeGreaterThan(3 * steady.length);
    expect(loose.length).toBeLessThan((800 / STROKE_LENGTH_PX[0]) * 1.5 * steady.length);
    expect(loose.every(l => !isBentLine(l))).toBe(true);
    // Loose is more uneven than Steady.
    expect(HAND_AMOUNTS.loose.shift).toBeGreaterThan(amounts.shift);
    expect(HAND_AMOUNTS.loose.turnDegrees).toBeGreaterThan(amounts.turnDegrees);
    expect(HAND_AMOUNTS.loose.shortPx).toBeGreaterThan(amounts.shortPx);
  });

  it('Loose splits the lines of Along into strokes; Steady keeps them whole', () => {
    const region = BASELINE_SHAPES.ball;
    const even = toneLines(region, optionsFor({pattern: 'along'}, NO_FADE));
    const steady = toneLines(region, optionsFor({pattern: 'along', hand: 'steady'}, NO_FADE));
    const loose = toneLines(region, optionsFor({pattern: 'along', hand: 'loose'}, NO_FADE));
    expect(steady.length).toBe(even.length);
    expect(steady.every(l => isBentLine(l) && l.closed)).toBe(true);
    expect(loose.length).toBeGreaterThan(3 * even.length);
    expect(loose.every(l => isBentLine(l) && !l.closed)).toBe(true);
  });

  it('Steady and Loose move and size the dots a little', () => {
    const even = toneMarks(SQUARE, opts({pattern: 'dots'}));
    const loose = toneMarks(SQUARE, opts({pattern: 'dots', hand: 'loose'}));
    expect(Math.abs(loose.length - even.length)).toBeLessThan(even.length * 0.1);
    expect(new Set(loose.map(m => m.widthPx.toFixed(2))).size).toBeGreaterThan(10);
    // Even's dots are all one size, except where one is made smaller to fit at the outline.
    expect(new Set(even.map(m => m.widthPx.toFixed(2))).size).toBeLessThan(4);
  });

  it('Solid ignores Hand and "Toward the light"', () => {
    for (const region of Object.values(BASELINE_SHAPES)) {
      const plain = toneLines(region, optionsFor({pattern: 'solid'}, lit));
      for (const hand of ['steady', 'loose'] as const) {
        expect(toneLines(region, optionsFor({pattern: 'solid', hand, towardLight: 'breaksUp'}, lit))).toEqual(plain);
      }
    }
  });

  it('Breaks up changes nothing for dots', () => {
    expect(toneLines(SQUARE, opts({pattern: 'dots', fade: lit, towardLight: 'breaksUp'}))).toEqual(toneLines(SQUARE, opts({pattern: 'dots', fade: lit})));
  });

  /** A mark of a set, as text, to compare sets of marks. */
  const key = (m: ToneMark) => [m.a.x, m.a.y, m.b.x, m.b.y, m.widthPx].map(v => v.toFixed(6)).join(',');

  it.each([
    ['Lines', {pattern: 'lines', angle: 0}],
    ['Crossed', {pattern: 'crossed', angle: 0}],
    ['Along', {pattern: 'along'}],
  ] as [string, Partial<ToneOptions>][])('%s, Breaks up: the full lines of Stops, then dashes and dots toward the light', (_name, p) => {
    const region = SQUARE;
    const fade: Fade = p.pattern === 'along' ? {shape: 'outline', direction: 'down', toward: 'middle', to: 0} : straight('right');
    const share = fadeShare(region, fade) as (q: Point) => number;
    const stops = piecesAll(toneLines(region, opts({...p, fade})));
    const breaks = toneLines(region, opts({...p, fade, towardLight: 'breaksUp'}));
    // Where the tone is dark, the lines are those of Stops: every mark of Stops is there, unchanged.
    const all = new Set(piecesAll(breaks).map(key));
    expect(stops.filter(m => !all.has(key(m)))).toEqual([]);
    // What is added: short straight marks, dashes and dots, only where the tone has begun to fade.
    const before = new Set(stops.map(key));
    const added = (breaks.filter(l => !isBentLine(l)) as ToneMark[]).filter(m => !before.has(key(m)));
    const width = LINE_WIDTH_PX.medium;
    expect(added.length).toBeGreaterThan(20);
    expect(added.every(m => length(m) <= dashLongest(width) + 1e-9)).toBe(true);
    const mid = (m: ToneMark) => ({x: (m.a.x + m.b.x) / 2, y: (m.a.y + m.b.y) / 2});
    expect(added.every(m => share(mid(m)) < 0.95)).toBe(true);
    const dots = added.filter(m => Math.abs(length(m) - DOT_LENGTH_PX) < 1e-9);
    const dashes = added.filter(m => length(m) > 3 * DOT_LENGTH_PX);
    expect(dots.length).toBeGreaterThan(5);
    expect(dashes.length).toBeGreaterThan(5);
    // The dots lie further toward the light than the dashes.
    const meanShare = (ms: ToneMark[]) => ms.reduce((s, m) => s + share(mid(m)), 0) / ms.length;
    expect(meanShare(dots)).toBeLessThan(meanShare(dashes));
    expect(added.every(m => inRegion(region, m.a) && inRegion(region, m.b))).toBe(true);
  });

  it('Breaks up changes nothing where a fade makes the lines lie further apart instead of ending', () => {
    // Level lines across a fade toward the bottom: each line has one density all along, so none ends inside the area.
    const fade = straight('down');
    expect(toneLines(SQUARE, opts({angle: 0, fade, towardLight: 'breaksUp'}))).toEqual(toneLines(SQUARE, opts({angle: 0, fade})));
  });
});

describe('toneLines: Layered, crossed lines built up in sets', () => {
  const layered = (over: Partial<ToneOptions> = {}) => opts({pattern: 'layered', ...over});
  const allAngles: Angle[] = [0, 45, 90, 135];
  const sorted = (xs: number[]) => [...xs].sort((a, b) => a - b);
  const directions = (marks: ToneMark[]) => sorted([...new Set(marks.map(directionOf))]);
  /** The distance between the lines of every set, when the darkest density is `darkest` (a share from 0 to 1). */
  const gapFor = (darkest: number, width: number = LINE_WIDTH_PX.medium) => {
    const sets = LAYER_FROM.filter(from => from <= darkest + 1e-9).length;
    return width / (1 - Math.pow(1 - darkest, 1 / sets));
  };
  /** Where each line of these marks lies across its direction (degrees, y up), without repeats, smallest first. */
  const offsetsOf = (marks: ToneMark[], angle: number) => {
    const t = (angle * Math.PI) / 180;
    return sorted([...new Set(marks.map(m => Math.round((m.a.x * Math.sin(t) + m.a.y * Math.cos(t)) * 1000) / 1000))]);
  };
  const steps = (xs: number[]) => xs.slice(1).map((x, k) => x - xs[k]);
  const key = (m: ToneMark) => [m.a.x, m.a.y, m.b.x, m.b.y, m.widthPx].map(v => v.toFixed(6)).join(',');
  const middle = (m: ToneMark): Point => ({x: (m.a.x + m.b.x) / 2, y: (m.a.y + m.b.y) / 2});

  it('names its angles and thresholds: the chosen angle, across it, then the two diagonals', () => {
    expect(LAYER_TURNS).toEqual([0, 90, 45, 135]);
    expect(LAYER_FROM).toEqual([0.05, 0.4, 0.65, 0.85]);
  });

  it.each(allAngles)('at %i degrees without a fade: one direction at a low density, four at a high one', angle => {
    const at = (density: number) => directions(toneMarks(SQUARE, layered({angle, density})));
    const set = (k: number) => (angle + LAYER_TURNS[k]) % 180;
    for (const density of [10, 20, 30]) {
      expect(at(density)).toEqual([angle]);
    }
    for (const density of [40, 50, 60]) {
      expect(at(density)).toEqual(sorted([set(0), set(1)]));
    }
    for (const density of [70, 80]) {
      expect(at(density)).toEqual(sorted([set(0), set(1), set(2)]));
    }
    for (const density of [90, 100]) {
      expect(at(density)).toEqual([0, 45, 90, 135]);
    }
  });

  it('without a fade: the sets together cover about the density, each with the same distance between its lines', () => {
    for (const density of [30, 60, 90]) {
      const marks = toneMarks(SQUARE, layered({angle: 45, density}));
      const dirs = directions(marks);
      // n sets that each cover e of the area cover 1 - (1 - e)^n of it, counting the crossings once.
      const each = LINE_WIDTH_PX.medium / gapFor(density / 100);
      expect(1 - Math.pow(1 - each, dirs.length)).toBeCloseTo(density / 100, 9);
      for (const dir of dirs) {
        const ofSet = marks.filter(m => directionOf(m) === dir);
        expect(Math.abs(lineInk(ofSet) / SQUARE.areaPx - each) / each).toBeLessThan(0.15);
        for (const step of steps(offsetsOf(ofSet, dir))) {
          expect(step).toBeCloseTo(gapFor(density / 100), 2);
        }
      }
    }
  });

  it('with a Straight fade: more directions at the dark end than at the light end, and each set keeps its spacing', () => {
    const fade = straight('right');
    const share = fadeShare(SQUARE, fade) as (p: Point) => number;
    const marks = toneMarks(SQUARE, layered({angle: 45, density: 90, fade}));
    const reaching = (test: (s: number) => boolean) => marks.filter(m => pointsAlong(m).some(p => test(share(p))));
    // The tone is 90 % at the left and 0 % at the right.
    expect(directions(reaching(s => s > 0.97))).toEqual([0, 45, 90, 135]);
    expect(directions(reaching(s => s < 0.4))).toEqual([45]);
    expect(reaching(s => s < 0.05 / 0.9 - 0.01)).toEqual([]);
    // Each set, at the dark end and at its own light end, where the tone is just above its threshold: the same distance between lines.
    const gap = gapFor(0.9);
    for (let k = 0; k < 4; k++) {
      const dir = (45 + LAYER_TURNS[k]) % 180;
      const ofSet = marks.filter(m => directionOf(m) === dir);
      const lightEnd = LAYER_FROM[k] / 0.9;
      const dark = ofSet.filter(m => pointsAlong(m).some(p => share(p) > 0.97));
      const light = ofSet.filter(m => pointsAlong(m).some(p => share(p) >= lightEnd && share(p) < lightEnd + 0.15));
      for (const lines of [dark, light]) {
        expect(lines.length).toBeGreaterThan(1);
        for (const step of steps(offsetsOf(lines, dir))) {
          expect(step).toBeCloseTo(gap, 2);
        }
      }
      // Where the set is drawn the tone reaches its threshold, give or take the length of a pen end.
      expect(ofSet.every(m => share(middle(m)) * 0.9 >= LAYER_FROM[k] - 0.01)).toBe(true);
    }
  });

  it('with an Outline fade: the middle of a ball, light, has fewer directions than its walls', () => {
    const ball = regionOf([
      {
        points: Array.from({length: 73}, (_, k) => ({x: 300 + 150 * Math.cos((k * Math.PI) / 36), y: 300 + 150 * Math.sin((k * Math.PI) / 36)})),
        widthPx: 2,
      },
    ]);
    const fade: Fade = {shape: 'outline', direction: 'down', toward: 'middle', to: 0};
    const marks = toneMarks(ball, layered({density: 90, fade}));
    const near = (p: Point, r: number) => Math.hypot(p.x - 300, p.y - 300) < r;
    expect(directions(marks.filter(m => pointsAlong(m).some(p => !near(p, 140))))).toEqual([0, 45, 90, 135]);
    expect(directions(marks.filter(m => pointsAlong(m).some(p => near(p, 40)))).length).toBeLessThan(2);
  });

  it('Hand changes Layered as it changes Lines: Steady moves and turns the lines, Loose splits them into straight strokes', () => {
    const even = toneLines(SQUARE, layered({angle: 0, density: 90})) as ToneMark[];
    const steady = toneLines(SQUARE, layered({angle: 0, density: 90, hand: 'steady'}));
    const loose = toneLines(SQUARE, layered({angle: 0, density: 90, hand: 'loose'}));
    expect([...steady, ...loose].every(l => !isBentLine(l))).toBe(true);
    expect(Math.abs(steady.length - even.length)).toBeLessThan(even.length * 0.05);
    const evenKeys = new Set(even.map(key));
    expect((steady as ToneMark[]).filter(m => evenKeys.has(key(m))).length).toBeLessThan(even.length * 0.05);
    expect(loose.length).toBeGreaterThan(steady.length * 1.5);
    // Every set is uneven: none keeps the exact angle of Even in all of its lines.
    expect(new Set((steady as ToneMark[]).map(m => Math.atan2(m.b.y - m.a.y, m.b.x - m.a.x).toFixed(4))).size).toBeGreaterThan(20);
  });

  it('Steady and Loose end the lines of a set each at its own tone, so the border of a set is ragged; Even ends them all at one place', () => {
    // Level lines at 0°, a fade toward the right: each line of the first set runs from the left wall to where it ends.
    const fade = straight('right');
    const ends = (hand: 'even' | 'steady' | 'loose') => {
      const marks = toneMarks(SQUARE, layered({angle: 0, density: 90, fade, hand}));
      // The right ends of the level lines: the lines of the first set.
      const level = marks.filter(m => Math.abs(m.b.y - m.a.y) < 3 && Math.abs(m.b.x - m.a.x) > 3);
      const byLine = new Map<number, number>();
      for (const m of level) {
        const row = Math.round((m.a.y + m.b.y) / 2);
        byLine.set(row, Math.max(byLine.get(row) ?? -Infinity, m.a.x, m.b.x));
      }
      return [...byLine.values()];
    };
    const spread = (xs: number[]) => Math.max(...xs) - Math.min(...xs);
    const even = ends('even');
    expect(even.length).toBeGreaterThan(30);
    expect(spread(even)).toBeLessThan(1.5);
    // Steady: 0.06 of ink is 20 px of this fade (0.9 of ink over 300 px), so the ends spread far beyond the 6 px a line may stop short.
    const steady = ends('steady');
    expect(steady.length).toBeGreaterThan(30);
    expect(spread(steady)).toBeGreaterThan(2 * HAND_AMOUNTS.steady.shortPx + 10);
    expect(spread(ends('loose'))).toBeGreaterThan(spread(steady) * 0.8);
    expect(HAND_AMOUNTS.loose.layerEnd).toBeGreaterThan(HAND_AMOUNTS.steady.layerEnd);
    // The same outline gives the same ends.
    expect(ends('steady')).toEqual(steady);
  });

  it('"Toward the light" changes Layered as it changes Lines: Breaks up keeps the lines of Stops and adds dashes and dots', () => {
    const fade = straight('right');
    const share = fadeShare(SQUARE, fade) as (p: Point) => number;
    const stops = toneMarks(SQUARE, layered({angle: 45, density: 90, fade}));
    const breaks = toneMarks(SQUARE, layered({angle: 45, density: 90, fade, towardLight: 'breaksUp'}));
    const all = new Set(breaks.map(key));
    expect(stops.filter(m => !all.has(key(m)))).toEqual([]);
    const before = new Set(stops.map(key));
    const added = breaks.filter(m => !before.has(key(m)));
    expect(added.length).toBeGreaterThan(50);
    expect(added.every(m => length(m) <= dashLongest(LINE_WIDTH_PX.medium) + 1e-9)).toBe(true);
    // Every set breaks up, each just past where it ends under Stops: where the tone is under its threshold.
    expect(directions(added)).toEqual([0, 45, 90, 135]);
    for (let k = 0; k < 4; k++) {
      const ofSet = added.filter(m => directionOf(m) === (45 + LAYER_TURNS[k]) % 180);
      expect(ofSet.every(m => share(middle(m)) * 0.9 < LAYER_FROM[k] + 0.01)).toBe(true);
    }
    expect(added.some(m => Math.abs(length(m) - DOT_LENGTH_PX) < 1e-9)).toBe(true);
    // Without a fade there is nothing to break up.
    expect(toneLines(SQUARE, layered({density: 90, towardLight: 'breaksUp'}))).toEqual(toneLines(SQUARE, layered({density: 90})));
  });

  it('no mark leaves the area, with any fade, hand and "Toward the light"', () => {
    const fades: Fade[] = [NO_FADE, straight('upLeft'), {shape: 'outline', direction: 'down', toward: 'middle', to: 0}, {shape: 'lit', direction: 'upLeft', toward: 'edges', to: 0}];
    for (const hand of ['even', 'steady', 'loose'] as const) {
      for (const fade of fades) {
        for (const angle of [0, 45] as Angle[]) {
          const marks = toneMarks(SQUARE, layered({angle, density: 90, size: 'fine', fade, hand, towardLight: 'breaksUp'}));
          expect(marks.length).toBeGreaterThan(0);
          expect(marks.every(m => inRegion(SQUARE, m.a) && inRegion(SQUARE, m.b))).toBe(true);
          expect(marks.filter(m => !pointsAlong(m).every(p => nearRegion(SQUARE, p)))).toEqual([]);
        }
      }
    }
  });
});

describe('Inner shapes Each: every enclosed area shaded by itself', () => {
  // A rectangle 400 × 200 px cut in two by an upright line at x = 300: two areas of 200 × 200 px.
  const split = [...squareStrokes(100, 100, 500, 300), {points: [{x: 300, y: 100}, {x: 300, y: 300}], widthPx: 2}];
  const EACH = regionOf(split, 'off', 'each');
  const FILL = regionOf(split, 'off', 'fill');
  /** True when the mark lies on one side of the line at x = 300, give or take the line and one cell under it. */
  const oneSide = (m: ToneMark) => Math.max(m.a.x, m.b.x) <= 304 || Math.min(m.a.x, m.b.x) >= 296;
  const outlineMiddle: Fade = {shape: 'outline', direction: 'down', toward: 'middle', to: 0};

  it('finds the two areas as two parts, and fills every level', () => {
    expect(EACH.areas).toBe(2);
    expect(EACH.parts?.length).toBe(2);
    expect(FILL.parts).toBeUndefined();
    expect(regionOf(split, 'off', 'skip').parts).toBeUndefined();
    for (const p of [{x: 200, y: 200}, {x: 400, y: 200}]) {
      expect(inRegion(EACH, p)).toBe(true);
    }
    // A face, an eye in it and a pupil in the eye: three areas, each filled.
    const nested = regionOf([...squareStrokes(100, 100, 400, 400), ...squareStrokes(175, 175, 325, 325), ...squareStrokes(225, 225, 275, 275)], 'off', 'each');
    expect(nested.areas).toBe(3);
    for (const p of [{x: 130, y: 250}, {x: 190, y: 250}, {x: 250, y: 250}]) {
      expect(inRegion(nested, p)).toBe(true);
    }
  });

  it('draws no mark across the dividing line, where Fill does', () => {
    for (const pattern of ['lines', 'crossed', 'dots', 'layered', 'along'] as const) {
      for (const angle of [0, 45] as Angle[]) {
        const marks = toneMarks(EACH, opts({pattern, angle, density: 60}));
        expect(marks.length).toBeGreaterThan(20);
        expect(marks.filter(m => !oneSide(m))).toEqual([]);
      }
    }
    expect(toneMarks(FILL, opts({angle: 0})).some(m => !oneSide(m))).toBe(true);
  });

  it('lets the tone reach under the dividing line from both sides', () => {
    const marks = toneMarks(EACH, opts({angle: 0, density: 60}));
    const leftEnds = marks.filter(m => Math.max(m.a.x, m.b.x) < 300).map(m => Math.max(m.a.x, m.b.x));
    const rightEnds = marks.filter(m => Math.min(m.a.x, m.b.x) > 300).map(m => Math.min(m.a.x, m.b.x));
    expect(Math.max(...leftEnds)).toBeGreaterThan(297);
    expect(Math.min(...rightEnds)).toBeLessThan(303);
  });

  it('Outline toward Middle: each half has its own light middle line', () => {
    const share = fadeShare(EACH, outlineMiddle) as (p: Point) => number;
    // Light (share near 0) on the middle line of each half, dark (near 1) beside the dividing line.
    expect(share({x: 200, y: 200})).toBeLessThan(0.1);
    expect(share({x: 400, y: 200})).toBeLessThan(0.1);
    expect(share({x: 296, y: 200})).toBeGreaterThan(0.9);
    expect(share({x: 304, y: 200})).toBeGreaterThan(0.9);
    // With Fill the line is no wall: the whole rectangle's middle line runs there.
    const fill = fadeShare(FILL, outlineMiddle) as (p: Point) => number;
    expect(fill({x: 300, y: 200})).toBeLessThan(0.1);
    // The dots agree: more ink beside the dividing line than on each half's middle line.
    const marks = toneMarks(EACH, opts({pattern: 'dots', size: 'fine', density: 60, fade: outlineMiddle}));
    const inkIn = (x0: number, x1: number) => marks.filter(m => m.a.x >= x0 && m.a.x < x1 && m.a.y > 150 && m.a.y < 250).reduce((s, m) => s + m.widthPx * m.widthPx, 0);
    expect(inkIn(270, 300)).toBeGreaterThan(2 * inkIn(185, 215));
    expect(inkIn(300, 330)).toBeGreaterThan(2 * inkIn(385, 415));
  });

  it('Lit: each half is darkest at its own wall away from the one light', () => {
    // The light comes from the left, so the right wall of each half faces away from it.
    const share = fadeShare(EACH, {shape: 'lit', direction: 'left', toward: 'edges', to: 0}) as (p: Point) => number;
    expect(share({x: 295, y: 200})).toBeGreaterThan(0.9);
    expect(share({x: 495, y: 200})).toBeGreaterThan(0.9);
    expect(share({x: 110, y: 200})).toBeLessThan(0.15);
    expect(share({x: 310, y: 200})).toBeLessThan(0.15);
    const fill = fadeShare(FILL, {shape: 'lit', direction: 'left', toward: 'edges', to: 0}) as (p: Point) => number;
    expect(fill({x: 295, y: 200})).toBeLessThan(0.5);
  });

  it('a Straight fade starts and ends inside each half', () => {
    const share = fadeShare(EACH, straight('right')) as (p: Point) => number;
    for (const [x0, x1] of [
      [102, 298],
      [302, 498],
    ]) {
      expect(share({x: x0, y: 200})).toBeGreaterThan(0.95);
      expect(share({x: x1, y: 200})).toBeLessThan(0.05);
      expect(share({x: (x0 + x1) / 2, y: 200})).toBeCloseTo(0.5, 1);
    }
    // The upright lines move apart toward the right in each half: the gap at its right end is wider than at its left.
    const xs = toneMarks(EACH, opts({angle: 90, density: 60, fade: straight('right')}))
      .map(m => m.a.x)
      .sort((a, b) => a - b);
    const left = xs.filter(x => x < 300);
    const right = xs.filter(x => x > 300);
    for (const half of [left, right]) {
      expect(half[1] - half[0]).toBeLessThan(half[half.length - 1] - half[half.length - 2]);
    }
  });

  it('Along runs its lines round each half by itself', () => {
    const lines = toneLines(EACH, opts({pattern: 'along', density: 30})) as BentLine[];
    expect(lines.every(isBentLine)).toBe(true);
    const sides = lines.map(l => (l.points.every(p => p.x < 304) ? 'left' : l.points.every(p => p.x > 296) ? 'right' : 'both'));
    expect(sides.filter(s => s === 'both')).toEqual([]);
    expect(lines.filter((l, k) => l.closed && sides[k] === 'left').length).toBeGreaterThan(3);
    expect(lines.filter((l, k) => l.closed && sides[k] === 'right').length).toBeGreaterThan(3);
    // With Fill the lines run round the whole rectangle.
    const fill = toneLines(FILL, opts({pattern: 'along', density: 30})) as BentLine[];
    expect(fill.some(l => l.points.some(p => p.x < 250) && l.points.some(p => p.x > 350))).toBe(true);
  });

  it('treats a loose line inside an area as a wall, also a thin one at a slant', () => {
    const level: OutlineStroke = {points: [{x: 150, y: 251}, {x: 350, y: 251}], widthPx: 2};
    // 1 px wide at 45°: its ink cells touch only at their corners.
    const slant: OutlineStroke = {points: [{x: 150, y: 350}, {x: 350, y: 150}], widthPx: 1};
    for (const closeGaps of ['off', 'small', 'large'] as CloseGaps[]) {
      const r = regionOf([...squareStrokes(100, 100, 400, 400), level], closeGaps, 'each');
      expect(r.areas).toBe(1);
      const marks = toneMarks(r, opts({angle: 90, density: 30, size: 'medium'})).filter(m => m.a.x > 155 && m.a.x < 345);
      expect(marks.length).toBeGreaterThan(10);
      for (const m of marks) {
        expect(Math.max(m.a.y, m.b.y) < 251 || Math.min(m.a.y, m.b.y) > 251).toBe(true);
      }
      const share = fadeShare(r, outlineMiddle) as (p: Point) => number;
      expect(share({x: 250, y: 245})).toBeGreaterThan(0.8);
    }
    const slanted = regionOf([...squareStrokes(100, 100, 400, 400), slant], 'off', 'each');
    // Lines at 135° cross the slanted line at right angles; none may reach the other side.
    const side = (p: Point) => p.x + p.y - 500;
    for (const size of ['fine', 'medium', 'coarse'] as const) {
      const marks = toneMarks(slanted, opts({angle: 135, density: 60, size}));
      expect(marks.length).toBeGreaterThan(20);
      const crossing = marks.filter(m => {
        const mid = {x: (m.a.x + m.b.x) / 2, y: (m.a.y + m.b.y) / 2};
        return mid.x - mid.y > -190 && mid.x - mid.y < 190 && side(m.a) * side(m.b) < 0 && Math.min(Math.abs(side(m.a)), Math.abs(side(m.b))) > 4;
      });
      expect(crossing).toEqual([]);
    }
  });

  it('draws for one area with no lines inside what Fill draws', () => {
    for (const strokes of [squareStrokes(100, 100, 400, 400), [circleLoop(500, 500, 150)]]) {
      const each = regionOf(strokes, 'off', 'each');
      const fill = regionOf(strokes, 'off', 'fill');
      expect(each.areaPx).toBe(fill.areaPx);
      expect(each.bounds).toEqual(fill.bounds);
      for (const pattern of ['lines', 'crossed', 'dots', 'solid', 'layered'] as const) {
        for (const fade of [NO_FADE, straight('downRight'), outlineMiddle, {shape: 'lit', direction: 'upLeft', toward: 'edges', to: 0} as Fade]) {
          for (const hand of ['even', 'loose'] as const) {
            expect(toneLines(each, opts({pattern, fade, hand}))).toEqual(toneLines(fill, opts({pattern, fade, hand})));
          }
        }
      }
      // Along traces its lines on the area's own grid, so its points differ in the last digits, and thinning a bent line
      // can then keep a neighbouring point instead: the same lines, each point within about a pixel.
      for (const fade of [NO_FADE, {shape: 'lit', direction: 'upLeft', toward: 'edges', to: 0} as Fade]) {
        for (const hand of ['even', 'loose'] as const) {
          const a = toneLines(each, opts({pattern: 'along', fade, hand}));
          const b = toneLines(fill, opts({pattern: 'along', fade, hand}));
          expect(a.length).toBe(b.length);
          const pointsOf = (l: ToneLine) => (isBentLine(l) ? l.points : [l.a, l.b]);
          a.forEach((line, k) => {
            const p = pointsOf(line);
            const q = pointsOf(b[k]);
            expect(p.length).toBe(q.length);
            p.forEach((z, i) => {
              expect(Math.hypot(z.x - q[i].x, z.y - q[i].y)).toBeLessThan(1.5);
            });
          });
        }
      }
    }
  });

  it('keeps white tone at the edge of the ink, and the same area count as Fill', () => {
    const white = findInside(split, PAGE, {closeGaps: 'off', inner: 'each', underInk: false});
    expect(white.ok).toBe(true);
    if (white.ok) {
      expect(white.region.areas).toBe(2);
      expect(white.region.areaPx).toBeLessThan(EACH.areaPx);
      expect(inRegion(white.region, {x: 300, y: 200})).toBe(false);
    }
    expect(inRegion(EACH, {x: 300, y: 200})).toBe(true);
  });
});


describe('Edge tone: findEdgeBand and edgeLines (TASK-0019)', () => {
  const W = EDGE_WIDTH_PX.medium;
  const line = (points: [number, number][], widthPx = 2): OutlineStroke => ({points: points.map(([x, y]) => ({x, y})), widthPx});
  const VERTICAL = line([
    [300, 200],
    [300, 600],
  ]);
  function edgeBandOf(strokes: OutlineStroke[], light: Light, more: Partial<EdgeOptions> = {}): EdgeBand {
    const found = findEdgeBand(strokes, PAGE, {light, shadow: 'form', width: 'medium', closeGaps: 'off', ...more});
    if (!found.ok) {
      throw new Error('expected a band, got ' + found.reason);
    }
    return found.band;
  }
  /** A cloud-like drawing: a closed circle drawn as three strokes that meet end to end, an arc inside it, and an S-line beside it. */
  const DRAWING: OutlineStroke[] = (() => {
    const arcOf = (cx: number, cy: number, radius: number, from: number, to: number, steps: number): [number, number][] => {
      const pts: [number, number][] = [];
      for (let k = 0; k <= steps; k++) {
        const a = from + ((to - from) * k) / steps;
        pts.push([cx + radius * Math.cos(a), cy + radius * Math.sin(a)]);
      }
      return pts;
    };
    const third = (2 * Math.PI) / 3;
    const s: [number, number][] = [];
    for (let k = 0; k <= 60; k++) {
      s.push([700 + 60 * Math.sin((k / 60) * 2 * Math.PI), 250 + 5 * k]);
    }
    return [
      line(arcOf(400, 400, 150, 0, third, 24), 3),
      line(arcOf(400, 400, 150, third, 2 * third, 24), 3),
      line(arcOf(400, 400, 150, 2 * third, 3 * third, 24), 3),
      line(arcOf(400, 470, 70, Math.PI, 2 * Math.PI, 20)),
      line(s, 3),
    ];
  })();
  const PATTERNS: ToneOptions['pattern'][] = ['lines', 'crossed', 'dots', 'solid', 'along', 'layered'];

  it('puts tone only on the right of a vertical line with the arrow right: 0.5 at 30 px, none from 60 px', () => {
    const band = edgeBandOf([VERTICAL], 'right');
    const share = edgeShare(band);
    expect(share({x: 330, y: 400})).toBeCloseTo(0.5, 2);
    expect(share({x: 315, y: 400})).toBeCloseTo(0.75, 2);
    for (const x of [200, 250, 280, 296, 361, 362, 380, 450]) {
      expect([x, share({x, y: 400})]).toEqual([x, 0]);
    }
    expect(band.areas).toBe(0);
    for (const p of cellCentres(band)) {
      expect(p.x).toBeGreaterThan(297); // one cell under the ink at most
      expect(p.x).toBeLessThan(W + 302);
    }
  });

  it('ends the tone at about 30 px with Narrow and about 120 px with Wide, on a drawn vertical line with the arrow right', () => {
    for (const [width, reach] of [['narrow', 30], ['wide', 120]] as const) {
      const band = edgeBandOf([VERTICAL], 'right', {width});
      const share = edgeShare(band);
      // Just inside the reach there is tone; from a little past it there is none.
      expect([width, share({x: 300 + reach / 2, y: 400}) > 0]).toEqual([width, true]);
      expect([width, share({x: 300 + reach - 5, y: 400}) > 0]).toEqual([width, true]);
      expect([width, share({x: 300 + reach + 5, y: 400})]).toEqual([width, 0]);
      expect([width, share({x: 300 + reach + 30, y: 400})]).toEqual([width, 0]);
      const xs = cellCentres(band).map(p => p.x);
      expect(xs.length).toBeGreaterThan(0);
      expect(Math.max(...xs)).toBeLessThan(300 + reach + 2);
      expect(Math.max(...xs)).toBeGreaterThan(300 + reach - 10);
    }
  });

  it('gives a level line no tone with the arrow right or left, and a vertical line none with the arrow up', () => {
    const level = line([
      [200, 300],
      [600, 300],
    ]);
    for (const side of ['right', 'left'] as Light[]) {
      const band = edgeBandOf([level], side);
      expect(band.areaPx).toBe(0);
      expect(edgeLines(band, opts({pattern: 'lines'}))).toEqual([]);
    }
    expect(edgeBandOf([VERTICAL], 'up').areaPx).toBe(0);
  });

  it('gives no tone round a free end of a line, so the band ends square there', () => {
    const share = edgeShare(edgeBandOf([VERTICAL], 'right'));
    // Without the rule these spots, whose nearest point is the top or bottom end, would have tone.
    expect(share({x: 310, y: 190})).toBe(0);
    expect(share({x: 330, y: 615})).toBe(0);
    expect(share({x: 310, y: 205})).toBeGreaterThan(0.8);
  });

  it('counts an end as joined when another line comes within FREE_END_PX, so strokes that meet end to end leave no gap', () => {
    const upper = line([
      [300, 200],
      [300, 400],
    ]);
    const near = line([
      [300, 400 + FREE_END_PX - 2],
      [300, 600],
    ]);
    const far = line([
      [300, 420],
      [300, 600],
    ]);
    // Opposite the 4 px gap the tone goes on; opposite the 20 px gap there is none.
    expect(edgeShare(edgeBandOf([upper, near], 'right'))({x: 320, y: 402})).toBeCloseTo(1 - 20 / W, 1);
    expect(edgeShare(edgeBandOf([upper, far], 'right'))({x: 320, y: 410})).toBe(0);
    // A roof drawn as one stroke or as two strokes that meet at the top gets the same tone above its top.
    const one = edgeBandOf([
      line([
        [100, 300],
        [200, 200],
        [300, 300],
      ]),
    ], 'up');
    const two = edgeBandOf([
      line([
        [100, 300],
        [200, 200],
      ]),
      line([
        [200, 200],
        [300, 300],
      ]),
    ], 'up');
    expect(edgeShare(two)({x: 200, y: 180})).toBeCloseTo(1 - 20 / W, 2);
    expect(edgeShare(two)({x: 200, y: 180})).toBe(edgeShare(one)({x: 200, y: 180}));
    expect(two.areaPx).toBe(one.areaPx);
  });

  it('puts tone on both sides with Both, as wide on each', () => {
    const band = edgeBandOf([VERTICAL], 'front');
    const share = edgeShare(band);
    expect(share({x: 330, y: 400})).toBeCloseTo(0.5, 2);
    expect(share({x: 270, y: 400})).toBeCloseTo(0.5, 2);
    expect(share({x: 239, y: 400})).toBe(0);
    expect(share({x: 361, y: 400})).toBe(0);
  });

  it('narrows the band where the line turns toward the arrow: about 46 px at 45° with Medium (60 × 0.707^0.8)', () => {
    const band = edgeBandOf(
      [
        line([
          [200, 500],
          [500, 200],
        ]),
      ],
      'right',
    );
    const expected = W * Math.pow(Math.SQRT1_2, 0.8);
    let widest = -Infinity;
    let least = Infinity;
    for (const p of cellCentres(band)) {
      const across = (p.x - 350 + (p.y - 350)) * Math.SQRT1_2;
      const along = (p.x - 350 - (p.y - 350)) * Math.SQRT1_2;
      if (Math.abs(along) < 100) {
        widest = Math.max(widest, across);
        least = Math.min(least, across);
      }
    }
    expect(Math.abs(widest - expected)).toBeLessThan(2);
    expect(least).toBeGreaterThan(-3);
    expect(edgeShare(band)({x: 350 + (expected / 2) * Math.SQRT1_2, y: 350 + (expected / 2) * Math.SQRT1_2})).toBeCloseTo(0.5, 2);
    expect(Object.values(EDGE_WIDTH_PX)).toEqual([30, 60, 120]);
  });

  it('keeps the share smooth along a straight line drawn with many points: at most 0.05 apart at the same distance', () => {
    const points: [number, number][] = [];
    for (let k = 0; k <= 150; k++) {
      points.push([200 + 3 * k * Math.cos(Math.PI / 6), 600 - 3 * k * Math.sin(Math.PI / 6)]);
    }
    const band = edgeBandOf([line(points)], 'down');
    const share = edgeShare(band);
    const n = {x: Math.sin(Math.PI / 6), y: Math.cos(Math.PI / 6)};
    for (const distance of [3, 20, 35]) {
      const shares: number[] = [];
      for (let u = 100; u <= 350; u += 0.5) {
        const x = 200 + u * Math.cos(Math.PI / 6) + distance * n.x;
        const y = 600 - u * Math.sin(Math.PI / 6) + distance * n.y;
        shares.push(share({x, y}));
      }
      expect(Math.max(...shares) - Math.min(...shares)).toBeLessThanOrEqual(0.05);
      expect(mean(shares)).toBeCloseTo(1 - distance / (W * Math.pow(n.y, 0.8)), 2);
    }
  });

  it('gives a closed circle tone only inside, and an open line beside it tone outside the circle', () => {
    const circle = circleLoop(400, 400, 150);
    const inside = edgeBandOf([circle], 'right');
    expect(inside.areas).toBe(1);
    for (const p of cellCentres(inside)) {
      expect(Math.hypot(p.x - 400, p.y - 400)).toBeLessThan(153);
    }
    const share = edgeShare(inside);
    expect(share({x: 260, y: 400})).toBeCloseTo(1 - 10 / W, 1);
    expect(share({x: 540, y: 400})).toBe(0);
    expect(share({x: 570, y: 400})).toBe(0);
    const beside = line([
      [620, 250],
      [620, 550],
    ]);
    const both = edgeShare(edgeBandOf([circle, beside], 'left'));
    expect(both({x: 600, y: 400})).toBeCloseTo(1 - 20 / W, 2);
    expect(both({x: 560, y: 400})).toBe(0); // its nearest line is the circle
    expect(both({x: 270, y: 400})).toBe(0);
    expect(both({x: 530, y: 400})).toBeCloseTo(1 - 20 / W, 1);
  });

  it('gives tone outside along a tail that runs on from a closed outline, and none outside the outline itself', () => {
    const tail = line([
      [400, 250],
      [560, 250],
    ]);
    const band = edgeBandOf([squareLoop(100, 100, 400, 400), tail], 'down');
    const share = edgeShare(band);
    expect(band.areas).toBe(1);
    expect(share({x: 500, y: 270})).toBeCloseTo(1 - 20 / W, 2);
    expect(share({x: 250, y: 420})).toBe(0);
    expect(share({x: 250, y: 120})).toBeCloseTo(1 - 20 / W, 2);
    expect(share({x: 500, y: 230})).toBe(0);
  });

  it('counts an outline with a 6 px gap as closed with Close gaps Small, and as open with Off', () => {
    const gapped: OutlineStroke[] = [
      line([
        [100, 100],
        [247, 100],
      ]),
      line([
        [253, 100],
        [400, 100],
        [400, 400],
        [100, 400],
        [100, 100],
      ]),
    ];
    const off = edgeBandOf(gapped, 'front');
    const small = edgeBandOf(gapped, 'front', {closeGaps: 'small'});
    expect([off.areas, small.areas]).toEqual([0, 1]);
    expect(edgeShare(off)({x: 80, y: 250})).toBeCloseTo(1 - 20 / W, 2);
    expect(edgeShare(small)({x: 80, y: 250})).toBe(0);
    expect(edgeShare(small)({x: 120, y: 250})).toBeCloseTo(1 - 20 / W, 2);
    // Beside the gap, inside the outline, the tone goes on: the two ends there count as joined.
    expect(edgeShare(small)({x: 250, y: 115})).toBeGreaterThan(0.7);
  });

  it('draws every pattern inside the band, with no straight mark shorter than EDGE_MIN_MARK_PX but dots', () => {
    for (const side of ['upLeft', 'right', 'front'] as Light[]) {
      const band = edgeBandOf(DRAWING, side);
      expect(band.areas).toBe(1);
      for (const pattern of PATTERNS) {
        for (const hand of ['even', 'loose'] as const) {
          for (const angle of [0, 45] as Angle[]) {
            const lines = edgeLines(band, opts({pattern, hand, angle}));
            expect([side, pattern, hand, lines.length > 0]).toEqual([side, pattern, hand, true]);
            for (const m of lines.flatMap(l => (isBentLine(l) ? piecesOf(l) : [l]))) {
              expect(pointsAlong(m).every(p => nearRegion(band, p))).toBe(true);
            }
            if (pattern !== 'dots') {
              const short = lines.filter(l => !isBentLine(l) && length(l) < EDGE_MIN_MARK_PX);
              expect([side, pattern, hand, angle, short]).toEqual([side, pattern, hand, angle, []]);
            }
          }
        }
      }
    }
  });

  it('fades Lines, Crossed, Dots and Layered from the chosen density at the line to paper at the band edge', () => {
    const band = edgeBandOf([VERTICAL], 'right');
    for (const pattern of ['lines', 'crossed', 'dots', 'layered'] as const) {
      const marks = edgeMarks(band, opts({pattern, density: 60}));
      // The ink of each mark, spread over its points.
      const inkIn = (from: number, to: number) =>
        marks.reduce((sum, m) => {
          if (pattern === 'dots') {
            const x = (m.a.x + m.b.x) / 2 - 300;
            return x >= from && x < to ? sum + m.widthPx * m.widthPx : sum;
          }
          const pts = pointsAlong(m);
          return sum + (pts.filter(p => p.x - 300 >= from && p.x - 300 < to).length * length(m) * m.widthPx) / pts.length;
        }, 0);
      const near = inkIn(0, 20);
      const middle = inkIn(20, 40);
      const far = inkIn(40, 60);
      expect([pattern, near > middle, middle > far]).toEqual([pattern, true, true]);
    }
  });

  it('fills the band evenly with Solid, whatever the density, angle or size', () => {
    const band = edgeBandOf([VERTICAL], 'front');
    const solid = edgeLines(band, opts({pattern: 'solid'})) as ToneMark[];
    expect(edgeLines(band, opts({pattern: 'solid', density: 90, angle: 135, size: 'coarse'}))).toEqual(solid);
    expect(solid.every(m => m.widthPx === SOLID_LINE_PX && m.a.y === m.b.y && length(m) >= EDGE_MIN_MARK_PX)).toBe(true);
    const centres = cellCentres(band);
    const covered = centres.filter(p => solid.some(m => Math.abs(m.a.y - p.y) <= SOLID_LINE_PX / 2 && p.x >= m.a.x - SOLID_LINE_PX / 2 && p.x <= m.b.x + SOLID_LINE_PX / 2));
    expect(covered.length / centres.length).toBeGreaterThan(0.97);
  });

  it('ends each line of Solid within 1 px of the true edge of the band, not at the edge of a 2 px cell', () => {
    // A line at 45° to the arrow: the band's outer edge runs parallel to it, 60 × 0.707^0.8 px away.
    const band = edgeBandOf(
      [
        line([
          [200, 600],
          [600, 200],
        ]),
      ],
      'right',
    );
    const reach = W * Math.pow(Math.SQRT1_2, 0.8) * Math.SQRT2; // along a level row
    const solid = edgeLines(band, opts({pattern: 'solid'})) as ToneMark[];
    const middle = solid.filter(m => m.a.y >= 300 && m.a.y <= 500);
    expect(middle.length).toBeGreaterThan(60);
    for (const m of middle) {
      const lineX = 800 - m.a.y;
      // The pen's round end reaches half the line width past the end of the mark.
      expect(Math.abs(m.b.x + SOLID_LINE_PX / 2 - (lineX + reach))).toBeLessThan(1);
      // The end at the ink stays where it was: one cell under the ink.
      expect(m.a.x - SOLID_LINE_PX / 2).toBeGreaterThan(lineX - 4);
      expect(m.a.x - SOLID_LINE_PX / 2).toBeLessThan(lineX);
    }
  });

  it('draws Along at 1, 2, 3 ... gaps from the line, on the tone side only', () => {
    const band = edgeBandOf([VERTICAL], 'right');
    const gap = LINE_WIDTH_PX.medium / 0.3;
    const lines = edgeLines(band, opts({pattern: 'along'}));
    expect(lines.length).toBeGreaterThan(1);
    const levels = new Set<number>();
    for (const l of lines) {
      expect(isBentLine(l)).toBe(true);
      for (const p of (l as BentLine).points) {
        const d = p.x - 300;
        const k = Math.round(d / gap);
        expect(k).toBeGreaterThanOrEqual(1);
        expect(Math.abs(d - k * gap)).toBeLessThan(0.75);
        levels.add(k);
      }
    }
    expect(levels.size).toBeGreaterThan(1);
  });

  it('draws Along as polygons or as straight pieces (drawnElements), in the band both ways', () => {
    for (const side of ['upLeft', 'front'] as Light[]) {
      const band = edgeBandOf(DRAWING, side);
      for (const hand of ['even', 'loose'] as const) {
        const lines = edgeLines(band, opts({pattern: 'along', hand}));
        const bent = lines.filter(isBentLine);
        expect(bent.length).toBeGreaterThan(0);
        const polygons = drawnElements(lines, 'polygon');
        const pieces = drawnElements(lines, 'pieces');
        expect(polygons.filter(e => e.kind === 'polygon').length).toBe(bent.length);
        expect(pieces.every(e => e.kind === 'line')).toBe(true);
        expect(pieces.length).toBe(bent.reduce((n, l) => n + piecesOf(l).length, 0) + lines.length - bent.length);
        for (const e of pieces) {
          if (e.kind === 'line') {
            expect(pointsAlong(e).every(p => nearRegion(band, p))).toBe(true);
          }
        }
        for (const e of polygons) {
          if (e.kind === 'polygon') {
            expect(e.points.every(p => nearRegion(band, p))).toBe(true);
          }
        }
      }
    }
  });

  it('applies Hand and "Toward the light" as with a Shape tone fade', () => {
    const band = edgeBandOf(DRAWING, 'upLeft');
    const stops = edgeLines(band, opts({pattern: 'lines', density: 40}));
    const breaks = edgeLines(band, opts({pattern: 'lines', density: 40, towardLight: 'breaksUp'}));
    expect(breaks.length).toBeGreaterThan(stops.length);
    // The dashes and dots of a line that breaks up are kept, though they are shorter than EDGE_MIN_MARK_PX.
    expect(breaks.some(l => !isBentLine(l) && length(l) < EDGE_MIN_MARK_PX)).toBe(true);
    const loose = edgeLines(band, opts({pattern: 'lines', density: 40, hand: 'loose'}));
    expect(loose).not.toEqual(stops);
    for (const lines of [breaks, loose]) {
      for (const m of lines as ToneMark[]) {
        expect(pointsAlong(m).every(p => nearRegion(band, p))).toBe(true);
      }
    }
  });

  it('stops white tone at the edge of the ink, and lets other tone reach one cell under it', () => {
    const thick = line(
      [
        [300, 200],
        [300, 600],
      ],
      4,
    );
    const white = edgeBandOf([thick], 'right', {underInk: false});
    const grey = edgeBandOf([thick], 'right');
    expect(Math.min(...cellCentres(white).map(p => p.x))).toBeGreaterThan(302);
    const greyLeft = Math.min(...cellCentres(grey).map(p => p.x));
    expect(greyLeft).toBeLessThan(302);
    expect(greyLeft).toBeGreaterThan(296);
    expect(edgeShare(grey)({x: greyLeft, y: 400})).toBeGreaterThan(0.9);
  });

  it('gives the same marks for the same input twice', () => {
    for (const pattern of PATTERNS) {
      const o = opts({pattern, hand: 'loose', towardLight: 'breaksUp'});
      expect(edgeLines(edgeBandOf(DRAWING, 'upLeft'), o)).toEqual(edgeLines(edgeBandOf(DRAWING, 'upLeft'), o));
    }
  });

  it('answers nothing when no usable line is lassoed; open lines are never an error', () => {
    for (const strokes of [[], [line([[100, 100]])], [line([[100, 100], [100, 100]])], [{points: [{x: NaN, y: 1}, {x: 2, y: 2}], widthPx: 2}]]) {
      expect(findEdgeBand(strokes, PAGE, {light: 'front', shadow: 'form', width: 'medium', closeGaps: 'off'})).toEqual({ok: false, reason: 'nothing'});
    }
    expect(findEdgeBand([VERTICAL], PAGE, {light: 'left', shadow: 'form', width: 'narrow', closeGaps: 'large'}).ok).toBe(true);
  });

  it('finds the band of a 600 x 600 px outline and fills it with 100 % fine Along and Lines in well under a second', () => {
    const points: Point[] = [];
    for (const [x0, y0, x1, y1] of [
      [200, 200, 800, 200],
      [800, 200, 800, 800],
      [800, 800, 200, 800],
      [200, 800, 200, 200],
    ]) {
      for (let k = 0; k < 200; k++) {
        points.push({x: x0 + ((x1 - x0) * k) / 200, y: y0 + ((y1 - y0) * k) / 200});
      }
    }
    points.push({x: 200, y: 200});
    const started = Date.now();
    const band = edgeBandOf([{points, widthPx: 3}], 'front', {width: 'wide', closeGaps: 'small'});
    expect(band.areas).toBe(1);
    expect(edgeLines(band, opts({pattern: 'along', size: 'fine', density: 100})).length).toBeGreaterThan(10);
    expect(edgeLines(band, opts({pattern: 'lines', size: 'fine', density: 100})).length).toBeGreaterThan(100);
    expect(Date.now() - started).toBeLessThan(speedLimit(1000));
  });
});

describe('Edge tone: Strokes, short strokes off the line (TASK-0020)', () => {
  const W = EDGE_WIDTH_PX.medium;
  const GAP = LINE_WIDTH_PX.medium / 0.3;
  const line = (points: [number, number][], widthPx = 2): OutlineStroke => ({points: points.map(([x, y]) => ({x, y})), widthPx});
  const VERTICAL = line([
    [300, 200],
    [300, 600],
  ]);
  function strokeBandOf(drawing: OutlineStroke[], light: Light): EdgeBand {
    const found = findEdgeBand(drawing, PAGE, {light, shadow: 'form', width: 'medium', closeGaps: 'off'});
    if (!found.ok) {
      throw new Error('expected a band, got ' + found.reason);
    }
    return found.band;
  }
  function strokes(band: EdgeBand, over: Partial<EdgeToneOptions> = {}): ToneMark[] {
    const lines = edgeLines(band, {pattern: 'strokes', angle: 45, density: 30, size: 'medium', fade: NO_FADE, ...over});
    expect(lines.every(l => !isBentLine(l))).toBe(true);
    return lines as ToneMark[];
  }
  const arcOf = (cx: number, cy: number, radius: number, from: number, to: number, steps: number): [number, number][] => {
    const pts: [number, number][] = [];
    for (let k = 0; k <= steps; k++) {
      const a = from + ((to - from) * k) / steps;
      pts.push([cx + radius * Math.cos(a), cy + radius * Math.sin(a)]);
    }
    return pts;
  };
  /** Two bumps of a cloud, drawn as two strokes that meet in an inward corner at (380, 400), with the tone below them. */
  const BUMPS: OutlineStroke[] = [line(arcOf(300, 400, 80, Math.PI, 2 * Math.PI, 40), 3), line(arcOf(460, 400, 80, Math.PI, 2 * Math.PI, 40), 3)];
  /** A cloud: a closed outline of five bumps, each its own stroke, and an arc inside it. */
  const CLOUD: OutlineStroke[] = (() => {
    const centre = {x: 500, y: 500};
    const corners: [number, number][] = [];
    for (let k = 0; k < 5; k++) {
      const a = (2 * Math.PI * k) / 5;
      corners.push([centre.x + 120 * Math.cos(a), centre.y + 120 * Math.sin(a)]);
    }
    const bumps = corners.map((p, k) => {
      const q = corners[(k + 1) % 5];
      const mx = (p[0] + q[0]) / 2;
      const my = (p[1] + q[1]) / 2;
      const half = Math.hypot(q[0] - p[0], q[1] - p[1]) / 2;
      const start = Math.atan2(p[1] - my, p[0] - mx);
      // The half circle that bulges away from the centre.
      const out = Math.atan2(my - centre.y, mx - centre.x);
      const turn = Math.cos(start + Math.PI / 2 - out) > 0 ? Math.PI : -Math.PI;
      return line(arcOf(mx, my, half, start, start + turn, 30), 3);
    });
    return [...bumps, line(arcOf(500, 540, 50, Math.PI, 2 * Math.PI, 20))];
  })();
  const sideOf = (m: ToneMark) => Math.sign(m.b.x - m.a.x);

  it('starts every stroke at the edge of the ink, a gap apart along a straight line, turned 25° anticlockwise', () => {
    const band = strokeBandOf([VERTICAL], 'right');
    const marks = strokes(band);
    expect(marks.length).toBeGreaterThan(30);
    for (const m of marks) {
      // On the tone side, within one cell of the ink (the line is 2 px wide, its edge at x = 301).
      expect(m.a.x).toBeGreaterThanOrEqual(300);
      expect(m.a.x).toBeLessThanOrEqual(301 + TONE_CELL);
      // Straight away from the line is +x; anticlockwise on the page is toward the top (y runs down).
      const degrees = (Math.atan2(-(m.b.y - m.a.y), m.b.x - m.a.x) * 180) / Math.PI;
      expect(degrees).toBeCloseTo(STROKE_SLANT_DEGREES, 3);
      expect(band.share(m.a.x, m.a.y)).toBeGreaterThan(0);
      expect(band.share(m.b.x, m.b.y)).toBeGreaterThan(0);
      expect(pointsAlong(m).every(p => nearRegion(band, p))).toBe(true);
    }
    const starts = marks.map(m => m.a.y).sort((a, b) => a - b);
    let ones = 0;
    for (let i = 1; i < starts.length; i++) {
      // A gap apart, or a whole number of gaps where a stroke too short to draw was left out.
      const steps = (starts[i] - starts[i - 1]) / GAP;
      expect(Math.abs(steps - Math.round(steps))).toBeLessThan(0.01);
      expect(Math.round(steps)).toBeGreaterThanOrEqual(1);
      ones += Math.round(steps) === 1 ? 1 : 0;
    }
    expect(ones).toBeGreaterThan(starts.length / 2);
  });

  it('gives the strokes different lengths, none under 4 px, the longest reaching about the width of the band', () => {
    const marks = strokes(strokeBandOf([VERTICAL], 'right'));
    const lengths = marks.map(length);
    expect(Math.min(...lengths)).toBeGreaterThanOrEqual(EDGE_MIN_MARK_PX);
    expect(new Set(lengths.map(l => Math.round(l))).size).toBeGreaterThan(10);
    const reach = Math.max(...marks.map(m => m.b.x - 300));
    expect(reach).toBeGreaterThan(0.85 * W);
    expect(reach).toBeLessThanOrEqual(W);
    // Fewer strokes reach further from the line.
    const reaching = (d: number) => marks.filter(m => m.b.x - 300 >= d).length;
    expect(reaching(10)).toBeGreaterThan(reaching(30));
    expect(reaching(30)).toBeGreaterThan(reaching(50));
  });

  it('keeps strokes in an inward corner from crossing or closing up: none nearer than half a gap away from the line', () => {
    for (const [drawing, side] of [
      [BUMPS, 'down'],
      [BUMPS, 'front'],
      [CLOUD, 'upLeft'],
      [CLOUD, 'front'],
    ] as [OutlineStroke[], Light][]) {
      const band = strokeBandOf(drawing, side);
      for (const density of [30, 60]) {
        const marks = strokes(band, {density});
        expect(marks.length).toBeGreaterThan(20);
        const gap = LINE_WIDTH_PX.medium / (density / 100);
        // Points of each stroke further from the lines than its start zone: the ink edge (1.5 px) plus half a gap.
        const away = marks.map(m => pointsAlong(m).filter(p => band.distance(p.x, p.y) > 1.5 + gap / 2 + 1));
        const parts = away.map(points => (points.length > 0 ? {a: points[0], b: points[points.length - 1], widthPx: 0} : null));
        for (let i = 0; i < marks.length; i++) {
          for (let j = i + 1; j < marks.length; j++) {
            const [p, q] = [marks[i], marks[j]];
            if (Math.min(p.a.x, p.b.x) > Math.max(q.a.x, q.b.x) + gap || Math.min(q.a.x, q.b.x) > Math.max(p.a.x, p.b.x) + gap || Math.min(p.a.y, p.b.y) > Math.max(q.a.y, q.b.y) + gap || Math.min(q.a.y, q.b.y) > Math.max(p.a.y, p.b.y) + gap) {
              continue;
            }
            expect(crosses(p, q)).toBe(false);
            const other = parts[j];
            if (!other || away[i].length === 0) {
              continue;
            }
            const nearest = Math.min(...away[i].map(point => distanceToMark(point, other)));
            expect(nearest).toBeGreaterThan(gap / 2 - 0.05);
          }
        }
      }
    }
  });

  it('starts each stroke in the inward corner at the edge of its own ink, and none where the other bump is nearer', () => {
    const band = strokeBandOf(BUMPS, 'down');
    const marks = strokes(band);
    expect(marks.length).toBeGreaterThan(20);
    for (const m of marks) {
      // 1.5 px from the centre of its own line (half of 3 px); a start nearer another line is left out.
      expect(band.distance(m.a.x, m.a.y)).toBeGreaterThan(1.5 - 0.76);
      expect(band.distance(m.a.x, m.a.y)).toBeLessThanOrEqual(1.5 + TONE_CELL);
    }
  });

  it('puts strokes on both sides of a line with Side Both, and on one side only otherwise', () => {
    const both = strokes(strokeBandOf([VERTICAL], 'front'));
    expect(both.filter(m => sideOf(m) > 0).length).toBeGreaterThan(20);
    expect(both.filter(m => sideOf(m) < 0).length).toBeGreaterThan(20);
    for (const m of both) {
      expect(Math.abs(m.a.x - 300)).toBeLessThanOrEqual(1 + TONE_CELL);
      expect(Math.sign(m.a.x - 300)).toBe(sideOf(m));
    }
    expect(strokes(strokeBandOf([VERTICAL], 'left')).every(m => sideOf(m) < 0)).toBe(true);
    // A level line with the arrow along it has no band, so no strokes.
    expect(
      strokes(
        strokeBandOf(
          [
            line([
              [200, 300],
              [600, 300],
            ]),
          ],
          'right',
        ),
      ),
    ).toEqual([]);
  });

  it('draws Strokes on the cloud only inside it, every stroke starting within one cell of the ink', () => {
    const band = strokeBandOf(CLOUD, 'upLeft');
    const marks = strokes(band);
    expect(marks.length).toBeGreaterThan(30);
    expect(band.areas).toBe(1);
    for (const m of marks) {
      expect(band.distance(m.a.x, m.a.y)).toBeLessThanOrEqual(1.5 + TONE_CELL);
      expect(Math.hypot(m.b.x - 500, m.b.y - 500)).toBeLessThan(200);
      expect(pointsAlong(m).every(p => nearRegion(band, p))).toBe(true);
      expect(length(m)).toBeGreaterThanOrEqual(EDGE_MIN_MARK_PX);
    }
  });

  it('gives the same strokes for the same input twice', () => {
    for (const hand of ['even', 'loose'] as const) {
      expect(strokes(strokeBandOf(CLOUD, 'upLeft'), {hand})).toEqual(strokes(strokeBandOf(CLOUD, 'upLeft'), {hand}));
    }
  });

  it('moves, turns and shortens the strokes a little with Hand Steady and Loose, and keeps them in the band', () => {
    const band = strokeBandOf([VERTICAL], 'right');
    const even = strokes(band);
    for (const hand of ['steady', 'loose'] as const) {
      const moved = strokes(band, {hand});
      expect(moved).not.toEqual(even);
      const amounts = HAND_AMOUNTS[hand];
      const turns = moved.map(m => (Math.atan2(-(m.b.y - m.a.y), m.b.x - m.a.x) * 180) / Math.PI - STROKE_SLANT_DEGREES);
      expect(Math.max(...turns.map(Math.abs))).toBeGreaterThan(0.1);
      expect(Math.max(...turns.map(Math.abs))).toBeLessThanOrEqual(amounts.turnDegrees + 1e-6);
      const starts = moved.map(m => m.a.y).sort((a, b) => a - b);
      // Each start moves by up to shift x gap along the line, so two neighbours are a gap apart give or take twice that.
      const diffs = starts.slice(1).map((y, i) => y - starts[i]);
      expect(Math.min(...diffs)).toBeGreaterThan(GAP * (1 - 2 * amounts.shift) - 1e-6);
      for (const m of moved) {
        expect(m.a.x).toBeLessThanOrEqual(301 + TONE_CELL);
        expect(band.share(m.a.x, m.a.y)).toBeGreaterThan(0);
        expect(band.share(m.b.x, m.b.y)).toBeGreaterThan(0);
        expect(pointsAlong(m).every(p => nearRegion(band, p))).toBe(true);
        expect(length(m)).toBeGreaterThanOrEqual(EDGE_MIN_MARK_PX);
      }
    }
  });

  it('ignores Angle and "Toward the light"', () => {
    const band = strokeBandOf(CLOUD, 'upLeft');
    const plain = strokes(band);
    expect(strokes(band, {angle: 90})).toEqual(plain);
    expect(strokes(band, {towardLight: 'breaksUp'})).toEqual(plain);
  });

  it("draws the same elements as 'polygon' and as 'pieces': every stroke is one straight line", () => {
    const lines = edgeLines(strokeBandOf(CLOUD, 'front'), {pattern: 'strokes', angle: 45, density: 50, size: 'fine', fade: NO_FADE, hand: 'loose'});
    expect(lines.length).toBeGreaterThan(0);
    const polygons = drawnElements(lines, 'polygon');
    const pieces = drawnElements(lines, 'pieces');
    expect(polygons.length).toBe(lines.length);
    expect(pieces).toEqual(polygons);
    expect(pieces.every(e => e.kind === 'line')).toBe(true);
  });

  it('is not a pattern of Shape tone: toneLines draws only its own six patterns', () => {
    // Shape tone's Pattern type has no 'strokes'; the six patterns draw as they did, and Strokes needs a band.
    const marks = toneMarks(SQUARE, opts({pattern: 'lines'}));
    expect(marks.length).toBeGreaterThan(0);
    // The list the Tone page offers (src/plan.ts), not a list written here: Strokes in it would put Strokes on Shape tone.
    const offered: string[] = PATTERN_CHOICES.map(c => c.value);
    expect(offered).toEqual(['lines', 'crossed', 'dots', 'solid', 'along', 'layered']);
    expect(offered).not.toContain('strokes');
    for (const pattern of PATTERN_CHOICES.map(c => c.value)) {
      expect([pattern, toneMarks(SQUARE, opts({pattern})).length > 0]).toEqual([pattern, true]);
    }
  });
});

describe("The shadow's profile: Reach, a hard or soft boundary, and a core shadow (TASK-0022)", () => {
  const SOFT: ShadowProfile = {reach: 1 / 2, boundary: 'soft', core: false};
  const HARD: ShadowProfile = {reach: 1 / 2, boundary: 'hard', core: false};
  const SOFT_CORE: ShadowProfile = {reach: 1 / 2, boundary: 'soft', core: true};
  const HARD_CORE: ShadowProfile = {reach: 1 / 2, boundary: 'hard', core: true};
  const CASES: [string, Boundary, boolean][] = [
    ['Soft', 'soft', false],
    ['Hard', 'hard', false],
    ['Soft with Core', 'soft', true],
    ['Hard with Core', 'hard', true],
  ];
  const lit = (profile?: ShadowProfile, to = 0): Fade => ({shape: 'lit', direction: 'upLeft', toward: 'edges', to, ...(profile ? {profile} : {})});
  const outline = (toward: FadeToward, profile?: ShadowProfile): Fade => ({shape: 'outline', direction: 'down', toward, to: 0, ...(profile ? {profile} : {})});
  const polygon = (corners: [number, number][]): OutlineStroke => ({points: [...corners, corners[0]].map(([x, y]) => ({x, y})), widthPx: 2});
  const BALL = regionOf([circleLoop(300, 300, 150)]);
  const BENT = regionOf([
    polygon([
      [100, 100],
      [400, 100],
      [400, 500],
      [340, 500],
      [340, 160],
      [100, 160],
    ]),
  ]);
  /** 600 x 100 px: a straight pipe, 50 px from each wall to the middle line. */
  const LONG = regionOf([squareLoop(100, 100, 700, 200)]);
  function shareOfFade(region: Region, fade: Fade): (p: Point) => number {
    const share = fadeShare(region, fade);
    if (!share) {
      throw new Error('expected a fade');
    }
    return share;
  }
  const line = (points: [number, number][], widthPx = 2): OutlineStroke => ({points: points.map(([x, y]) => ({x, y})), widthPx});
  const VERTICAL = line([
    [300, 200],
    [300, 600],
  ]);
  /** A closed circle and an S-line beside it, as in the Edge tone tests. */
  const DRAWING: OutlineStroke[] = (() => {
    const circle: [number, number][] = [];
    for (let k = 0; k <= 72; k++) {
      circle.push([400 + 150 * Math.cos((k * Math.PI) / 36), 400 + 150 * Math.sin((k * Math.PI) / 36)]);
    }
    const s: [number, number][] = [];
    for (let k = 0; k <= 60; k++) {
      s.push([700 + 60 * Math.sin((k / 60) * 2 * Math.PI), 250 + 5 * k]);
    }
    return [line(circle, 3), line(s, 3)];
  })();
  function profileBandOf(strokes: OutlineStroke[], light: Light, more: Partial<EdgeOptions> = {}): EdgeBand {
    const found = findEdgeBand(strokes, PAGE, {light, shadow: 'form', width: 'medium', closeGaps: 'off', ...more});
    if (!found.ok) {
      throw new Error('expected a band');
    }
    return found.band;
  }
  const W = EDGE_WIDTH_PX.medium;

  it('profileShare gives the four cases, with the worked values of step 4 (r = 0.5)', () => {
    expect(profileShare(0.25, SOFT)).toBeCloseTo(0.5, 12);
    expect(profileShare(0.5, SOFT)).toBe(0);
    expect(profileShare(0.7, SOFT)).toBe(0);
    expect(profileShare(0.49, HARD)).toBe(1);
    expect(profileShare(0.5, HARD)).toBe(0);
    expect(profileShare(0.3, HARD_CORE)).toBe(0.5);
    expect(profileShare(0.4, HARD_CORE)).toBe(1);
    expect(profileShare(0.5, HARD_CORE)).toBe(0);
    expect(profileShare(0.1, SOFT_CORE)).toBe(0.5);
    expect(profileShare(0.29, SOFT_CORE)).toBeCloseTo(0.75, 12);
    expect(profileShare(0.4, SOFT_CORE)).toBe(1);
    expect(profileShare(0.5, SOFT_CORE)).toBe(1);
    expect(profileShare(0.5625, SOFT_CORE)).toBeCloseTo(0.5, 12);
    expect(profileShare(0.625, SOFT_CORE)).toBe(0);
    expect(profileShare(0.9, SOFT_CORE)).toBe(0);
    // The edges of each piece, by the named constants.
    expect(profileShare(CORE_HALF_TO * 0.5, SOFT_CORE)).toBe(CORE_HALF_SHARE);
    expect(profileShare(CORE_DARK_FROM * 0.5, HARD_CORE)).toBe(CORE_HALF_SHARE);
    expect(profileShare(CORE_SOFT_END * 0.5, SOFT_CORE)).toBe(0);
    // With PLAIN_PROFILE it is 1 − s.
    for (const s of [0, 0.1, 0.37, 0.8, 1]) {
      expect(profileShare(s, PLAIN_PROFILE)).toBe(1 - s);
    }
    expect(REACH_SHARE).toEqual({third: 1 / 3, half: 1 / 2, most: 2 / 3, all: 1});
  });

  it.each([
    ['ball', BALL],
    ['bent pipe', BENT],
  ] as [string, Region][])('Lit from the top left on the %s: share = profileShare(min(1, n / 2w)) at every Reach and profile, also just either side of r', (_name, region) => {
    // Without a profile the share is 1 − s, so s is read from it.
    const plain = shareOfFade(region, lit());
    const spots: Point[] = [];
    const {bounds} = region;
    for (let y = bounds.top + 3; y < bounds.bottom; y += 7) {
      for (let x = bounds.left + 3; x < bounds.right; x += 7) {
        if (inRegion(region, {x, y})) {
          spots.push({x, y});
        }
      }
    }
    expect(spots.length).toBeGreaterThan(300);
    for (const reach of Object.values(REACH_SHARE)) {
      for (const [, boundary, core] of CASES) {
        const profile: ShadowProfile = {reach, boundary, core};
        const share = shareOfFade(region, lit(profile));
        for (const p of spots) {
          expect(share(p)).toBeCloseTo(profileShare(1 - plain(p), profile), 9);
        }
      }
      if (reach < 1) {
        // A spot with s just under r and one just over it.
        const under = spots.find(p => 1 - plain(p) > reach - 0.03 && 1 - plain(p) < reach - 0.005);
        const over = spots.find(p => 1 - plain(p) > reach + 0.005 && 1 - plain(p) < reach + 0.03);
        expect(under && over).toBeTruthy();
        const hard = shareOfFade(region, lit({reach, boundary: 'hard', core: false}));
        const soft = shareOfFade(region, lit({reach, boundary: 'soft', core: false}));
        expect(hard(under as Point)).toBe(1);
        expect(hard(over as Point)).toBe(0);
        expect(soft(under as Point)).toBeGreaterThan(0);
        expect(soft(over as Point)).toBe(0);
        expect(shareOfFade(region, lit({reach, boundary: 'hard', core: true}))(under as Point)).toBe(1);
        expect(shareOfFade(region, lit({reach, boundary: 'soft', core: true}))(over as Point)).toBeGreaterThan(0);
      }
    }
  });

  it('Lit with Reach Half on the ball: tone on the half away from the light, none on the half toward it', () => {
    for (const profile of [SOFT, HARD, SOFT_CORE, HARD_CORE]) {
      const share = shareOfFade(BALL, lit(profile));
      // Along the diagonal from the top left: the wall nearest the light, then the middle, then the far wall.
      expect(share({x: 300 - 80, y: 300 - 80})).toBe(0);
      expect(share({x: 300 + 90, y: 300 + 90})).toBeGreaterThan(0.4);
    }
  });

  it('Outline toward Middle, Reach Half, Soft: the tone lies in the outer half of each half-width', () => {
    const share = shareOfFade(LONG, outline('middle', SOFT));
    expect(share({x: 400, y: 101})).toBeGreaterThan(0.9);
    expect(share({x: 400, y: 199})).toBeGreaterThan(0.9);
    // 12.5 px of the 50 from the wall: s = 0.25, halfway through the tone.
    expect(share({x: 400, y: 112.5})).toBeCloseTo(0.5, 1);
    expect(share({x: 400, y: 187.5})).toBeCloseTo(0.5, 1);
    for (const y of [127, 140, 150, 160, 173]) {
      expect(share({x: 400, y})).toBe(0);
    }
  });

  it('Outline toward Edges, Reach Half, Soft: the tone lies in the middle half of the width, darkest on the middle line', () => {
    const share = shareOfFade(LONG, outline('edges', SOFT));
    expect(share({x: 400, y: 150})).toBeGreaterThan(0.95);
    expect(share({x: 400, y: 137.5})).toBeCloseTo(0.5, 1);
    expect(share({x: 400, y: 162.5})).toBeCloseTo(0.5, 1);
    for (const y of [101, 110, 123, 177, 190, 199]) {
      expect(share({x: 400, y})).toBe(0);
    }
  });

  it('Outline with each profile: share = profileShare(d / w) toward Middle and profileShare(1 − d / w) toward Edges', () => {
    const middle = shareOfFade(LONG, outline('middle'));
    const edges = shareOfFade(LONG, outline('edges'));
    for (const [, boundary, core] of CASES) {
      const profile: ShadowProfile = {reach: 1 / 2, boundary, core};
      const m = shareOfFade(LONG, outline('middle', profile));
      const e = shareOfFade(LONG, outline('edges', profile));
      for (let y = 101; y < 200; y += 3) {
        const p = {x: 400, y};
        // Without a profile Middle's share is 1 − d / w and Edges' is d / w.
        expect(m(p)).toBeCloseTo(profileShare(1 - middle(p), profile), 9);
        expect(e(p)).toBeCloseTo(profileShare(1 - edges(p), profile), 9);
      }
    }
  });

  it('Mirrored ignores the profile (Straight and Round read it since TASK-0030)', () => {
    for (const shape of ['mirrored'] as const) {
      const fade: Fade = {shape, direction: 'upLeft', toward: 'middle', to: 0};
      const o = opts({density: 40, fade});
      expect(toneLines(BALL, {...o, fade: {...fade, profile: HARD_CORE}})).toEqual(toneLines(BALL, o));
    }
  });

  it('Inner shapes Each: every area gets the same profile, measured against its own walls', () => {
    const halves = regionOf(
      [
        squareLoop(100, 100, 500, 300),
        line([
          [300, 100],
          [300, 300],
        ]),
      ],
      'off',
      'each',
    );
    expect(halves.parts?.length).toBe(2);
    const share = shareOfFade(halves, outline('middle', HARD));
    // Each half is 200 x 200 px with a half-width of about 100 px: hard tone up to 50 px from its own walls.
    for (const x of [140, 260, 340, 460]) {
      expect(share({x, y: 200})).toBe(1);
    }
    for (const x of [200, 400]) {
      expect(share({x, y: 200})).toBe(0);
    }
  });

  it('with PLAIN_PROFILE, or Soft and no Core in Edge tone, draws mark for mark what it draws without a profile', () => {
    const shapes = [BALL, BENT, LONG];
    const patterns: Partial<ToneOptions>[] = [
      {pattern: 'lines', angle: 135, density: 40},
      {pattern: 'crossed', angle: 45, density: 50},
      {pattern: 'dots', angle: 45, density: 60, size: 'fine'},
      {pattern: 'along', density: 40},
      {pattern: 'layered', angle: 45, density: 60},
    ];
    const fades: Fade[] = [lit(), outline('middle'), outline('edges'), {...lit(), to: 20}];
    for (const region of shapes) {
      for (const p of patterns) {
        for (const fade of fades) {
          for (const style of [{}, {towardLight: 'breaksUp' as const}, {hand: 'loose' as const, towardLight: 'breaksUp' as const}]) {
            const o = opts({...p, ...style, fade});
            expect(toneLines(region, {...o, fade: {...fade, profile: PLAIN_PROFILE}})).toEqual(toneLines(region, o));
          }
        }
      }
    }
    const before = profileBandOf(DRAWING, 'upLeft');
    const after = profileBandOf(DRAWING, 'upLeft', {boundary: 'soft', core: false});
    expect(Array.from(after.cells)).toEqual(Array.from(before.cells));
    for (const pattern of ['lines', 'crossed', 'dots', 'solid', 'along', 'layered', 'strokes'] as const) {
      for (const style of [{}, {towardLight: 'breaksUp' as const, hand: 'steady' as const}]) {
        const o: EdgeToneOptions = {pattern, angle: 45, density: 40, size: 'medium', fade: NO_FADE, ...style};
        expect(edgeLines(after, o)).toEqual(edgeLines(before, o));
      }
    }
  });

  it('Edge tone, Hard: the band is as wide as with Soft and flat, share 1 everywhere in it', () => {
    const soft = profileBandOf([VERTICAL], 'right');
    const hard = profileBandOf([VERTICAL], 'right', {boundary: 'hard'});
    expect(hard.boundary).toBe('hard');
    expect(Array.from(hard.cells)).toEqual(Array.from(soft.cells));
    expect(hard.areaPx).toBe(soft.areaPx);
    for (const x of [303, 310, 330, 350, 358]) {
      expect(hard.share(x, 400)).toBe(1);
    }
    expect(hard.share(362, 400)).toBe(0);
    expect(soft.share(330, 400)).toBeCloseTo(0.5, 2);
  });

  it('Edge tone, Soft with Core: half tone at the line, darkest in the outer part, and the tone ends at the Width (coordinator, 2026-12-13)', () => {
    const soft = profileBandOf([VERTICAL], 'right');
    const band = profileBandOf([VERTICAL], 'right', {core: true});
    expect(band.core).toBe(true);
    // The band is the band of Soft without Core: it ends at W, not at 1.25 × W.
    expect(Array.from(band.cells)).toEqual(Array.from(soft.cells));
    expect(band.share(302, 400)).toBe(CORE_HALF_SHARE);
    expect(band.share(310, 400)).toBe(CORE_HALF_SHARE);
    // The core: s from 0.544 to 0.8 of W (CORE_HALF_TO … 1 squeezed by CORE_SOFT_END).
    expect(band.share(300 + 0.6 * W, 400)).toBe(1);
    expect(band.share(300 + 0.75 * W, 400)).toBe(1);
    // Then falling to 0 at W: halfway at 0.9 W.
    expect(band.share(300 + 0.9 * W, 400)).toBeCloseTo(0.5, 6);
    expect(band.share(300 + W - 1, 400)).toBeGreaterThan(0);
    expect(band.share(300 + W + 1, 400)).toBe(0);
    // Hard with Core: half tone up to 0.68 W, then 1 up to W.
    const hardCore = profileBandOf([VERTICAL], 'right', {boundary: 'hard', core: true});
    expect(hardCore.share(310, 400)).toBe(CORE_HALF_SHARE);
    expect(hardCore.share(300 + 0.7 * W, 400)).toBe(1);
    expect(hardCore.share(300 + W - 1, 400)).toBe(1);
    expect(hardCore.share(300 + W + 1, 400)).toBe(0);
  });

  it('Hard with "Toward the light" Breaks up draws the same marks as with Stops: Lines, Crossed, Along and Layered', () => {
    const band = profileBandOf(DRAWING, 'upLeft', {boundary: 'hard'});
    for (const pattern of ['lines', 'crossed', 'along', 'layered'] as const) {
      for (const hand of ['even', 'loose'] as const) {
        for (const reach of [1 / 2, 1]) {
          const fade = lit({reach, boundary: 'hard', core: false}, 10);
          const stops = toneLines(BALL, opts({pattern, density: 60, hand, fade}));
          expect(toneLines(BALL, opts({pattern, density: 60, hand, fade, towardLight: 'breaksUp'}))).toEqual(stops);
        }
        const o: EdgeToneOptions = {pattern, angle: 45, density: 60, size: 'medium', fade: NO_FADE, hand};
        expect(edgeLines(band, {...o, towardLight: 'breaksUp'})).toEqual(edgeLines(band, o));
      }
    }
  });

  it('Core with Breaks up draws no dash or dot on the flat half tone (Lines on the ball)', () => {
    for (const profile of [SOFT_CORE, {...SOFT_CORE, reach: 1}]) {
      const fade = lit(profile);
      const share = shareOfFade(BALL, fade);
      // 40 %: the line thresholds are (k + 0.5) / 8 of 40 %. The half tone is 20 %, so the lines at 22.5 % and 27.5 %
      // lie just above it, and their zone of breaking up (10 % below) takes in the half tone.
      const o = opts({pattern: 'lines', angle: 45, density: 40, size: 'fine', fade});
      const stops = toneLines(BALL, o) as ToneMark[];
      const breaks = toneLines(BALL, {...o, towardLight: 'breaksUp'}) as ToneMark[];
      const kept = new Set(stops.map(m => JSON.stringify(m)));
      const added = breaks.filter(m => !kept.has(JSON.stringify(m)));
      // Breaks up keeps the lines of Stops and adds dashes and dots where the share changes.
      expect(breaks.length - added.length).toBe(stops.length);
      expect(added.length).toBeGreaterThan(10);
      const onFlatHalf = added.filter(m => share({x: (m.a.x + m.b.x) / 2, y: (m.a.y + m.b.y) / 2}) === CORE_HALF_SHARE);
      expect(onFlatHalf).toEqual([]);
      // The flat half tone is there, and lines run across it whole.
      expect(stops.some(m => share({x: (m.a.x + m.b.x) / 2, y: (m.a.y + m.b.y) / 2}) === CORE_HALF_SHARE)).toBe(true);
    }
  });

  it('Core with Breaks up in Edge tone and in Along draws no dash on the flat half tone either', () => {
    const band = profileBandOf(DRAWING, 'upLeft', {core: true});
    const o: EdgeToneOptions = {pattern: 'lines', angle: 45, density: 40, size: 'fine', fade: NO_FADE};
    const stops = edgeLines(band, o) as ToneMark[];
    const kept = new Set(stops.map(m => JSON.stringify(m)));
    const added = (edgeLines(band, {...o, towardLight: 'breaksUp'}) as ToneMark[]).filter(m => !kept.has(JSON.stringify(m)));
    expect(added.length).toBeGreaterThan(0);
    expect(added.filter(m => band.share((m.a.x + m.b.x) / 2, (m.a.y + m.b.y) / 2) === CORE_HALF_SHARE)).toEqual([]);
    const fade = lit(SOFT_CORE);
    const share = shareOfFade(BENT, fade);
    const along = toneLines(BENT, opts({pattern: 'along', density: 60, size: 'fine', fade, towardLight: 'breaksUp'}));
    const dashes = along.filter(l => !isBentLine(l)) as ToneMark[];
    expect(dashes.filter(m => share({x: (m.a.x + m.b.x) / 2, y: (m.a.y + m.b.y) / 2}) === CORE_HALF_SHARE)).toEqual([]);
  });

  it('Strokes with Hard run to the edge of the band', () => {
    const band = profileBandOf([VERTICAL], 'right', {boundary: 'hard'});
    const marks = edgeLines(band, {pattern: 'strokes', angle: 45, density: 30, size: 'medium', fade: NO_FADE}) as ToneMark[];
    expect(marks.length).toBeGreaterThan(50);
    // Away from the ends of the line, where the band is cut square.
    for (const m of marks.filter(s => s.a.y > 260 && s.a.y < 540)) {
      // The stroke ends where the share falls to 0, at W from the line, within a step.
      expect(m.b.x).toBeGreaterThan(300 + W - 2);
      expect(m.b.x).toBeLessThan(300 + W + 0.5);
    }
  });

  it.each([
    ['Soft', 'soft'],
    ['Hard', 'hard'],
  ] as [string, Boundary][])('Strokes with %s and Core: more strokes cross the core band than the half tone near the line, none shorter than 4 px', (_name, boundary) => {
    const band = profileBandOf([VERTICAL], 'right', {boundary, core: true});
    const marks = edgeLines(band, {pattern: 'strokes', angle: 45, density: 30, size: 'medium', fade: NO_FADE}) as ToneMark[];
    const crossing = (x: number) => marks.filter(m => Math.min(m.a.x, m.b.x) <= x && Math.max(m.a.x, m.b.x) >= x).length;
    const half = crossing(300 + 0.2 * W);
    const coreBand = crossing(300 + (boundary === 'soft' ? 0.7 : 0.85) * W);
    expect(half).toBeGreaterThan(20);
    expect(coreBand).toBeGreaterThan(1.5 * half);
    // Some start out in the band, where the share reaches their threshold; the rest at the ink.
    expect(marks.some(m => m.a.x > 300 + 0.3 * W)).toBe(true);
    expect(marks.some(m => m.a.x < 303)).toBe(true);
    for (const m of marks) {
      expect(length(m)).toBeGreaterThanOrEqual(EDGE_MIN_MARK_PX - 1e-9);
      expect(band.share(m.a.x, m.a.y)).toBeGreaterThan(0);
    }
  });

  it('Solid in Edge tone fills the same band with any Boundary and Core', () => {
    const plain = edgeLines(profileBandOf(DRAWING, 'upLeft'), {pattern: 'solid', angle: 45, density: 40, size: 'medium', fade: NO_FADE});
    expect(plain.length).toBeGreaterThan(50);
    for (const [, boundary, core] of CASES) {
      const band = profileBandOf(DRAWING, 'upLeft', {boundary, core});
      expect(edgeLines(band, {pattern: 'solid', angle: 45, density: 40, size: 'medium', fade: NO_FADE})).toEqual(plain);
    }
  });

  it('Hard and Core shape every pattern: full density up to the boundary, the half tone behind the core', () => {
    // Dots keep their full size up to the boundary with Hard.
    const fade = lit(HARD);
    const share = shareOfFade(BALL, fade);
    const dots = toneMarks(BALL, opts({pattern: 'dots', density: 60, size: 'fine', fade})).filter(m => share({x: m.a.x + 0.5, y: m.a.y}) === 1);
    expect(dots.length).toBeGreaterThan(50);
    const sizes = new Set(dots.map(m => m.widthPx.toFixed(6)));
    // Only the dots next to the wall are made smaller to fit.
    const largest = Math.max(...dots.map(m => m.widthPx));
    expect(dots.filter(m => m.widthPx === largest).length).toBeGreaterThan(0.8 * dots.length);
    expect(sizes.size).toBeLessThanOrEqual(3);
    // Layered with Core: behind the core only the sets the half tone reaches (60 % / 2 = 30 %: one set), in the core three.
    const core = lit(HARD_CORE);
    const coreShare = shareOfFade(BALL, core);
    const layered = toneMarks(BALL, opts({pattern: 'layered', angle: 0, density: 60, fade: core}));
    const angleOf = (m: ToneMark) => Math.round((Math.atan2(m.b.y - m.a.y, m.b.x - m.a.x) * 180) / Math.PI + 180) % 180;
    // A mark of the second set lies in the core band, so its middle never lies on the half tone.
    const middleOnHalf = new Set(layered.filter(m => coreShare({x: (m.a.x + m.b.x) / 2, y: (m.a.y + m.b.y) / 2}) === CORE_HALF_SHARE).map(angleOf));
    const inCore = new Set(layered.filter(m => pointsAlong(m).some(p => coreShare(p) === 1)).map(angleOf));
    expect(middleOnHalf.size).toBe(1);
    expect(inCore.size).toBe(2);
  });

  it("draws Along with Hard and with Core as polygons or as straight pieces ('pieces'), in Shape tone and Edge tone", () => {
    for (const profile of [HARD, SOFT_CORE, HARD_CORE]) {
      const fillLines = toneLines(BENT, opts({pattern: 'along', density: 60, fade: lit(profile)}));
      const band = profileBandOf(DRAWING, 'upLeft', {boundary: profile.boundary, core: profile.core});
      const edge = edgeLines(band, {pattern: 'along', angle: 45, density: 60, size: 'medium', fade: NO_FADE});
      for (const [region, lines] of [
        [BENT, fillLines],
        [band, edge],
      ] as [Region, ToneLine[]][]) {
        const bent = lines.filter(isBentLine);
        expect(bent.length).toBeGreaterThan(0);
        const polygons = drawnElements(lines, 'polygon');
        const pieces = drawnElements(lines, 'pieces');
        expect(polygons.filter(e => e.kind === 'polygon').length).toBe(bent.length);
        expect(pieces.every(e => e.kind === 'line')).toBe(true);
        expect(pieces.length).toBe(bent.reduce((n, l) => n + piecesOf(l).length, 0) + lines.length - bent.length);
        for (const e of pieces) {
          if (e.kind === 'line') {
            expect(pointsAlong(e).every(p => nearRegion(region, p))).toBe(true);
          }
        }
      }
    }
  });

  it('gives the same marks for the same input twice', () => {
    const o = opts({pattern: 'lines', density: 40, fade: lit(SOFT_CORE), towardLight: 'breaksUp', hand: 'loose'});
    expect(toneLines(BALL, o)).toEqual(toneLines(BALL, o));
    const e: EdgeToneOptions = {pattern: 'strokes', angle: 45, density: 30, size: 'medium', fade: NO_FADE};
    expect(edgeLines(profileBandOf(DRAWING, 'upLeft', {core: true}), e)).toEqual(edgeLines(profileBandOf(DRAWING, 'upLeft', {core: true}), e));
  });
});


describe('Edge tone reads the light: Form, Front and the Cast shadow (TASK-0023)', () => {
  const W = EDGE_WIDTH_PX.medium;
  const line = (points: [number, number][], widthPx = 2): OutlineStroke => ({points: points.map(([x, y]) => ({x, y})), widthPx});
  function lightBandOf(strokes: OutlineStroke[], light: Light, shadow: Shadow, more: Partial<EdgeOptions> = {}): EdgeBand {
    const found = findEdgeBand(strokes, PAGE, {light, shadow, width: 'medium', closeGaps: 'off', ...more});
    if (!found.ok) {
      throw new Error('expected a band, got ' + found.reason);
    }
    return found.band;
  }
  const castOf = (strokes: OutlineStroke[], light: Light, more: Partial<EdgeOptions> = {}) => lightBandOf(strokes, light, 'cast', more);
  /** The drawing of the TASK-0019 tests: a circle of three strokes that meet end to end, an arc inside it, an S-line beside it. */
  const DRAWING: OutlineStroke[] = (() => {
    const arcOf = (cx: number, cy: number, radius: number, from: number, to: number, steps: number): [number, number][] => {
      const pts: [number, number][] = [];
      for (let k = 0; k <= steps; k++) {
        const a = from + ((to - from) * k) / steps;
        pts.push([cx + radius * Math.cos(a), cy + radius * Math.sin(a)]);
      }
      return pts;
    };
    const third = (2 * Math.PI) / 3;
    const s: [number, number][] = [];
    for (let k = 0; k <= 60; k++) {
      s.push([700 + 60 * Math.sin((k / 60) * 2 * Math.PI), 250 + 5 * k]);
    }
    return [
      line(arcOf(400, 400, 150, 0, third, 24), 3),
      line(arcOf(400, 400, 150, third, 2 * third, 24), 3),
      line(arcOf(400, 400, 150, 2 * third, 3 * third, 24), 3),
      line(arcOf(400, 470, 70, Math.PI, 2 * Math.PI, 20)),
      line(s, 3),
    ];
  })();
  const S_LINE = DRAWING[4];
  /** A closed circle as one stroke. */
  const circleOf = (cx: number, cy: number, radius: number, widthPx = 3): OutlineStroke => {
    const pts: [number, number][] = [];
    for (let k = 0; k <= 96; k++) {
      pts.push([cx + radius * Math.cos((k * Math.PI) / 48), cy + radius * Math.sin((k * Math.PI) / 48)]);
    }
    return line(pts, widthPx);
  };
  /** The worked example of step 7: a vertical line at x = 100 from y = 0 to y = 200. */
  const STEP7 = line([
    [100, 0],
    [100, 200],
  ]);
  const ALL_PATTERNS = ['lines', 'crossed', 'dots', 'solid', 'along', 'layered', 'strokes'] as const;
  const toneOf = (pattern: EdgeToneOptions['pattern'], more: Partial<EdgeToneOptions> = {}): EdgeToneOptions => ({pattern, angle: 45, density: 40, size: 'medium', fade: NO_FADE, ...more});
  /** The distance from p to the centre of the stroke. */
  const toStroke = (p: Point, s: OutlineStroke): number => {
    let best = Infinity;
    for (let i = 1; i < s.points.length; i++) {
      best = Math.min(best, distanceToMark(p, {a: s.points[i - 1], b: s.points[i], widthPx: 0}));
    }
    return best;
  };

  /**
   * The marks of Edge tone on DRAWING, recorded before this task from Side ↖ and Side Both (fingerprint), with Lines,
   * Crossed, Dots, Solid, Along, Layered and Strokes, Hand Steady and "Toward the light" Breaks up, for Soft (plain), Hard
   * with Core and Soft with Core. Form with the light ↖ and with Front must draw them mark for mark.
   * The values were recorded from Side ↖ and Side Both; the current Form output matched them at 4 decimals on Node 24 on 2026-12-15,
   * and the values are now kept at 2 decimals so that Node 20 and Node 24 agree.
   */
  const SIDE_MARKS: [Light, 'plain' | 'hardCore' | 'softCore', EdgeToneOptions['pattern'], string][] = [
    ['upLeft', 'plain', 'lines', '189:2db8d17e'],
    ['upLeft', 'plain', 'crossed', '223:55f0cd5c'],
    ['upLeft', 'plain', 'dots', '139:4cd9f311'],
    ['upLeft', 'plain', 'solid', '240:ef5aeaad'],
    ['upLeft', 'plain', 'along', '148:e13421f3'],
    ['upLeft', 'plain', 'layered', '147:6a211fb7'],
    ['upLeft', 'plain', 'strokes', '150:897a0f01'],
    ['upLeft', 'hardCore', 'lines', '93:dad781c0'],
    ['upLeft', 'hardCore', 'crossed', '118:30b1951'],
    ['upLeft', 'hardCore', 'dots', '128:212f4d07'],
    ['upLeft', 'hardCore', 'solid', '240:ef5aeaad'],
    ['upLeft', 'hardCore', 'along', '48:d8629f93'],
    ['upLeft', 'hardCore', 'layered', '86:37075196'],
    ['upLeft', 'hardCore', 'strokes', '145:43729f0'],
    ['upLeft', 'softCore', 'lines', '112:11b5b1d1'],
    ['upLeft', 'softCore', 'crossed', '140:8a45a599'],
    ['upLeft', 'softCore', 'dots', '134:74089c85'],
    ['upLeft', 'softCore', 'solid', '240:ef5aeaad'],
    ['upLeft', 'softCore', 'along', '55:fa060d5c'],
    ['upLeft', 'softCore', 'layered', '96:b2bbf082'],
    ['upLeft', 'softCore', 'strokes', '161:8e70063c'],
    ['front', 'plain', 'lines', '412:5a5ebd06'],
    ['front', 'plain', 'crossed', '453:b9ba3ed7'],
    ['front', 'plain', 'dots', '411:d9d1bdd0'],
    ['front', 'plain', 'solid', '283:f1de3ffe'],
    ['front', 'plain', 'along', '534:167a688'],
    ['front', 'plain', 'layered', '360:2f8d2bb8'],
    ['front', 'plain', 'strokes', '385:1794f7c9'],
    ['front', 'hardCore', 'lines', '171:ebf683b4'],
    ['front', 'hardCore', 'crossed', '196:487745c5'],
    ['front', 'hardCore', 'dots', '406:7d26cc13'],
    ['front', 'hardCore', 'solid', '283:f1de3ffe'],
    ['front', 'hardCore', 'along', '36:cebdaaa4'],
    ['front', 'hardCore', 'layered', '136:daa8b9f9'],
    ['front', 'hardCore', 'strokes', '342:69ad679b'],
    ['front', 'softCore', 'lines', '215:1ab3c516'],
    ['front', 'softCore', 'crossed', '261:1a38d66b'],
    ['front', 'softCore', 'dots', '411:5a042d5b'],
    ['front', 'softCore', 'solid', '283:f1de3ffe'],
    ['front', 'softCore', 'along', '47:2df5c801'],
    ['front', 'softCore', 'layered', '204:54ed8890'],
    ['front', 'softCore', 'strokes', '385:7bcc24bd'],
  ];
  it('Form with the light ↖ and with Front draws mark for mark what Side ↖ and Side Both drew', () => {
    const profiles = {plain: {}, hardCore: {boundary: 'hard' as const, core: true}, softCore: {core: true}};
    for (const [light, profile, pattern, marks] of SIDE_MARKS) {
      const band = lightBandOf(DRAWING, light, 'form', profiles[profile]);
      expect([light, profile, pattern, fingerprint(edgeLines(band, toneOf(pattern, {hand: 'steady', towardLight: 'breaksUp'})), 2)]).toEqual([light, profile, pattern, marks]);
    }
    expect(SIDE_MARKS.length).toBe(42);
  });

  it('keeps the light and the shadow kind on the band; a light that is not a direction is Front', () => {
    const band = castOf([STEP7], 'left');
    expect([band.light, band.shadow]).toEqual(['left', 'cast']);
    const form = lightBandOf([STEP7], 'upLeft', 'form');
    expect([form.light, form.shadow]).toEqual(['upLeft', 'form']);
    expect(lightBandOf([STEP7], 'sideways' as Light, 'form').light).toBe('front');
  });

  it('gives the worked values of step 7: a vertical line, the light ←, Soft', () => {
    const band = castOf([STEP7], 'left');
    expect(band.share(130, 100)).toBeCloseTo(0.5, 9);
    expect(band.share(170, 100)).toBe(0);
    expect(band.share(70, 100)).toBe(0);
    expect(band.share(130, 230)).toBe(0);
    // The shadow ends square along the light below the line's end.
    expect(band.share(130, 199)).toBeGreaterThan(0.45);
    // Exactly on the pieces, between cell centres too.
    expect(band.share(130.3, 100.7)).toBeCloseTo(1 - 30.3 / W, 9);
    // With the light ↖ the ray runs at 45°: c = 30 × √2.
    expect(castOf([STEP7], 'upLeft').share(130, 100)).toBeCloseTo(1 - (30 * Math.SQRT2) / W, 9);
    // distance stays the distance to the nearest line.
    expect(band.distance(130, 100)).toBeCloseTo(30, 9);
    expect(band.areas).toBe(0);
  });

  it('gives a level line no cast tone with the light ← or →, and a vertical line none with the light ↑ or ↓', () => {
    const level = line([
      [200, 300],
      [600, 300],
    ]);
    for (const light of ['left', 'right'] as Light[]) {
      const band = castOf([level], light);
      expect(band.areaPx).toBe(0);
      expect(edgeLines(band, toneOf('lines'))).toEqual([]);
    }
    for (const light of ['up', 'down'] as Light[]) {
      expect(castOf([STEP7], light).areaPx).toBe(0);
    }
  });

  it('puts the cast tone of a closed circle lit from ↖ only outside it, below and to the right, and none inside', () => {
    const band = castOf([circleOf(400, 400, 150)], 'upLeft');
    const centres = cellCentres(band);
    expect(centres.length).toBeGreaterThan(1000);
    for (const p of centres) {
      const r = Math.hypot(p.x - 400, p.y - 400);
      // Nothing inside the inner edge of the ink, nothing on the light's side, nothing beyond the Width.
      expect(r).toBeGreaterThan(148.5);
      expect(p.x + p.y).toBeGreaterThan(800 - 4);
      expect(r).toBeLessThan(150 + W + 2);
    }
    expect(centres.some(p => p.y > 560)).toBe(true);
    expect(centres.some(p => p.x > 560)).toBe(true);
    // A ball smaller than the Width throws no shadow into its own inside either.
    const small = castOf([circleOf(400, 400, 20)], 'upLeft');
    expect(cellCentres(small).every(p => Math.hypot(p.x - 400, p.y - 400) > 18.5)).toBe(true);
    expect(small.areaPx).toBeGreaterThan(0);
  });

  it('puts the cast tone of a closed box lit from ↖ only outside it, below and to the right within the Width, and none inside', () => {
    // A box has straight walls and corners; its own walls must not throw tone into its inside.
    const band = castOf([squareLoop(300, 300, 500, 500, 3)], 'upLeft');
    const centres = cellCentres(band);
    expect(centres.length).toBeGreaterThan(500);
    for (const p of centres) {
      // Outside the box: right of x = 500 or below y = 500 (a cell and half the ink of slack), never inside it.
      expect([p.x, p.y, p.x > 498 || p.y > 498]).toEqual([p.x, p.y, true]);
      // Below and to the right of the light's side: nothing left of or above the box's top-left corner.
      expect(p.x).toBeGreaterThan(300);
      expect(p.y).toBeGreaterThan(300);
      // Within the Width of the far walls.
      expect(p.x).toBeLessThan(500 + W + 2);
      expect(p.y).toBeLessThan(500 + W + 2);
    }
    expect(centres.some(p => p.x > 500 && p.y < 500)).toBe(true);
    expect(centres.some(p => p.y > 500 && p.x < 500)).toBe(true);
    expect(band.share(400, 400)).toBe(0);
    expect(band.share(330, 330)).toBe(0);
  });

  it('lets a fold line and an inner shape inside an outline cast tone inside it, but not the outline itself', () => {
    const outline = squareLoop(100, 100, 500, 500, 3);
    const fold = line([
      [300, 150],
      [300, 350],
    ]);
    const eye = circleOf(200, 420, 30, 2);
    const band = castOf([outline, fold, eye], 'left');
    expect(band.areas).toBeGreaterThan(0);
    // The fold casts inside: c = 30.
    expect(band.share(330, 250)).toBeCloseTo(0.5, 9);
    // Below the fold the ray reaches the left wall, more than W away.
    expect(band.share(330, 400)).toBe(0);
    // Inside, beside the left wall: the wall is the first line the ray crosses, so no tone.
    expect(band.share(130, 250)).toBe(0);
    // Outside, right of the right wall: the outline throws its shadow outside.
    expect(band.share(530, 250)).toBeCloseTo(0.5, 9);
    // The inner shape (an eye) casts inside the face: its right side at x = 230, c = 20.
    expect(band.share(250, 420)).toBeCloseTo(1 - 20 / W, 9);
  });

  it('puts the cast tone of an open S-line only behind it, on the side away from the light', () => {
    const band = castOf([S_LINE], 'upLeft');
    const a = {x: -Math.SQRT1_2, y: -Math.SQRT1_2};
    const centres = cellCentres(band);
    expect(centres.length).toBeGreaterThan(500);
    let checked = 0;
    for (const p of centres) {
      const share = band.share(p.x, p.y);
      if (share > 0 && share < 1 && toStroke(p, S_LINE) > 2) {
        // Going toward the light from p by c = (1 − share) × W reaches the line's centre.
        const c = (1 - share) * W;
        expect(toStroke({x: p.x + a.x * c, y: p.y + a.y * c}, S_LINE)).toBeLessThan(1e-6);
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(500);
    // Spots on the light's side of the line, where the ray runs off into the paper, get none.
    // The left bulge's tip is (640, 475); the right bulge turns near (760, 330).
    expect(band.share(626, 461)).toBe(0);
    expect(band.share(746, 321)).toBe(0);
    // Their counterparts away from the light are in the shadow.
    expect(band.share(654, 489)).toBeGreaterThan(0.5);
    expect(band.share(770, 345)).toBeGreaterThan(0.5);
  });

  it('is flat with Hard: share 1 up to W, 0 beyond, as wide as Soft; Core is ignored with Cast', () => {
    const soft = castOf([STEP7], 'left');
    const hard = castOf([STEP7], 'left', {boundary: 'hard'});
    expect(Array.from(hard.cells)).toEqual(Array.from(soft.cells));
    for (let c = 1; c < W; c += 0.5) {
      expect([c, hard.share(100 + c, 100)]).toEqual([c, 1]);
    }
    expect(hard.share(100 + W + 0.5, 100)).toBe(0);
    for (const p of cellCentres(hard)) {
      expect(hard.share(p.x, p.y)).toBe(1);
    }
    for (const boundary of ['soft', 'hard'] as Boundary[]) {
      const plain = castOf(DRAWING, 'upLeft', {boundary});
      const cored = castOf(DRAWING, 'upLeft', {boundary, core: true});
      expect(cored.core).toBe(false);
      expect(Array.from(cored.cells)).toEqual(Array.from(plain.cells));
      for (const pattern of ALL_PATTERNS) {
        expect(edgeLines(cored, toneOf(pattern))).toEqual(edgeLines(plain, toneOf(pattern)));
      }
    }
  });

  it('gives no cast shadow with the light at Front: ok, and a band of no cells', () => {
    const found = findEdgeBand(DRAWING, PAGE, {light: 'front', shadow: 'cast', width: 'medium', closeGaps: 'off'});
    expect(found.ok).toBe(true);
    if (found.ok) {
      expect(found.band.areaPx).toBe(0);
      expect(found.band.light).toBe('front');
      for (const pattern of ALL_PATTERNS) {
        expect(edgeLines(found.band, toneOf(pattern))).toEqual([]);
      }
    }
  });

  it('varies the share along a hand-drawn straight line by at most 0.05 at the same distance', () => {
    const pts: [number, number][] = [];
    for (let k = 0; k <= 80; k++) {
      const wobble = 0.3 * Math.sin(k * 1.7);
      pts.push([200 + 5 * k - 0.243 * wobble, 700 + 1.25 * k + 0.97 * wobble]);
    }
    const band = castOf([line(pts, 3)], 'upLeft');
    // The normal (−0.243, 0.970) points away from the light ↖; spots 20 px out from the line.
    const shares: number[] = [];
    for (let k = 16; k <= 64; k++) {
      shares.push(band.share(200 + 5 * k - 0.243 * 20, 700 + 1.25 * k + 0.97 * 20));
    }
    expect(Math.min(...shares)).toBeGreaterThan(0.2);
    expect(Math.max(...shares) - Math.min(...shares)).toBeLessThanOrEqual(0.05);
  });

  it('draws every pattern in a cast band, every mark in the band, the same marks twice', () => {
    for (const boundary of ['soft', 'hard'] as Boundary[]) {
      const band = castOf(DRAWING, 'upLeft', {boundary});
      for (const pattern of ALL_PATTERNS) {
        const lines = edgeLines(band, toneOf(pattern, {hand: 'loose'}));
        expect([boundary, pattern, lines.length > 0]).toEqual([boundary, pattern, true]);
        for (const m of lines.flatMap(l => (isBentLine(l) ? piecesOf(l) : [l]))) {
          expect(pointsAlong(m).every(p => nearRegion(band, p))).toBe(true);
        }
        expect(edgeLines(castOf(DRAWING, 'upLeft', {boundary}), toneOf(pattern, {hand: 'loose'}))).toEqual(lines);
      }
    }
  });

  it('draws Along in a cast band at 1, 2, 3 ... gaps from the line, ending where the share runs out', () => {
    const band = castOf([STEP7], 'upLeft');
    const gap = LINE_WIDTH_PX.medium / 0.4;
    const lines = edgeLines(band, toneOf('along'));
    expect(lines.length).toBeGreaterThan(1);
    const levels = new Set<number>();
    for (const l of lines) {
      expect(isBentLine(l)).toBe(true);
      for (const p of (l as BentLine).points) {
        const d = band.distance(p.x, p.y);
        const k = Math.round(d / gap);
        expect(k).toBeGreaterThanOrEqual(1);
        expect(Math.abs(d - k * gap)).toBeLessThan(0.75);
        expect(p.x).toBeGreaterThan(100);
        expect(nearRegion(band, p)).toBe(true);
        levels.add(k);
      }
    }
    expect(levels.size).toBeGreaterThan(1);
  });

  it('starts Strokes in a cast band at the line, on its shadow side, and ends them inside the shadow', () => {
    for (const drawing of [[STEP7], [S_LINE], [circleOf(400, 400, 150)]]) {
      const band = castOf(drawing, 'upLeft');
      const strokes = edgeLines(band, toneOf('strokes')) as ToneMark[];
      expect(strokes.length).toBeGreaterThan(5);
      for (const m of strokes) {
        const atLine = Math.min(...drawing.map(s => toStroke(m.a, s)));
        expect(atLine).toBeLessThan(drawing[0].widthPx / 2 + 3);
        // On the shadow side, close to the line: the share there is high.
        expect(band.share(m.a.x, m.a.y)).toBeGreaterThan(0.6);
        expect(pointsAlong(m).every(p => band.share(p.x, p.y) > 0)).toBe(true);
        expect(length(m)).toBeGreaterThanOrEqual(EDGE_MIN_MARK_PX);
      }
    }
    // The vertical line with the light ↖: every stroke on its right.
    const right = edgeLines(castOf([STEP7], 'upLeft'), toneOf('strokes')) as ToneMark[];
    expect(right.every(m => m.a.x > 100 && m.b.x > 100)).toBe(true);
  });

  it("draws Along in a cast band as polygons or as straight pieces ('pieces'), in the band both ways", () => {
    const band = castOf(DRAWING, 'upLeft');
    for (const hand of ['even', 'loose'] as const) {
      const lines = edgeLines(band, toneOf('along', {hand}));
      const bent = lines.filter(isBentLine);
      expect(bent.length).toBeGreaterThan(0);
      const polygons = drawnElements(lines, 'polygon');
      const pieces = drawnElements(lines, 'pieces');
      expect(polygons.filter(e => e.kind === 'polygon').length).toBe(bent.length);
      expect(pieces.every(e => e.kind === 'line')).toBe(true);
      expect(pieces.length).toBe(bent.reduce((n, l) => n + piecesOf(l).length, 0) + lines.length - bent.length);
      for (const e of pieces) {
        if (e.kind === 'line') {
          expect(pointsAlong(e).every(p => nearRegion(band, p))).toBe(true);
        }
      }
      for (const e of polygons) {
        if (e.kind === 'polygon') {
          expect(e.points.every(p => nearRegion(band, p))).toBe(true);
        }
      }
    }
  });

  it('finds the cast band of a 600 × 600 px drawing and fills it with Lines in well under a second', () => {
    const strokes: OutlineStroke[] = [...squareStrokes(200, 200, 800, 800, 3)];
    for (let k = 0; k < 8; k++) {
      const pts: [number, number][] = [];
      for (let j = 0; j <= 100; j++) {
        pts.push([230 + 5.4 * j, 260 + 70 * k + 12 * Math.sin(j / 6)]);
      }
      strokes.push(line(pts, 2));
    }
    const started = Date.now();
    const band = castOf(strokes, 'upLeft', {width: 'wide'});
    const marks = edgeLines(band, toneOf('lines', {density: 100, size: 'fine'}));
    expect(band.areaPx).toBeGreaterThan(100000);
    expect(marks.length).toBeGreaterThan(300);
    expect(Date.now() - started).toBeLessThan(speedLimit(1000));
  });
});

/** The distance from p to the straight mark m. */
describe('Edge tone: Boundary and Core without finding the lines again (TASK-0028)', () => {
  const PROFILES: {boundary: Boundary; core: boolean}[] = [
    {boundary: 'hard', core: true},
    {boundary: 'soft', core: false},
    {boundary: 'soft', core: true},
    {boundary: 'hard', core: false},
  ];
  const BENT: OutlineStroke = {
    points: [
      {x: 300, y: 900},
      {x: 420, y: 860},
      {x: 520, y: 760},
      {x: 640, y: 720},
      {x: 760, y: 600},
    ],
    widthPx: 4,
  };
  const FOLD: OutlineStroke = {
    points: [
      {x: 650, y: 650},
      {x: 760, y: 700},
      {x: 820, y: 820},
    ],
    widthPx: 3,
  };
  const CASES: [string, OutlineStroke[], Omit<EdgeOptions, 'boundary' | 'core'>][] = [
    ['a square, Form, light from the upper left', squareStrokes(200, 200, 600, 600), {light: 'upLeft', shadow: 'form', width: 'medium', closeGaps: 'off'}],
    ['a circle, Form, Front, wide, white tone', [circleLoop(700, 1000, 220)], {light: 'front', shadow: 'form', width: 'wide', closeGaps: 'off', underInk: false}],
    ['an open bent line, Form, light from the right, narrow', [BENT], {light: 'right', shadow: 'form', width: 'narrow', closeGaps: 'off'}],
    ['a square with a fold inside, Form, Close gaps', [...squareStrokes(550, 550, 950, 950, 3), FOLD], {light: 'downRight', shadow: 'form', width: 'medium', closeGaps: 'small'}],
    ['a square with a fold inside, Cast, light from the upper right', [...squareStrokes(550, 550, 950, 950, 3), FOLD], {light: 'upRight', shadow: 'cast', width: 'medium', closeGaps: 'off'}],
    ['an open bent line, Cast, light from below', [BENT], {light: 'down', shadow: 'cast', width: 'wide', closeGaps: 'off'}],
  ];
  const TONES: EdgeToneOptions[] = [
    {pattern: 'lines', angle: 45, density: 40, size: 'medium', fade: NO_FADE, hand: 'even', towardLight: 'breaksUp'},
    {pattern: 'dots', angle: 45, density: 30, size: 'fine', fade: NO_FADE, hand: 'steady', towardLight: 'stops'},
    {pattern: 'solid', angle: 45, density: 30, size: 'medium', fade: NO_FADE, hand: 'even', towardLight: 'stops'},
    {pattern: 'along', angle: 45, density: 60, size: 'medium', fade: NO_FADE, hand: 'loose', towardLight: 'stops'},
    {pattern: 'strokes', angle: 45, density: 50, size: 'medium', fade: NO_FADE, hand: 'steady', towardLight: 'stops'},
    {pattern: 'layered', angle: 90, density: 70, size: 'medium', fade: NO_FADE, hand: 'even', towardLight: 'stops'},
  ];

  it('gives the band of findEdgeBand, mark for mark, for every Boundary and Core, from one search for the lines', () => {
    for (const [name, strokes, base] of CASES) {
      const ground = findEdgeGround(strokes, PAGE, base);
      if (!ground) {
        throw new Error('no ground for ' + name);
      }
      let marked = 0;
      for (const profile of PROFILES) {
        const split = edgeBandFrom(ground, profile);
        const found = findEdgeBand(strokes, PAGE, {...base, ...profile});
        if (!found.ok) {
          throw new Error('no band for ' + name);
        }
        const whole = found.band;
        const what = [name, profile.boundary, profile.core];
        expect([...what, split.cells.length, Buffer.from(split.cells).equals(Buffer.from(whole.cells))]).toEqual([...what, whole.cells.length, true]);
        expect([...what, split.bounds, split.areaPx, split.areas, split.boundary, split.core]).toEqual([...what, whole.bounds, whole.areaPx, whole.areas, whole.boundary, whole.core]);
        for (const tone of TONES) {
          const wholeLines = edgeLines(whole, tone);
          expect([...what, tone.pattern, fingerprint(edgeLines(split, tone))]).toEqual([...what, tone.pattern, fingerprint(wholeLines)]);
          marked += wholeLines.length;
        }
      }
      expect([name, marked > 0]).toEqual([name, true]);
    }
  });

  it('finds nothing where findEdgeBand finds nothing', () => {
    expect(findEdgeGround([], PAGE, {light: 'front', shadow: 'form', width: 'medium', closeGaps: 'off'})).toBeNull();
    expect(findEdgeBand([], PAGE, {light: 'front', shadow: 'form', width: 'medium', closeGaps: 'off'})).toEqual({ok: false, reason: 'nothing'});
  });
});

function distanceToMark(p: Point, m: ToneMark): number {
  const vx = m.b.x - m.a.x;
  const vy = m.b.y - m.a.y;
  const l2 = vx * vx + vy * vy;
  const t = l2 > 0 ? Math.max(0, Math.min(1, ((p.x - m.a.x) * vx + (p.y - m.a.y) * vy) / l2)) : 0;
  return Math.hypot(p.x - m.a.x - t * vx, p.y - m.a.y - t * vy);
}

/** Whether two straight marks cross: each one's ends lie on opposite sides of the other. */
function crosses(p: ToneMark, q: ToneMark): boolean {
  const side = (a: Point, b: Point, c: Point) => Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
  return side(p.a, p.b, q.a) * side(p.a, p.b, q.b) < 0 && side(q.a, q.b, p.a) * side(q.a, q.b, p.b) < 0;
}

describe('Reach, Boundary and Core on the straight and the round fade (TASK-0030)', () => {
  const PROFILES: [string, Boundary, boolean][] = [
    ['Soft', 'soft', false],
    ['Hard', 'hard', false],
    ['Soft with Core', 'soft', true],
    ['Hard with Core', 'hard', true],
  ];
  const REACHES = [REACH_SHARE.third, REACH_SHARE.half, REACH_SHARE.all];
  const withProfile = (fade: Fade, profile?: ShadowProfile): Fade => (profile ? {...fade, profile} : fade);
  /** 300 x 200 px. */
  const RECT = regionOf([squareLoop(100, 100, 400, 300)]);
  const BALL = regionOf([circleLoop(300, 300, 120)]);
  function shareOfFade(region: Region, fade: Fade): (p: Point) => number {
    const share = fadeShare(region, fade);
    if (!share) {
      throw new Error('expected a fade');
    }
    return share;
  }
  /** The corners of each row's filled span, as the fades measure the area. */
  function spanCorners(region: Region): Point[] {
    const {cols, rows, cell, origin, cells} = region;
    const out: Point[] = [];
    for (let r = 0; r < rows; r++) {
      let first = -1;
      let last = -1;
      for (let c = 0; c < cols; c++) {
        if (cells[r * cols + c] === 1) {
          first = first < 0 ? c : first;
          last = c;
        }
      }
      if (first >= 0) {
        for (const x of [origin.x + first * cell, origin.x + (last + 1) * cell]) {
          for (const y of [origin.y + r * cell, origin.y + (r + 1) * cell]) {
            out.push({x, y});
          }
        }
      }
    }
    return out;
  }
  /** The straight fade's extent along its direction: s = (p · axis − min) / (max − min). */
  function extentAlong(region: Region, direction: FadeDirection): {axis: Point; min: number; max: number} {
    const axis = TOWARD[direction];
    const values = spanCorners(region).map(p => p.x * axis.x + p.y * axis.y);
    return {axis, min: Math.min(...values), max: Math.max(...values)};
  }
  const marksOf = (lines: ToneLine[]): ToneMark[] => lines.flatMap(l => (isBentLine(l) ? piecesOf(l) : [l]));
  const middleOf = (m: ToneMark): Point => ({x: (m.a.x + m.b.x) / 2, y: (m.a.y + m.b.y) / 2});

  it.each(['right', 'upLeft'] as FadeDirection[])('straight fade toward %s on a rectangle: share = profileShare(s) at s = 0, 0.2, 0.4, 0.6 and 0.9', direction => {
    const {axis, min, max} = extentAlong(RECT, direction);
    const plain = shareOfFade(RECT, straight(direction));
    // Points on the line through the middle of the rectangle along the axis, at the wanted s.
    const centre = {x: 250, y: 200};
    const c = centre.x * axis.x + centre.y * axis.y;
    const at = (s: number): Point => {
      const v = min + s * (max - min) - c;
      return {x: centre.x + v * axis.x, y: centre.y + v * axis.y};
    };
    for (const s of [0, 0.2, 0.4, 0.6, 0.9]) {
      // Without a profile the share is 1 − s, so the measure is the one the plain fade has.
      expect(1 - plain(at(s))).toBeCloseTo(s, 9);
      for (const reach of REACHES) {
        for (const [, boundary, core] of PROFILES) {
          const profile: ShadowProfile = {reach, boundary, core};
          expect(shareOfFade(RECT, withProfile(straight(direction), profile))(at(s))).toBeCloseTo(profileShare(s, profile), 9);
        }
      }
    }
    // Everywhere in the rectangle it is profileShare of the plain fade's s.
    for (let y = 103; y < 300; y += 11) {
      for (let x = 103; x < 400; x += 11) {
        const profile: ShadowProfile = {reach: 1 / 2, boundary: 'soft', core: true};
        expect(shareOfFade(RECT, withProfile(straight(direction), profile))({x, y})).toBeCloseTo(profileShare(1 - plain({x, y}), profile), 9);
      }
    }
  });

  it.each(['middle', 'edges'] as FadeToward[])('round fade toward %s on a ball: s = 0 and s = 1 at the farthest filled point and in the middle', toward => {
    const {bounds} = BALL;
    const cx = (bounds.left + bounds.right) / 2;
    const cy = (bounds.top + bounds.bottom) / 2;
    const hw = (bounds.right - bounds.left) / 2;
    const hh = (bounds.bottom - bounds.top) / 2;
    const corners = spanCorners(BALL);
    const distance = (p: Point) => Math.hypot((p.x - cx) / hw, (p.y - cy) / hh);
    const farthest = corners.reduce((a, b) => (distance(b) > distance(a) ? b : a));
    const middle = {x: cx, y: cy};
    const plain = shareOfFade(BALL, round(toward));
    for (const reach of REACHES) {
      for (const [, boundary, core] of PROFILES) {
        const profile: ShadowProfile = {reach, boundary, core};
        const share = shareOfFade(BALL, withProfile(round(toward), profile));
        // Middle: s is 0 at the farthest point and 1 in the middle. Edges: the other way.
        expect(share(farthest)).toBeCloseTo(profileShare(toward === 'middle' ? 0 : 1, profile), 9);
        expect(share(middle)).toBeCloseTo(profileShare(toward === 'middle' ? 1 : 0, profile), 9);
        for (let y = 190; y < 410; y += 13) {
          for (let x = 190; x < 410; x += 13) {
            expect(share({x, y})).toBeCloseTo(profileShare(1 - plain({x, y}), profile), 9);
          }
        }
      }
    }
  });

  it('with PLAIN_PROFILE the straight and round fades draw mark for mark what they draw without a profile', () => {
    const patterns: Partial<ToneOptions>[] = [
      {pattern: 'lines', angle: 45, density: 50},
      {pattern: 'lines', angle: 135, density: 40},
      {pattern: 'crossed', angle: 45, density: 50},
      {pattern: 'dots', angle: 45, density: 50},
      {pattern: 'solid'},
      {pattern: 'along', density: 40},
      {pattern: 'layered', angle: 45, density: 60},
    ];
    const fades: Fade[] = [straight('upLeft'), straight('right', 20), round('middle'), round('edges')];
    for (const region of [RECT, BALL]) {
      for (const p of patterns) {
        for (const fade of fades) {
          for (const style of [{}, {towardLight: 'breaksUp' as const, hand: 'loose' as const}]) {
            const o = opts({...p, ...style, fade});
            const before = toneLines(region, o);
            expect(fingerprint(toneLines(region, {...o, fade: withProfile(fade, PLAIN_PROFILE)}))).toBe(fingerprint(before));
          }
        }
      }
    }
  });

  it('Soft with "Fade to" 0 %: no mark of the straight fade reaches past s = r by more than one line width', () => {
    const patterns: Partial<ToneOptions>[] = [
      {pattern: 'lines', angle: 45},
      {pattern: 'lines', angle: 135},
      {pattern: 'lines', angle: 0},
      {pattern: 'crossed', angle: 45},
      {pattern: 'dots', angle: 45},
      {pattern: 'along'},
      {pattern: 'layered', angle: 45},
    ];
    for (const direction of ['right', 'upLeft'] as FadeDirection[]) {
      const {axis, min, max} = extentAlong(RECT, direction);
      for (const reach of [REACH_SHARE.third, REACH_SHARE.half, REACH_SHARE.most]) {
        const fade = withProfile(straight(direction), {reach, boundary: 'soft', core: false});
        for (const p of patterns) {
          const marks = marksOf(toneLines(RECT, opts({density: 50, ...p, fade})));
          expect(marks.length).toBeGreaterThan(5);
          const limit = min + reach * (max - min);
          for (const m of marks) {
            for (const q of [m.a, m.b]) {
              expect(q.x * axis.x + q.y * axis.y).toBeLessThanOrEqual(limit + m.widthPx);
            }
          }
        }
      }
    }
  });

  it('Hard with "Toward the light" Breaks up draws the same marks as with Stops on the straight and the round fade', () => {
    for (const pattern of ['lines', 'crossed', 'along', 'layered'] as const) {
      for (const hand of ['even', 'loose'] as const) {
        for (const reach of [1 / 2, 1]) {
          for (const core of [false, true]) {
            const profile: ShadowProfile = {reach, boundary: 'hard', core};
            for (const [region, fade] of [
              [RECT, straight('upLeft', 10)],
              [BALL, round('middle', 10)],
            ] as [Region, Fade][]) {
              for (const angle of [45, 135] as Angle[]) {
                const o = opts({pattern, angle, density: 60, hand, fade: withProfile(fade, profile)});
                expect(toneLines(region, {...o, towardLight: 'breaksUp'})).toEqual(toneLines(region, o));
              }
            }
          }
        }
      }
    }
  });

  it('Soft with Core and Breaks up: no line breaks up where the share is 0, the half tone or 1', () => {
    const profile: ShadowProfile = {reach: 1 / 2, boundary: 'soft', core: true};
    for (const [region, fade, angle] of [
      [RECT, straight('upLeft'), 135],
      [RECT, straight('right'), 0],
      [BALL, round('middle'), 45],
      [BALL, round('edges'), 45],
    ] as [Region, Fade, Angle][]) {
      const shaped = withProfile(fade, profile);
      const share = shareOfFade(region, shaped);
      // 40 %: the half tone is 20 %, and the lines at 22.5 % and 27.5 % lie just above it.
      const o = opts({pattern: 'lines', angle, density: 40, size: 'fine', fade: shaped});
      const stops = toneLines(region, o) as ToneMark[];
      const breaks = toneLines(region, {...o, towardLight: 'breaksUp'}) as ToneMark[];
      const kept = new Set(stops.map(m => JSON.stringify(m)));
      const added = breaks.filter(m => !kept.has(JSON.stringify(m)));
      expect(breaks.length - added.length).toBe(stops.length);
      expect(added.length).toBeGreaterThan(0);
      expect(added.filter(m => [0, CORE_HALF_SHARE, 1].includes(share(middleOf(m))))).toEqual([]);
      // The flat half tone is there, and lines run across it whole.
      expect(stops.some(m => pointsAlong(m).some(p => share(p) === CORE_HALF_SHARE))).toBe(true);
    }
  });

  it('with Core, Lines across the straight fade (45°, toward ↖) lie no closer than half of width / ink, also at the split', () => {
    // 45° lines run across a fade toward ↖: their normal is the fade's axis, turned round.
    const n = {x: Math.SQRT1_2, y: Math.SQRT1_2};
    for (const boundary of ['soft', 'hard'] as Boundary[]) {
      for (const reach of [REACH_SHARE.third, REACH_SHARE.half, REACH_SHARE.most, REACH_SHARE.all]) {
        for (const [density, size] of [
          [50, 'medium'],
          [30, 'fine'],
          [80, 'coarse'],
        ] as [number, 'fine' | 'medium' | 'coarse'][]) {
          const profile: ShadowProfile = {reach, boundary, core: true};
          const o = opts({pattern: 'lines', angle: 45, density, size, fade: withProfile(straight('upLeft'), profile)});
          const marks = toneLines(RECT, o) as ToneMark[];
          const offsets = [...new Set(marks.map(m => Math.round((m.a.x * n.x + m.a.y * n.y) * 1e6) / 1e6))].sort((a, b) => a - b);
          expect(offsets.length).toBeGreaterThan(5);
          const least = (0.5 * LINE_WIDTH_PX[size]) / (density / 100);
          for (let k = 1; k < offsets.length; k++) {
            expect(offsets[k] - offsets[k - 1]).toBeGreaterThanOrEqual(least - 1e-6);
          }
          // Both pieces are laid out from the split, so the lines either side of it are no further apart than the
          // lines of the half tone: width / (half the ink).
          const {min, max} = extentAlong(RECT, 'upLeft');
          // The fade's axis is −n, so a line at offset v along n lies at −v along the axis: s grows as v falls.
          const split = -(min + CORE_DARK_FROM * reach * (max - min));
          const before = offsets.filter(v => v > split);
          const after = offsets.filter(v => v < split);
          if (before.length > 0 && after.length > 0) {
            const gap = Math.min(...before) - Math.max(...after);
            expect(gap).toBeLessThanOrEqual(LINE_WIDTH_PX[size] / ((CORE_HALF_SHARE * density) / 100) + 1e-6);
          }
        }
      }
    }
  });

  it('the mirrored fade with a profile draws the same marks as without one', () => {
    for (const toward of ['middle', 'edges'] as FadeToward[]) {
      for (const [, boundary, core] of PROFILES) {
        for (const pattern of ['lines', 'dots', 'layered'] as const) {
          const fade = mirrored('upLeft', toward);
          const o = opts({pattern, density: 50, fade});
          expect(toneLines(RECT, {...o, fade: withProfile(fade, {reach: 1 / 2, boundary, core})})).toEqual(toneLines(RECT, o));
        }
      }
    }
  });

  it('Inner shapes Each: each area gets the straight fade with its profile over its own extent', () => {
    const halves = regionOf([squareLoop(100, 100, 500, 300), {points: [{x: 300, y: 100}, {x: 300, y: 300}], widthPx: 2}], 'off', 'each');
    expect(halves.parts?.length).toBe(2);
    const share = shareOfFade(halves, withProfile(straight('right'), {reach: 1 / 2, boundary: 'hard', core: false}));
    // Each half is about 200 px wide: Hard tone over its left half.
    for (const x of [120, 180, 320, 380]) {
      expect(share({x, y: 200})).toBe(1);
    }
    for (const x of [220, 280, 420, 480]) {
      expect(share({x, y: 200})).toBe(0);
    }
  });
});

describe('Lines, Crossed and Dots stay inside the outline (FEAT-0001, acceptance criterion 2)', () => {
  const polygon = (corners: [number, number][]): OutlineStroke => ({points: [...corners, corners[0]].map(([x, y]) => ({x, y})), widthPx: 2});
  /** A ball, and a pipe 60 px wide bent at a right angle. */
  const SHAPES: [string, Region][] = [
    ['ball', regionOf([circleLoop(300, 300, 120)])],
    [
      'bent shape',
      regionOf([
        polygon([
          [100, 100],
          [400, 100],
          [400, 500],
          [340, 500],
          [340, 160],
          [100, 160],
        ]),
      ]),
    ],
  ];
  const PATTERNS = ['lines', 'crossed', 'dots'] as const;
  const FADES: [string, Fade][] = [
    ['no shading', NO_FADE],
    ['Flat shading', straight('upLeft', 20)],
  ];
  /** The eight points around a mark's end or middle, half its width away: where the pen's round end reaches. */
  const RING: Point[] = [0, 1, 2, 3, 4, 5, 6, 7].map(k => ({x: Math.cos((k * Math.PI) / 4), y: Math.sin((k * Math.PI) / 4)}));

  /** True when the point lies in the area, or within slackPx of it. */
  const nearArea = (region: Region, p: Point, slackPx: number) => inRegion(region, p) || RING.some(v => inRegion(region, {x: p.x + v.x * slackPx, y: p.y + v.y * slackPx}));
  /** The marks of a fill that have a point, widened by half the mark's width, outside the area and its slack. */
  function leavers(region: Region, marks: ToneMark[], slackPx: number): ToneMark[] {
    return marks.filter(m => {
      const half = m.widthPx / 2;
      return !pointsAlong(m).every(p => RING.every(v => nearArea(region, {x: p.x + v.x * half, y: p.y + v.y * half}, slackPx)));
    });
  }

  it.each(SHAPES.flatMap(([shape, region]) => PATTERNS.flatMap(pattern => FADES.map(([fadeName, fade]) => [shape, pattern, fadeName, region, fade] as const))))(
    '%s, %s, %s: no mark, widened by half its width, leaves the area',
    (shape, pattern, _fadeName, region, fade) => {
      for (const angle of [0, 45, 90, 135] as Angle[]) {
        for (const density of [20, 60, 90]) {
          for (const size of ['fine', 'medium', 'coarse'] as const) {
            const marks = toneMarks(region, opts({pattern, angle, density, size, fade}));
            expect(marks.length).toBeGreaterThan(0);
            // One cell of slack: the tone reaches one cell under the outline's lines, and a diagonal mark can clip a cell corner.
            expect(leavers(region, marks, TONE_CELL)).toEqual([]);
            // The bent shape has level and upright walls, so the round end of a level or upright mark, half a width past its
            // end point, must stay inside to within half a cell. This is what catches the pull-in of line ends.
            if (shape === 'bent shape' && pattern !== 'dots') {
              expect(
                marks.filter(m => {
                  const half = m.widthPx / 2;
                  const unit = {x: (m.b.x - m.a.x) / length(m), y: (m.b.y - m.a.y) / length(m)};
                  return directionOf(m) % 90 === 0 && !(nearArea(region, {x: m.a.x - unit.x * half, y: m.a.y - unit.y * half}, TONE_CELL / 2) && nearArea(region, {x: m.b.x + unit.x * half, y: m.b.y + unit.y * half}, TONE_CELL / 2));
                }),
              ).toEqual([]);
            }
          }
        }
      }
    },
  );
});

describe('Edge tone: the band for the marks and the band for the background from one search (TASK-0057)', () => {
  /** A long wavy line down the page: 'points' points, open. */
  const wavy = (points: number, widthPx = 3): OutlineStroke => ({
    points: Array.from({length: points}, (_, k) => ({x: 700 + 500 * Math.sin(k / 60) * Math.cos(k / 400), y: 100 + (1650 * k) / (points - 1)})),
    widthPx,
  });
  const OPEN: OutlineStroke[] = [
    {
      points: [
        {x: 300, y: 900},
        {x: 420, y: 860},
        {x: 520, y: 760},
        {x: 640, y: 720},
        {x: 760, y: 600},
      ],
      widthPx: 4,
    },
  ];
  const CLOSED = [...squareStrokes(400, 500, 900, 1000, 3), circleLoop(650, 750, 120, 3)];
  const LINES: [string, OutlineStroke[]][] = [
    ['an open line', OPEN],
    ['a closed outline with a ring inside', CLOSED],
  ];
  const PROFILES: {boundary: Boundary; core: boolean}[] = [
    {boundary: 'soft', core: false},
    {boundary: 'hard', core: true},
  ];

  /** Every number the two bands give, to compare: the cells, the nearest line at each cell, and the share and distance on a fine grid. */
  const samples = (band: EdgeBand): number[] => {
    const out: number[] = [band.areaPx, band.areas, band.bounds.left, band.bounds.top, band.bounds.right, band.bounds.bottom];
    for (let y = band.bounds.top - 8; y < band.bounds.bottom + 8; y += 3.7) {
      for (let x = band.bounds.left - 8; x < band.bounds.right + 8; x += 3.7) {
        out.push(band.share(x, y), Math.min(band.distance(x, y), 1e6));
      }
    }
    return out;
  };

  const SHADOWS: [Shadow, Light][] = [
    ['form', 'upLeft'],
    ['cast', 'upRight'],
  ];
  it.each(LINES)('gives the same bands as two separate searches, for %s: Form and Cast, Width Narrow and Wide, either rule at the ink first', (_name, strokes) => {
    for (const [shadow, light] of SHADOWS) {
      for (const width of ['narrow', 'wide'] as const) {
        for (const first of [true, false]) {
          const base = {light, shadow, width, closeGaps: 'off' as const};
          const ground = findEdgeGround(strokes, PAGE, {...base, underInk: first});
          if (!ground) {
            throw new Error('no ground');
          }
          for (const underInk of [true, false]) {
            for (const profile of PROFILES) {
              const what = [shadow, width, 'first ' + first, 'ink ' + underInk, profile.boundary, profile.core];
              const one = edgeBandFrom(ground.forInk(underInk), profile);
              const separate = findEdgeBand(strokes, PAGE, {...base, ...profile, underInk});
              if (!separate.ok) {
                throw new Error('no band');
              }
              const two = separate.band;
              expect([...what, Buffer.from(one.cells).equals(Buffer.from(two.cells))]).toEqual([...what, true]);
              expect([...what, Buffer.from(one.toLine.buffer).equals(Buffer.from(two.toLine.buffer))]).toEqual([...what, true]);
              const a = samples(one);
              const b = samples(two);
              expect([...what, a.length]).toEqual([...what, b.length]);
              for (let i = 0; i < a.length; i++) {
                if (!(Math.abs(a[i] - b[i]) <= 1e-9)) {
                  throw new Error(what.join(' ') + ': sample ' + i + ' is ' + a[i] + ', separately ' + b[i]);
                }
              }
              // The two rules do differ somewhere in a band with ink under it, so the check above is not empty.
              if (underInk) {
                const off = findEdgeBand(strokes, PAGE, {...base, ...profile, underInk: false});
                expect(off.ok && off.band.areaPx <= two.areaPx).toBe(true);
              }
            }
          }
        }
      }
    }
  });

  it('gives a band under the ink that is wider than the band off it, from the same ground', () => {
    const ground = findEdgeGround(CLOSED, PAGE, {light: 'front', shadow: 'form', width: 'medium', closeGaps: 'off'});
    if (!ground) {
      throw new Error('no ground');
    }
    const under = edgeBandFrom(ground.forInk(true), {});
    const off = edgeBandFrom(ground.forInk(false), {});
    expect(under.areaPx).toBeGreaterThan(off.areaPx);
  });

  it.each([
    ['a closed outline, Inner shapes Fill', CLOSED, 'fill', 'off'],
    ['a closed outline, Inner shapes Each', CLOSED, 'each', 'off'],
    ['a square with a gap, Close gaps', squareStrokes(200, 200, 800, 800).slice(0, 3), 'fill', 'large'],
    ['an open line', OPEN, 'fill', 'off'],
    ['no lines', [], 'fill', 'off'],
  ] as [string, OutlineStroke[], InnerShapes, CloseGaps][])('findInsideBoth gives the area of findInside for both rules at the ink: %s', (_name, strokes, inner, closeGaps) => {
    const at = findInsideBoth(strokes, PAGE, {closeGaps, inner});
    for (const underInk of [true, false]) {
      expect(at(underInk)).toEqual(findInside(strokes, PAGE, {closeGaps, inner, underInk}));
    }
  });

  it('works out the page-long line once for both bands in well under twice the time of one band', () => {
    const line = [wavy(1594)];
    const base = {light: 'upLeft' as const, shadow: 'form' as const, width: 'medium' as const, closeGaps: 'off' as const};
    const time = (run: () => void): number => {
      const t0 = performance.now();
      run();
      return performance.now() - t0;
    };
    findEdgeGround(line, PAGE, {...base, underInk: true}); // warm up
    const oneBand = Math.min(time(() => edgeBandFrom(findEdgeGround(line, PAGE, {...base, underInk: true}) as EdgeGround, {})), time(() => edgeBandFrom(findEdgeGround(line, PAGE, {...base, underInk: true}) as EdgeGround, {})));
    const onePass = Math.min(
      time(() => {
        const ground = findEdgeGround(line, PAGE, {...base, underInk: true}) as EdgeGround;
        edgeBandFrom(ground, {});
        edgeBandFrom(ground.forInk(false), {});
      }),
      time(() => {
        const ground = findEdgeGround(line, PAGE, {...base, underInk: true}) as EdgeGround;
        edgeBandFrom(ground, {});
        edgeBandFrom(ground.forInk(false), {});
      }),
    );
    const twoPasses = time(() => {
      edgeBandFrom(findEdgeGround(line, PAGE, {...base, underInk: true}) as EdgeGround, {});
      edgeBandFrom(findEdgeGround(line, PAGE, {...base, underInk: false}) as EdgeGround, {});
    });
    expect(onePass).toBeLessThan(oneBand * 1.6);
    expect(onePass).toBeLessThan(twoPasses);
  });
});
