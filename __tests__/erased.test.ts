/**
 * The calculation that rebuilds a partly erased stroke.
 * @format
 */
import * as es from '../src/erased';
import {parseStroke} from '../src/note-file';
import {strokeBytes, type StrokeSpec} from '../testing/noteBytes';

const stroke = (spec: StrokeSpec) => parseStroke(Uint8Array.from(strokeBytes(spec)));
const rect = (left: number, top: number, right: number, bottom: number) => [
  {x: left, y: top},
  {x: right, y: top},
  {x: right, y: bottom},
  {x: left, y: bottom},
];
/** A level stroke from x = 100 to 300, a point every 4 px. */
const level = Array.from({length: 51}, (_v, i) => ({x: 100 + 4 * i, y: 500}));
const track = {points: level, pressures: level.map((_p, i) => 1000 + i), angles: null, flags: null, marks: null};
/** 2304 units draw 24 px. */
const UNITS = 2304;
/** The outline of the whole stroke, before the eraser. */
const WHOLE = [rect(88, 488, 312, 512)];

describe('which strokes of the file are what', () => {
  const hidden = stroke({num: 4, points: [{x: 1, y: 1}], hidden: true});
  const piece = stroke({num: 6, contours: [rect(0, 0, 5, 5)], original: 4, cutBy: [5]});

  it('counts an original only when the stroke with that number is hidden', () => {
    expect(es.originalOf([hidden, piece], 6)).toBe(hidden);
    expect(es.originalOf([stroke({num: 4, points: [{x: 1, y: 1}]}), piece], 6)).toBeNull();
    expect(es.originalOf([piece], 6)).toBeNull();
    expect(es.originalOf([hidden, piece], 7)).toBeNull();
  });

  it('knows eraser strokes, and pieces by their outline and its numbers', () => {
    expect(es.isFilePiece(piece)).toBe(true);
    expect(es.isFilePiece(stroke({num: 6, contours: [rect(0, 0, 5, 5)], original: 4, hierarchy: 0}))).toBe(false);
    expect(es.isEraserPass(stroke({num: 5, eraserDid: [-4, 6]}))).toBe(true);
    expect(es.isEraserPass(stroke({num: 5, code: 601}))).toBe(true);
    expect(es.isEraserPass(piece)).toBe(false);
  });

  it('asks for the numbers missing from the library\'s list, a few past it, at most 60', () => {
    expect(es.missingNumbers([1, 2, 5])).toEqual([3, 4, 6, 7, 8, 9, 10]);
    expect(es.missingNumbers([200])).toHaveLength(60);
  });
});

describe('the points kept inside an outline', () => {
  it('splits at a gap, and keeps a short run of points just outside', () => {
    const contours = [rect(88, 488, 180, 512), rect(222, 488, 312, 512)];
    expect(es.runsInside(level, contours)).toEqual([
      {start: 0, end: 19},
      {start: 31, end: 50},
    ]);
    const wavy = level.map((p, i) => (i >= 10 && i < 13 ? {x: p.x, y: 513} : p));
    expect(es.runsInside(wavy, [rect(88, 488, 312, 512)])).toEqual([{start: 0, end: 50}]);
    const out = level.map((p, i) => (i >= 10 && i < 14 ? {x: p.x, y: 513} : p));
    expect(es.runsInside(out, [rect(88, 488, 312, 512)])).toHaveLength(2);
  });

  it('pulls a cut end back by half the drawn width, and leaves an end of the original', () => {
    const strokes = es.fromOriginal(track, [rect(88, 488, 202, 512)], UNITS, WHOLE)!;
    expect(strokes).toHaveLength(1);
    expect(strokes[0]).toMatchObject({kept: 26, head: 0, tail: 12, middle: false});
    const s = strokes[0].samples;
    expect([s[0].x, s[s.length - 1].x]).toEqual([100, 188]);
    expect(s[s.length - 1].pressure).toBe(1022);
  });

  it('keeps the two middle points of a run too short to pull back', () => {
    const s = es.samplesOf(track).slice(10, 15);
    expect(es.pullBack(s, true, true, 12)).toMatchObject({middle: true, head: 0, tail: 0, samples: [{x: 148}, {x: 152}]});
  });

  it('gives up when the piece is not where the original was, or the original has no outline', () => {
    expect(es.fromOriginal(track, [rect(88, 498, 202, 522)], UNITS, WHOLE)).toBeNull();
    expect(es.fromOriginal(track, [rect(88, 608, 202, 632)], UNITS, WHOLE)).toBeNull();
    expect(es.fromOriginal(track, [rect(88, 488, 202, 512)], UNITS, [])).toBeNull();
  });

  it('keeps a piece whose outline is much narrower than the nominal width, as the pressure pen leaves it', () => {
    expect(es.fromOriginal(track, [rect(97, 497, 202, 503)], UNITS, [rect(97, 497, 303, 503)])).toHaveLength(1);
  });

  it('measures no edge for a corner the original has too, and still sees a piece that moved', () => {
    // The outline of a wavy stroke, 1200 corners, and the part of it left of x = 400.
    const side = (y: number) => Array.from({length: 600}, (_v, i) => ({x: 100 + i, y: y + (i % 7)}));
    const whole = [[...side(488), ...side(512).reverse()]];
    const part = [whole[0].filter(p => p.x < 400)];
    const moved = (dx: number, dy: number) => [part[0].map(p => ({x: p.x + dx, y: p.y + dy}))];
    const measured = jest.spyOn(Math, 'hypot');
    expect(es.inPlace(part, whole)).toBe(true);
    expect(measured).not.toHaveBeenCalled();
    measured.mockRestore();
    expect(es.inPlace(moved(0.4, 1), whole)).toBe(true);
    expect(es.inPlace(moved(0, 20), whole)).toBe(false);
    expect(es.inPlace(moved(-60, 0), whole)).toBe(false);
  });
});

describe('the estimate from an outline alone', () => {
  it('walks both sides from end to end and pulls both ends in', () => {
    const [line] = es.estimate([rect(100, 488, 300, 512)], UNITS, 900)!;
    expect(line.head).toBe(12);
    const xs = line.samples.map(p => p.x);
    expect(Math.min(...xs)).toBeGreaterThanOrEqual(100);
    expect(Math.max(...xs)).toBeLessThanOrEqual(300);
    expect(line.samples.every(p => Math.abs(p.y - 500) <= 12 && p.pressure === 900)).toBe(true);
  });

  it('gives nothing without an outline', () => {
    expect(es.estimate([], UNITS, 900)).toBeNull();
  });

  it('takes the middle pressure, else 1500', () => {
    expect(es.middlePressure([5, 1, 9])).toBe(5);
    expect(es.middlePressure([])).toBe(1500);
  });
});

describe('a stroke erased twice, a piece that moved, a hidden stroke that is gone', () => {
  const hidden = stroke({num: 4, points: level, pressures: track.pressures, hidden: true, contours: WHOLE});
  const eraser1 = stroke({num: 5, penType: 16, color: 255, width: 1900, code: 602, eraserDid: [-4, 6, 7]});
  const eraser2 = stroke({num: 8, penType: 16, color: 255, width: 1900, code: 602, eraserDid: [-6, 9, 10]});
  /** After the second eraser: the first piece is gone, and its place is taken by two pieces. Both name the original. */
  const left = stroke({num: 9, contours: [rect(88, 488, 150, 512)], original: 4, cutBy: [5, 8]});
  const right = stroke({num: 10, contours: [rect(190, 488, 312, 512)], original: 4, cutBy: [5, 8]});
  const strokes = [hidden, eraser1, eraser2, left, right];

  it('finds the original of each piece after the second erasing, and counts the eraser strokes', () => {
    expect(es.originalOf(strokes, 9)).toBe(hidden);
    expect(es.originalOf(strokes, 10)).toBe(hidden);
    expect(strokes.filter(es.isEraserPass).map(s => s.num)).toEqual([5, 8]);
    expect(strokes.filter(es.isFilePiece).map(s => s.num)).toEqual([9, 10]);
    expect(es.hiddenNumbers(strokes)).toEqual([4]);
  });

  it('rebuilds each piece from the one original, each cut end pulled back by half the width', () => {
    const [a] = es.fromOriginal(track, left.contours, UNITS, hidden.contours)!;
    const [b] = es.fromOriginal(track, right.contours, UNITS, hidden.contours)!;
    expect(a).toMatchObject({head: 0, tail: 12});
    expect(b).toMatchObject({head: 12, tail: 0});
    expect(a.samples[a.samples.length - 1].x).toBeLessThan(b.samples[0].x);
  });

  it('leaves a piece the user moved, by its place, whichever way it moved', () => {
    const moved = (dx: number, dy: number) => left.contours.map(c => c.map(p => ({x: p.x + dx, y: p.y + dy})));
    expect(es.inPlace(left.contours, hidden.contours)).toBe(true);
    expect(es.fromOriginal(track, moved(0, 120), UNITS, hidden.contours)).toBeNull();
    expect(es.fromOriginal(track, moved(-60, 0), UNITS, hidden.contours)).toBeNull();
  });

  it('knows a piece whose hidden stroke is gone, and estimates from its outline alone', () => {
    const kept = [eraser1, eraser2, left, right];
    expect(es.originalOf(kept, 9)).toBeNull();
    expect(es.originalOf([stroke({num: 4, points: level}), left], 9)).toBeNull();
    expect(es.fromOriginal(track, left.contours, UNITS, [])).toBeNull();
    const [line] = es.estimate(left.contours, UNITS, es.middlePressure([]))!;
    expect(line.samples.length).toBeGreaterThanOrEqual(2);
    expect(line.samples.every(p => p.x >= 88 && p.x <= 150 && p.pressure === 1500)).toBe(true);
  });
});
