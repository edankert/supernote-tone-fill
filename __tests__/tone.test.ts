/**
 * The tone maths: the inside of a lassoed outline, and the lines and dots that fill it.
 * The rules being checked are in TASK-0002, "Find the inside of an outline and make the tone marks".
 */
import {
  CLOSE_GAP_CELLS,
  DOT_PITCH_PX,
  LINE_WIDTH_PX,
  TONE_CELL,
  findInside,
  inRegion,
  toneMarks,
  type Angle,
  type Fade,
  type InnerShapes,
  type CloseGaps,
  type OutlineStroke,
  type Region,
  type ToneMark,
  type ToneOptions,
} from '../src/tone';
import type {Point} from '../src/geometry';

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
  return {pattern: 'lines', angle: 45, density: 30, size: 'medium', fade: 'none', ...over};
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

/** The fade share the task note defines, at a page point. */
function fadeShareAt(region: Region, fade: Fade, p: Point): number {
  const b = region.bounds;
  const w = b.right - b.left;
  const h = b.bottom - b.top;
  const f = fade === 'right' ? (b.right - p.x) / w : fade === 'left' ? (p.x - b.left) / w : fade === 'down' ? (b.bottom - p.y) / h : fade === 'up' ? (p.y - b.top) / h : 1;
  return Math.min(1, Math.max(0, f));
}

/** Ink split by fade share into ten bands: band 0 is the dark tenth (share 0.9 to 1), band 9 the light tenth. */
function inkByBand(region: Region, fade: Fade, marks: ToneMark[], dots: boolean): number[] {
  const bands = new Array(10).fill(0);
  const bandOf = (p: Point) => Math.min(9, Math.floor((1 - fadeShareAt(region, fade, p)) * 10));
  for (const m of marks) {
    if (dots) {
      bands[bandOf({x: (m.a.x + m.b.x) / 2, y: m.a.y})] += (Math.PI * m.widthPx * m.widthPx) / 4;
      continue;
    }
    const pts = pointsAlong(m);
    const each = (length(m) * m.widthPx) / pts.length;
    for (const p of pts) {
      bands[bandOf(p)] += each;
    }
  }
  return bands;
}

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
      for (const fade of ['none', 'right'] as Fade[]) {
        const marks = toneMarks(region, opts({pattern: 'dots', angle, density: 50, size: 'coarse', fade}));

        it(`fit in the region (angle ${angle}, fade ${fade})`, () => {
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
  const fades: Exclude<Fade, 'none'>[] = ['left', 'right', 'up', 'down'];
  const vertical = (f: Fade) => f === 'up' || f === 'down';
  type Kind = {name: string; options: (f: Fade) => ToneOptions};
  const kinds: Kind[] = [
    {name: 'lines across the fade', options: f => opts({angle: vertical(f) ? 0 : 90, fade: f})},
    {name: 'lines along the fade', options: f => opts({angle: vertical(f) ? 90 : 0, fade: f})},
    {name: 'diagonal lines', options: f => opts({angle: 135, fade: f})},
    {name: 'crossed lines', options: f => opts({pattern: 'crossed', angle: 45, fade: f})},
    {name: 'dots', options: f => opts({pattern: 'dots', angle: 45, fade: f})},
  ];

  for (const kind of kinds) {
    it.each(fades)(`${kind.name}, fading %s: the dark half holds clearly more ink, the light tenth almost none`, fade => {
      const o = kind.options(fade);
      const marks = toneMarks(SQUARE, o);
      const bands = inkByBand(SQUARE, fade, marks, o.pattern === 'dots');
      const dark = bands.slice(0, 5).reduce((a, b) => a + b, 0);
      const light = bands.slice(5).reduce((a, b) => a + b, 0);
      expect(dark).toBeGreaterThan(2 * light);
      // The light tenth gets under a tenth of the ink of the dark tenth.
      expect(bands[9]).toBeLessThan(0.1 * bands[0]);
      // Nothing lies past the cut-off each rule sets.
      for (const m of marks) {
        const pts = o.pattern === 'dots' ? [{x: (m.a.x + m.b.x) / 2, y: m.a.y}] : [m.a, m.b];
        for (const p of pts) {
          const f = fadeShareAt(SQUARE, fade, p);
          if (o.pattern === 'dots') {
            expect(m.widthPx).toBeGreaterThanOrEqual(1.5);
          } else if (kind.name === 'lines across the fade') {
            expect(f).toBeGreaterThanOrEqual(0.1); // at 30 %, the lines stop where 0.3 x share falls under 0.04
          } else {
            expect(f).toBeGreaterThanOrEqual(1 / 16 - 1e-9); // the lowest line threshold is (0 + 0.5) / 8
          }
        }
      }
    });
  }

  it('moves lines across the fade further apart toward the light side', () => {
    const marks = toneMarks(SQUARE, opts({angle: 0, fade: 'down', density: 50}));
    const ys = [...new Set(marks.map(m => m.a.y))].sort((a, b) => a - b);
    expect(ys.length).toBeGreaterThan(5);
    for (let k = 2; k < ys.length; k++) {
      expect(ys[k] - ys[k - 1]).toBeGreaterThan(ys[k - 1] - ys[k - 2] - 1e-9);
    }
  });

  it('makes dots smaller toward the light side', () => {
    const marks = toneMarks(SQUARE, opts({pattern: 'dots', angle: 0, fade: 'right', density: 60}));
    for (const m of marks) {
      const f = fadeShareAt(SQUARE, 'right', {x: (m.a.x + m.b.x) / 2, y: m.a.y});
      expect(m.widthPx).toBeCloseTo(Math.min(1.1 * 16, 16 * Math.sqrt((4 * 0.6 * f) / Math.PI)), 9);
    }
  });
});

describe('toneMarks: order and speed', () => {
  it('gives the same marks for the same input twice', () => {
    for (const pattern of ['lines', 'crossed', 'dots'] as const) {
      const o = opts({pattern, angle: 135, density: 40, fade: 'left'});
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
    expect(Date.now() - started).toBeLessThan(500);
  });
});
