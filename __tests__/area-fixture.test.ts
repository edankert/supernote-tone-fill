/**
 * The closed-area search in Kotlin (TASK-0052) must give the cells the JavaScript gives.
 * android/app/src/test/resources/area-fixture.txt holds several inputs and the JavaScript's answer for each, as a count of
 * cells and a hash. This test fails if findInside no longer gives those answers; ToneFillAreaTest in the Kotlin tests
 * fails if the Kotlin does not. After a deliberate change to a rule, regenerate the file with
 *   UPDATE_AREA_FIXTURE=1 npx jest __tests__/area-fixture.test.ts
 * and change the Kotlin the same way. A file the test writes on every run could never fail, so it is checked in.
 */
/* eslint-disable no-bitwise -- the hash and the bit packing need them */
import * as fs from 'fs';
import * as path from 'path';
import {findInsideBoth, insideFromNative, unpackBits} from '../src/tone';
import type {CloseGaps, InnerShapes, InsideResult, NativeInsideSide, NativeRegion, OutlineStroke, Region} from '../src/tone';

const FIXTURE = path.join(__dirname, '..', 'android', 'app', 'src', 'test', 'resources', 'area-fixture.txt');
const PAGE = {width: 1134, height: 1949};

type Case = {name: string; closeGaps: CloseGaps; inner: InnerShapes; strokes: OutlineStroke[]};

/** Points on a circle (or an arc, when `from` and `to` are given in turns). Coordinates keep their fractions on purpose. */
function arc(cx: number, cy: number, r: number, n: number, from = 0, to = 1): {x: number; y: number}[] {
  const pts = [];
  for (let k = 0; k <= n; k++) {
    const t = (from + ((to - from) * k) / n) * 2 * Math.PI;
    pts.push({x: cx + r * Math.cos(t), y: cy + r * Math.sin(t)});
  }
  return pts;
}

function square(x: number, y: number, size: number, width: number): OutlineStroke {
  return {points: [{x, y}, {x: x + size, y}, {x: x + size, y: y + size}, {x, y: y + size}, {x, y}], widthPx: width};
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

/** Sine and cosine can differ in the last digits between Node versions, so every input is rounded to 3 decimals: the file, the JavaScript and the Kotlin then start from the same exact numbers. */
function round3(v: number): number {
  return Math.round(v * 1000) / 1000;
}

export function fixtureCases(): Case[] {
  return rawCases().map(c => ({...c, strokes: c.strokes.map(s => ({widthPx: round3(s.widthPx), points: s.points.map(p => ({x: round3(p.x), y: round3(p.y)}))}))}));
}

function rawCases(): Case[] {
  const cases: Case[] = [];
  const circle: OutlineStroke = {points: arc(500.3, 600.7, 150, 120), widthPx: 4};
  const gapCircle: OutlineStroke = {points: arc(500.3, 600.7, 150, 120, 0.02, 0.98), widthPx: 4};
  const smallGap: OutlineStroke = {points: arc(500.3, 600.7, 150, 120, 0.006, 1), widthPx: 4};
  const mediumGap: OutlineStroke = {points: arc(500.3, 600.7, 150, 120, 0.016, 1), widthPx: 4};
  for (const closeGaps of ['off', 'small', 'large'] as CloseGaps[]) {
    cases.push({name: 'closed-circle', closeGaps, inner: 'fill', strokes: [circle]});
    cases.push({name: 'circle-with-a-gap', closeGaps, inner: 'fill', strokes: [gapCircle]});
    cases.push({name: 'circle-with-a-small-gap', closeGaps, inner: 'fill', strokes: [smallGap]});
    cases.push({name: 'circle-with-a-medium-gap', closeGaps, inner: 'fill', strokes: [mediumGap]});
  }
  // A stroke wider than the gap closes it, even with Close gaps Off.
  cases.push({name: 'wide-stroke-over-a-gap', closeGaps: 'off', inner: 'fill', strokes: [{points: arc(500, 600, 150, 120, 0.004, 1), widthPx: 20}]});
  const nested: OutlineStroke[] = [square(300, 300, 400, 3), square(380.5, 380.5, 240, 3), square(450.25, 450.25, 100, 3), {points: [{x: 330, y: 330}, {x: 360, y: 345}], widthPx: 2}];
  for (const inner of ['fill', 'skip', 'each'] as InnerShapes[]) {
    cases.push({name: 'nested-squares', closeGaps: 'off', inner, strokes: nested});
    cases.push({name: 'nested-squares', closeGaps: 'small', inner, strokes: nested});
  }
  const eyes: OutlineStroke[] = [{points: arc(600, 700, 220, 160), widthPx: 5}, {points: arc(540, 650, 30, 40), widthPx: 5}, {points: arc(660, 650, 30, 40), widthPx: 5}, {points: [{x: 520, y: 770}, {x: 600, y: 810}, {x: 680, y: 770}], widthPx: 5}];
  for (const inner of ['fill', 'skip', 'each'] as InnerShapes[]) {
    cases.push({name: 'face', closeGaps: 'large', inner, strokes: eyes});
  }
  // An outline cut by the page's edge: the cells off the page are never toned.
  cases.push({name: 'cut-by-the-page-edge', closeGaps: 'small', inner: 'fill', strokes: [{points: arc(30, 30, 60, 60), widthPx: 6}]});
  cases.push({name: 'cut-by-the-page-edge', closeGaps: 'small', inner: 'each', strokes: [{points: arc(30, 30, 60, 60), widthPx: 6}, {points: arc(20, 20, 20, 30), widthPx: 3}]});
  // About the size of the tablet's measured outline: 872 points a third of the page wide.
  cases.push({name: 'wobbly-872', closeGaps: 'small', inner: 'fill', strokes: [wobble(560, 900, 190, 872, 4)]});
  cases.push({name: 'wobbly-872', closeGaps: 'large', inner: 'each', strokes: [wobble(560, 900, 190, 872, 4), wobble(560, 880, 60, 100, 3)]});
  // No usable line, and a line of one point.
  cases.push({name: 'nothing', closeGaps: 'off', inner: 'fill', strokes: []});
  cases.push({name: 'one-point', closeGaps: 'off', inner: 'fill', strokes: [{points: [{x: 10, y: 10}], widthPx: 4}]});
  cases.push({name: 'open-line', closeGaps: 'small', inner: 'fill', strokes: [{points: [{x: 100, y: 100}, {x: 400, y: 120}], widthPx: 4}]});
  return cases;
}

function numberText(v: number): string {
  return String(v);
}

/** FNV-1a over the cells (the whole region's, then each part's), as 8 hex digits. The Kotlin test computes the same. */
export function cellsHash(region: Region): string {
  let h = 0x811c9dc5;
  const feed = (cells: Uint8Array) => {
    for (let i = 0; i < cells.length; i++) {
      h = Math.imul(h ^ cells[i], 16777619) >>> 0;
    }
  };
  feed(region.cells);
  for (const p of region.parts ?? []) {
    feed(p.cells);
  }
  return h.toString(16).padStart(8, '0');
}

/** One line of the fixture: what the Kotlin test prints for the same answer. */
export function describeResult(result: InsideResult): string {
  if (!result.ok) {
    return result.reason;
  }
  const r = result.region;
  const b = r.bounds;
  let count = 0;
  for (let i = 0; i < r.cells.length; i++) {
    count += r.cells[i];
  }
  return ['ok', r.cols, r.rows, r.origin.x, r.origin.y, count, r.areas, r.parts ? r.parts.length : 0, b.left, b.top, b.right, b.bottom, cellsHash(r)].join(' ');
}

function fixtureText(): string {
  const lines: string[] = ['# Generated by __tests__/area-fixture.test.ts (UPDATE_AREA_FIXTURE=1). Do not edit by hand.', 'page ' + PAGE.width + ' ' + PAGE.height];
  for (const c of fixtureCases()) {
    lines.push(['case', c.name, c.closeGaps, c.inner].join(' '));
    for (const s of c.strokes) {
      lines.push('stroke ' + numberText(s.widthPx) + ' ' + s.points.map(p => numberText(p.x) + ',' + numberText(p.y)).join(' '));
    }
    const finish = findInsideBoth(c.strokes, PAGE, {closeGaps: c.closeGaps, inner: c.inner});
    lines.push('expect 1 ' + describeResult(finish(true)));
    lines.push('expect 0 ' + describeResult(finish(false)));
  }
  return lines.join('\n') + '\n';
}

/** What the Kotlin module sends for one region, without its parts: the cells packed as bits, in the order unpackBits reads. */
function nativeOne(region: Region): NativeRegion {
  const packed = Buffer.alloc(Math.ceil(region.cells.length / 8));
  let count = 0;
  for (let i = 0; i < region.cells.length; i++) {
    if (region.cells[i] === 1) {
      packed[i >> 3] |= 1 << (i & 7);
      count++;
    }
  }
  const {origin, bounds} = region;
  return {
    cols: region.cols,
    rows: region.rows,
    originX: origin.x,
    originY: origin.y,
    left: bounds.left,
    top: bounds.top,
    right: bounds.right,
    bottom: bounds.bottom,
    count,
    areas: region.areas,
    cells: packed.toString('base64'),
  };
}

/** What the Kotlin module sends for a region and, for Inner shapes Each, its parts. */
function nativeRegionOf(region: Region): NativeRegion {
  const native = nativeOne(region);
  if (region.parts) {
    native.parts = [];
    for (const part of region.parts) {
      native.parts.push(nativeOne(part));
    }
  }
  return native;
}

export function nativeSideOf(result: InsideResult): NativeInsideSide {
  return result.ok ? {status: 'ok', ...nativeRegionOf(result.region)} : {status: result.reason};
}

describe('the area fixture shared with the Kotlin tests', () => {
  it('holds the answers the JavaScript gives now', () => {
    const text = fixtureText();
    if (process.env.UPDATE_AREA_FIXTURE) {
      fs.mkdirSync(path.dirname(FIXTURE), {recursive: true});
      fs.writeFileSync(FIXTURE, text);
    }
    expect(fs.readFileSync(FIXTURE, 'utf8')).toBe(text);
  });

  it('has the cases the task asks for', () => {
    const names = new Set(fixtureCases().map(c => c.name));
    for (const n of ['closed-circle', 'circle-with-a-gap', 'wide-stroke-over-a-gap', 'nested-squares', 'face', 'cut-by-the-page-edge', 'wobbly-872']) {
      expect(names.has(n)).toBe(true);
    }
    const nested = fixtureCases().filter(c => c.name === 'nested-squares').map(c => c.inner);
    expect(new Set(nested)).toEqual(new Set(['fill', 'skip', 'each']));
    const closed = fixtureCases().filter(c => c.name === 'circle-with-a-gap').map(c => c.closeGaps);
    expect(new Set(closed)).toEqual(new Set(['off', 'small', 'large']));
  });
});

describe('insideFromNative', () => {
  for (const c of fixtureCases()) {
    it('turns the module\'s answer for ' + c.name + ' (' + c.closeGaps + ', ' + c.inner + ') into the region findInside gives', () => {
      const finish = findInsideBoth(c.strokes, PAGE, {closeGaps: c.closeGaps, inner: c.inner});
      for (const underInk of [true, false]) {
        const expected = finish(underInk);
        const side = nativeSideOf(expected);
        expect(insideFromNative(side)).toEqual(expected);
      }
    });
  }

  it('reads bits from the lowest bit of each byte, and ignores padding', () => {
    // 10 cells 1,0,1,0,0,0,0,0 | 0,1: bytes 0x05 0x02.
    const bits = Buffer.from([0x05, 0x02]).toString('base64');
    expect(Array.from(unpackBits(bits, 10))).toEqual([1, 0, 1, 0, 0, 0, 0, 0, 0, 1]);
    expect(Array.from(unpackBits('', 3))).toEqual([0, 0, 0]);
  });

  it('gives the reason when the module found no area', () => {
    expect(insideFromNative({status: 'open'})).toEqual({ok: false, reason: 'open'});
    expect(insideFromNative({status: 'nothing'})).toEqual({ok: false, reason: 'nothing'});
  });
});
