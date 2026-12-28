/**
 * The band beside the lines in Kotlin (TASK-0053) must give the cells and shares the JavaScript gives.
 * android/app/src/test/resources/band-fixture.txt holds several inputs and, for each, hashes of what findEdgeGround finds:
 * the nearest piece at each cell, the enclosed and ink cells, and, for each Boundary, Core and rule at the ink, the band's
 * cells, the shares at the cell centres (rounded to 1e-9) and the cells under the ink. This test fails if the JavaScript no
 * longer gives those answers; ToneFillBandTest in the Kotlin tests fails if the Kotlin does not. After a deliberate change
 * to a rule, regenerate the file with
 *   UPDATE_BAND_FIXTURE=1 npx jest __tests__/band-fixture.test.ts
 * and change the Kotlin the same way. A file the test writes on every run could never fail, so it is checked in.
 *
 * Every input is rounded to 3 decimals (sine and cosine differ in their last digits between Node versions), and the shares
 * are rounded to 1e-9, so the file reads the same on every Node version.
 */
/* eslint-disable no-bitwise -- the hash and the bit packing need them */
import * as fs from 'fs';
import * as path from 'path';
import {NO_FADE, edgeGroundDetails, edgeGroundFromNative, edgeLines, edgeProfiled, findEdgeGround, float64sFromBase64, int32sFromBase64, isNativeBandGone} from '../src/tone';
import type {Boundary, CloseGaps, EdgeBand, EdgeBandCells, EdgeGround, EdgeToneOptions, EdgeWidth, Light, NativeEdgeBand, NativeEdgeGround, OutlineStroke, Shadow} from '../src/tone';

const FIXTURE = path.join(__dirname, '..', 'android', 'app', 'src', 'test', 'resources', 'band-fixture.txt');
const PAGE = {width: 1134, height: 1949};

type Case = {name: string; light: Light; shadow: Shadow; width: EdgeWidth; closeGaps: CloseGaps; strokes: OutlineStroke[]};

function round3(v: number): number {
  return Math.round(v * 1000) / 1000;
}

function arc(cx: number, cy: number, r: number, n: number, from = 0, to = 1): {x: number; y: number}[] {
  const pts = [];
  for (let k = 0; k <= n; k++) {
    const t = (from + ((to - from) * k) / n) * 2 * Math.PI;
    pts.push({x: cx + r * Math.cos(t), y: cy + r * Math.sin(t)});
  }
  return pts;
}

/** A closed wobbly outline of `n` points, from a fixed generator so the fixture does not change between runs. */
function wobble(cx: number, cy: number, r: number, n: number, width: number): OutlineStroke {
  let seed = 12345;
  const next = () => {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
    return seed / 4294967296;
  };
  const points = [];
  for (let k = 0; k < n; k++) {
    const t = (k / n) * 2 * Math.PI;
    const rr = r * (1 + 0.15 * Math.sin(3 * t) + 0.04 * (next() - 0.5));
    points.push({x: cx + rr * Math.cos(t), y: cy + rr * 1.3 * Math.sin(t)});
  }
  points.push({...points[0]});
  return {points, widthPx: width};
}

/** A page-long line like the one of ISS-0001: 1594 points from the top of the page to the bottom, in 1134 × 1949 px. */
function pageLong(): OutlineStroke {
  const points = [];
  for (let k = 0; k < 1594; k++) {
    const u = k / 1593;
    points.push({x: 567 + 400 * Math.sin(u * 6 * Math.PI) + 40 * Math.sin(k * 0.7), y: 60 + 1830 * u});
  }
  return {points, widthPx: 3};
}

function rawCases(): Case[] {
  const cases: Case[] = [];
  const curve: OutlineStroke = {points: arc(500.3, 600.7, 200, 60, 0.1, 0.6), widthPx: 3};
  cases.push({name: 'open-curve', light: 'downRight', shadow: 'form', width: 'medium', closeGaps: 'off', strokes: [curve]});
  cases.push({name: 'open-curve', light: 'upLeft', shadow: 'cast', width: 'wide', closeGaps: 'off', strokes: [curve]});
  // A closed outline with a fold inside it: the fold's two sides both face the inside.
  const folded: OutlineStroke[] = [{points: arc(500.3, 600.7, 150, 120), widthPx: 4}, {points: arc(500.3, 620.7, 70, 30, 0.1, 0.4), widthPx: 3}];
  cases.push({name: 'outline-with-a-fold', light: 'upLeft', shadow: 'form', width: 'narrow', closeGaps: 'small', strokes: folded});
  cases.push({name: 'outline-with-a-fold', light: 'down', shadow: 'cast', width: 'medium', closeGaps: 'small', strokes: folded});
  cases.push({name: 'outline-with-a-fold', light: 'front', shadow: 'form', width: 'medium', closeGaps: 'small', strokes: folded});
  const crossing: OutlineStroke[] = [{points: [{x: 300, y: 300}, {x: 700, y: 650}], widthPx: 3}, {points: [{x: 650.5, y: 280}, {x: 380.25, y: 700}], widthPx: 4}];
  cases.push({name: 'two-lines-crossing', light: 'right', shadow: 'form', width: 'medium', closeGaps: 'off', strokes: crossing});
  cases.push({name: 'two-lines-crossing', light: 'upRight', shadow: 'cast', width: 'narrow', closeGaps: 'off', strokes: crossing});
  // A line with free ends, and a second line that meets it at one end.
  const ends: OutlineStroke[] = [{points: [{x: 200, y: 400}, {x: 500, y: 410}, {x: 800, y: 380}], widthPx: 3}, {points: [{x: 800, y: 380}, {x: 820, y: 700}], widthPx: 3}];
  cases.push({name: 'free-ends', light: 'down', shadow: 'form', width: 'wide', closeGaps: 'off', strokes: ends});
  cases.push({name: 'free-ends', light: 'left', shadow: 'cast', width: 'medium', closeGaps: 'off', strokes: ends});
  cases.push({name: 'front-cast', light: 'front', shadow: 'cast', width: 'narrow', closeGaps: 'off', strokes: ends});
  // A closed outline of 872 points, the size of the tablet's measured outline, with an outline inside it.
  const wobbly: OutlineStroke[] = [wobble(560, 900, 190, 872, 4), wobble(560, 880, 60, 100, 3)];
  cases.push({name: 'wobbly-872', light: 'upLeft', shadow: 'form', width: 'medium', closeGaps: 'small', strokes: wobbly});
  cases.push({name: 'wobbly-872', light: 'up', shadow: 'cast', width: 'wide', closeGaps: 'large', strokes: wobbly});
  // The page-long line of ISS-0001.
  cases.push({name: 'page-long-line', light: 'downLeft', shadow: 'form', width: 'medium', closeGaps: 'small', strokes: [pageLong()]});
  cases.push({name: 'page-long-line', light: 'right', shadow: 'cast', width: 'medium', closeGaps: 'off', strokes: [pageLong()]});
  // Two scribbles whose nearest pieces are right only after the second sweep (TASK-0106).
  const at = (...points: [number, number][]) => points.map(([x, y]) => ({x, y}));
  cases.push({
    name: 'scribble',
    light: 'down',
    shadow: 'form',
    width: 'wide',
    closeGaps: 'off',
    strokes: [
      {widthPx: 2, points: at([90, 320], [30, 290], [80, 420], [210, 290], [250, 520], [130, 440], [130, 410], [30, 310], [90, 320])},
      {widthPx: 0, points: at([230, 290], [270, 470], [180, 410], [230, 300], [70, 350], [60, 290], [260, 380], [170, 480], [60, 290], [230, 290])},
      {widthPx: 20, points: at([120, 330], [30, 410], [30, 410], [120, 330])},
      {widthPx: 20, points: at([40, 330], [20, 440], [90, 330], [250, 440], [220, 320], [170, 430], [40, 510], [80, 310], [80, 290], [220, 370], [40, 330])},
    ],
  });
  cases.push({
    name: 'scribble',
    light: 'up',
    shadow: 'cast',
    width: 'wide',
    closeGaps: 'small',
    strokes: [
      {widthPx: 5.5, points: at([-10, 1570], [110, 1600], [-10, 1570])},
    ],
  });
  return cases;
}

export function fixtureCases(): Case[] {
  return rawCases().map(c => ({...c, strokes: c.strokes.map(s => ({widthPx: round3(s.widthPx), points: s.points.map(p => ({x: round3(p.x), y: round3(p.y)}))}))}));
}

const VARIANTS: {underInk: boolean; boundary: Boundary; core: boolean}[] = [];
for (const underInk of [true, false]) {
  for (const [boundary, core] of [['soft', false], ['hard', false], ['soft', true], ['hard', true]] as [Boundary, boolean][]) {
    VARIANTS.push({underInk, boundary, core});
  }
}

// ---- Hashes: FNV-1a over bytes, as the Kotlin test computes them ----
function fnv(chunks: Iterable<number>): string {
  let h = 0x811c9dc5;
  for (const byte of chunks) {
    h = Math.imul(h ^ byte, 16777619) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

function* intBytes(values: ArrayLike<number>): Generator<number> {
  for (let i = 0; i < values.length; i++) {
    const v = values[i] >>> 0;
    yield v & 255;
    yield (v >>> 8) & 255;
    yield (v >>> 16) & 255;
    yield v >>> 24;
  }
}

/** The share at 1e-9, as the whole number the hash reads. */
function nano(share: number): number {
  return Math.round(share * 1e9);
}

// ---- What the module sends, packed here the way ToneFillBand.kt packs it ----
function packBits(cells: Uint8Array): Buffer {
  const out = Buffer.alloc(Math.ceil(cells.length / 8));
  for (let i = 0; i < cells.length; i++) {
    if (cells[i] === 1) {
      out[i >> 3] |= 1 << (i & 7);
    }
  }
  return out;
}

function packInts(values: ArrayLike<number>): Buffer {
  const out = Buffer.alloc(values.length * 4);
  for (let i = 0; i < values.length; i++) {
    out.writeInt32LE(values[i], i * 4);
  }
  return out;
}

function packDoubles(values: ArrayLike<number>): Buffer {
  const out = Buffer.alloc(values.length * 8);
  for (let i = 0; i < values.length; i++) {
    out.writeDoubleLE(values[i], i * 8);
  }
  return out;
}

function packRuns(values: Int32Array): Buffer {
  const runs: number[] = [];
  let i = 0;
  while (i < values.length) {
    let j = i;
    while (j < values.length && values[j] === values[i]) {
      j++;
    }
    runs.push(values[i], j - i);
    i = j;
  }
  return packInts(runs);
}

function distinct(grids: (Uint8Array | null)[]): {list: Uint8Array[]; of: number[]} {
  const list: Uint8Array[] = [];
  const of = grids.map(g => {
    if (!g) {
      return -1;
    }
    let at = list.indexOf(g);
    if (at < 0) {
      list.push(g);
      at = list.length - 1;
    }
    return at;
  });
  return {list, of};
}

/** The module's answer for a ground, as the Kotlin module packs it; the bytes of every part are kept for the hash. */
function nativeGroundOf(ground: EdgeGround): {answer: NativeEdgeGround; bytes: Buffer} {
  const d = edgeGroundDetails(ground)!.data;
  const borders = distinct(d.borders);
  const walls = distinct(d.walls);
  const near = packRuns(d.near);
  const enclosed = packBits(d.enclosed);
  const ink = packBits(d.ink);
  const borderBits = borders.list.map(packBits);
  const wallBits = walls.list.map(packBits);
  const bytes = Buffer.concat([near, enclosed, ink, ...borderBits, ...wallBits, packInts(borders.of), packInts(walls.of)]);
  const answer: NativeEdgeGround = {
    id: 1,
    ms: 0,
    cols: d.cols,
    rows: d.rows,
    originX: d.origin.x,
    originY: d.origin.y,
    areas: d.areas,
    near: near.toString('base64'),
    enclosed: enclosed.toString('base64'),
    ink: ink.toString('base64'),
    startFree: Array.from(d.startFree),
    endFree: Array.from(d.endFree),
    borderGrids: borderBits.map(b => b.toString('base64')),
    borderOf: borders.of,
    wallGrids: wallBits.map(b => b.toString('base64')),
    wallOf: walls.of,
  };
  return {answer, bytes};
}

function nativeBandOf(found: EdgeBandCells): {answer: NativeEdgeBand; bytes: Buffer} {
  const cells = packBits(found.cells);
  const underAt = packInts(found.underAt);
  const b = found.bounds ?? {left: 0, top: 0, right: 0, bottom: 0};
  const answer: NativeEdgeBand = {
    count: found.count,
    left: b.left,
    top: b.top,
    right: b.right,
    bottom: b.bottom,
    cells: cells.toString('base64'),
    underAt: underAt.toString('base64'),
    underShare: packDoubles(found.underShare).toString('base64'),
  };
  return {answer, bytes: Buffer.concat([cells, underAt])};
}

function groundOf(c: Case): EdgeGround {
  const ground = findEdgeGround(c.strokes, PAGE, {light: c.light, shadow: c.shadow, width: c.width, closeGaps: c.closeGaps});
  if (!ground) {
    throw new Error('no ground for ' + c.name);
  }
  return ground;
}

const grounds = new Map<Case, EdgeGround>();
function groundFor(c: Case): EdgeGround {
  let g = grounds.get(c);
  if (!g) {
    g = groundOf(c);
    grounds.set(c, g);
  }
  return g;
}

/** The fixture's lines for one case: what the Kotlin test prints for the same answers. */
function expectedLines(c: Case): string[] {
  const ground = groundFor(c);
  const details = edgeGroundDetails(ground)!;
  const d = details.data;
  const count = (a: Uint8Array) => a.reduce((n, v) => n + v, 0);
  const packed = nativeGroundOf(ground);
  const lines = [
    ['ground', d.cols, d.rows, d.origin.x, d.origin.y, d.areas, fnv(intBytes(d.near)), count(d.enclosed), count(d.ink), fnv(packed.bytes)].join(' '),
  ];
  for (const v of VARIANTS) {
    const found = details.cellsOf(v.underInk, v.boundary, v.core);
    const profiled = edgeProfiled(d.cast, v.boundary, v.core);
    const shares: number[] = [];
    for (let i = 0; i < d.near.length; i++) {
      if (d.near[i] >= 0) {
        shares.push(nano(profiled(details.centreS![i])));
      }
    }
    const b = found.bounds ?? {left: 0, top: 0, right: 0, bottom: 0};
    lines.push(
      [
        'band',
        v.underInk ? 1 : 0,
        v.boundary,
        v.core ? 1 : 0,
        found.count,
        b.left,
        b.top,
        b.right,
        b.bottom,
        fnv(found.cells),
        fnv(intBytes(shares)),
        fnv([...intBytes(found.underAt), ...intBytes(Array.from(found.underShare, nano))]),
        fnv(nativeBandOf(found).bytes),
      ].join(' '),
    );
  }
  return lines;
}

function fixtureText(): string {
  const lines: string[] = ['# Generated by __tests__/band-fixture.test.ts (UPDATE_BAND_FIXTURE=1). Do not edit by hand.', 'page ' + PAGE.width + ' ' + PAGE.height];
  for (const c of fixtureCases()) {
    lines.push(['case', c.name, c.light, c.shadow, c.width, c.closeGaps].join(' '));
    for (const s of c.strokes) {
      lines.push('stroke ' + s.widthPx + ' ' + s.points.map(p => p.x + ',' + p.y).join(' '));
    }
    lines.push(...expectedLines(c));
  }
  return lines.join('\n') + '\n';
}

describe('the band fixture shared with the Kotlin tests', () => {
  it('holds the answers the JavaScript gives now', () => {
    const text = fixtureText();
    if (process.env.UPDATE_BAND_FIXTURE) {
      fs.mkdirSync(path.dirname(FIXTURE), {recursive: true});
      fs.writeFileSync(FIXTURE, text);
    }
    expect(fs.readFileSync(FIXTURE, 'utf8')).toBe(text);
  });

  it('has the cases the task asks for', () => {
    const cases = fixtureCases();
    const names = new Set(cases.map(c => c.name));
    for (const n of ['open-curve', 'outline-with-a-fold', 'two-lines-crossing', 'free-ends', 'front-cast', 'wobbly-872', 'page-long-line']) {
      expect(names.has(n)).toBe(true);
    }
    expect(new Set(cases.map(c => c.shadow))).toEqual(new Set(['form', 'cast']));
    expect(new Set(cases.map(c => c.width))).toEqual(new Set(['narrow', 'medium', 'wide']));
    expect(cases.some(c => c.light === 'front')).toBe(true);
    expect(cases.some(c => c.light !== 'front' && c.light.length > 5)).toBe(true);
    expect(new Set(VARIANTS.map(v => v.underInk))).toEqual(new Set([true, false]));
    expect(new Set(VARIANTS.map(v => v.core))).toEqual(new Set([true, false]));
    expect(new Set(VARIANTS.map(v => v.boundary))).toEqual(new Set(['soft', 'hard']));
    const longest = Math.max(...cases.flatMap(c => c.strokes.map(s => s.points.length)));
    expect(longest).toBe(1594);
  });
});

function probesNear(band: EdgeBand): {x: number; y: number}[] {
  let seed = 99;
  const next = () => {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
    return seed / 4294967296;
  };
  const b = band.bounds;
  const out = [];
  for (let k = 0; k < 400; k++) {
    out.push({x: b.left - 20 + next() * (b.right - b.left + 40), y: b.top - 20 + next() * (b.bottom - b.top + 40)});
  }
  return out;
}

/** Two typed arrays hold the same numbers; jest's toEqual takes seconds on arrays of 600,000 cells. */
function same(a: ArrayLike<number>, b: ArrayLike<number>): boolean {
  if (a.length !== b.length) {
    return false;
  }
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) {
      return false;
    }
  }
  return true;
}

function marksOptions(pattern: EdgeToneOptions['pattern']): EdgeToneOptions {
  return {pattern, angle: 45, density: 30, size: 'medium', fade: NO_FADE};
}

describe('edgeGroundFromNative', () => {
  for (const c of fixtureCases()) {
    const small = c.name !== 'page-long-line';
    it('gives the bands findEdgeGround gives, from the module\'s answers, for ' + c.name + ' (' + [c.light, c.shadow, c.width, c.closeGaps].join(', ') + ')', () => {
      const ground = groundFor(c);
      const details = edgeGroundDetails(ground)!;
      const found = nativeGroundOf(ground).answer;
      const asked: string[] = [];
      const fromNative = edgeGroundFromNative(c.strokes, PAGE, {light: c.light, shadow: c.shadow, width: c.width, closeGaps: c.closeGaps}, found, (underInk, boundary, core) => {
        asked.push([underInk, boundary, core].join());
        return nativeBandOf(details.cellsOf(underInk, boundary, core)).answer;
      })!;
      expect(fromNative).not.toBeNull();
      for (const v of VARIANTS.filter((_v, k) => small || k % 3 === 0)) {
        const want = (v.underInk ? ground : ground.forInk(false)).bandFor(v.boundary, v.core);
        const got = (v.underInk ? fromNative : fromNative.forInk(false)).bandFor(v.boundary, v.core);
        expect(same(got.cells, want.cells)).toBe(true);
        expect(got.bounds).toEqual(want.bounds);
        expect([got.cols, got.rows, got.cell, got.origin, got.areaPx, got.areas, got.light, got.shadow, got.boundary, got.core, got.widthPx]).toEqual([want.cols, want.rows, want.cell, want.origin, want.areaPx, want.areas, want.light, want.shadow, want.boundary, want.core, want.widthPx]);
        expect(got.lines).toEqual(want.lines);
        // One expect for all the probes: an expect per probe would take longer than the band.
        const differing = probesNear(want).filter(p => got.share(p.x, p.y) !== want.share(p.x, p.y) || got.distance(p.x, p.y) !== want.distance(p.x, p.y));
        expect(differing).toEqual([]);
        if (small) {
          for (const pattern of ['lines', 'solid', 'strokes'] as EdgeToneOptions['pattern'][]) {
            expect(edgeLines(got, marksOptions(pattern))).toEqual(edgeLines(want, marksOptions(pattern)));
          }
        } else {
          expect(edgeLines(got, marksOptions('lines'))).toEqual(edgeLines(want, marksOptions('lines')));
        }
      }
      // toLine is worked out from the nearest pieces when it is first read, and is the same.
      const band = fromNative.bandFor('soft', false);
      expect(same(band.toLine, ground.bandFor('soft', false).toLine)).toBe(true);
      expect(asked.length).toBeGreaterThan(0);
    });
  }

  it('returns null when the lines have no piece of any length', () => {
    const empty = {id: 1, ms: 0, cols: 1, rows: 1, originX: 0, originY: 0, areas: 0, near: '', enclosed: '', ink: '', startFree: [], endFree: [], borderGrids: [], borderOf: [], wallGrids: [], wallOf: []};
    const point = {points: [{x: 5, y: 5}, {x: 5, y: 5}], widthPx: 2};
    expect(edgeGroundFromNative([point], PAGE, {light: 'right', shadow: 'form', width: 'medium', closeGaps: 'off'}, empty, () => {
      throw new Error('not asked');
    })).toBeNull();
  });

  it('reads Int32 and Float64 values little-endian from base64', () => {
    expect(Array.from(int32sFromBase64(packInts([1, -1, 70000]).toString('base64')))).toEqual([1, -1, 70000]);
    expect(Array.from(float64sFromBase64(packDoubles([0.5, -2.25, 1e-9]).toString('base64')))).toEqual([0.5, -2.25, 1e-9]);
    expect(Array.from(int32sFromBase64(''))).toEqual([]);
  });

  it('knows the error the module gives for a band it no longer keeps', () => {
    expect(isNativeBandGone({code: 'E_TONE_BAND_GONE', message: 'gone'})).toBe(true);
    expect(isNativeBandGone({code: 'E_TONE_BAND'})).toBe(false);
    expect(isNativeBandGone(new Error('x'))).toBe(false);
    expect(isNativeBandGone(null)).toBe(false);
  });
});
