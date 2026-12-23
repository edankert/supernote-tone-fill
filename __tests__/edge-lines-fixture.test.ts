/**
 * Edge tone's lines in Kotlin (TASK-0090) must be the lines the JavaScript gives.
 * android/app/src/test/resources/edge-lines-fixture.txt holds open and closed lines, many settings and the JavaScript's
 * lines for each. This test fails if the JavaScript no longer gives those lines; ToneFillEdgeLinesTest in the Kotlin
 * tests fails if the Kotlin does not. After a deliberate change to a rule, regenerate the file with
 *   UPDATE_EDGE_LINES_FIXTURE=1 npx jest __tests__/edge-lines-fixture.test.ts
 * and change the Kotlin the same way. A file the test writes on every run could never fail, so it is checked in.
 */
import * as fs from 'fs';
import * as path from 'path';
import {edgeBackgroundLines} from '../src/plan';
import {NO_FADE, findEdgeBand, isBentLine, edgeLines} from '../src/tone';
import type {Angle, Boundary, CloseGaps, EdgeBand, EdgePattern, EdgeWidth, Hand, Light, OutlineStroke, Shadow, ToneLine, ToneSize, TowardLight} from '../src/tone';

const FIXTURE = path.join(__dirname, '..', 'android', 'app', 'src', 'test', 'resources', 'edge-lines-fixture.txt');
const PAGE = {width: 1134, height: 1949};

/** Sine and cosine can differ in the last digits between Node versions, so every input is rounded to 3 decimals. */
const round3 = (v: number): number => Math.round(v * 1000) / 1000;

type Shape = {name: string; strokes: OutlineStroke[]};

const stroke = (points: [number, number][], widthPx = 3): OutlineStroke => ({points: points.map(([x, y]) => ({x: round3(x), y: round3(y)})), widthPx});

function arc(cx: number, cy: number, rx: number, ry: number, n: number, from = 0, to = 1): [number, number][] {
  const points: [number, number][] = [];
  for (let k = 0; k <= n; k++) {
    const t = (from + ((to - from) * k) / n) * 2 * Math.PI;
    points.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t)]);
  }
  return points;
}

const SHAPES: Shape[] = [
  // Closed: a ring whose ends meet, with a small fold inside it.
  {name: 'ring', strokes: [stroke([...arc(300.3, 300.7, 82, 66, 72).slice(0, -1), arc(300.3, 300.7, 82, 66, 72)[0]], 4), stroke(arc(296.1, 312.4, 24, 18, 16, 0.1, 0.45))]},
  // Open: one curve with two free ends.
  {name: 'curve', strokes: [stroke(arc(520.2, 420.9, 110, 90, 40, 0.1, 0.6))]},
  // Open: a corner and a second line that meets it, so an inward corner and free ends.
  {name: 'corner', strokes: [stroke([[120, 600], [190, 612.5], [262, 598], [268.5, 680]]), stroke([[268.5, 680], [200, 702.25]], 5)]},
  {name: 'crossing', strokes: [stroke([[600, 100], [720, 200.5]]), stroke([[715, 95.5], [610.25, 215]], 4)]},
];

type Ground = {shape: Shape; light: Light; shadow: Shadow; width: EdgeWidth; closeGaps: CloseGaps};
type Settings = {underInk: boolean; boundary: Boundary; core: boolean; pattern: EdgePattern; angle: Angle; density: number; size: ToneSize; hand: Hand; towardLight: TowardLight};
type Case = Ground & Settings & {kind: 'tone' | 'background'};

const PATTERNS: EdgePattern[] = ['solid', 'lines', 'crossed', 'layered', 'dots', 'along', 'strokes'];
const HANDS: Hand[] = ['even', 'steady', 'loose'];
const SIZES: ToneSize[] = ['fine', 'medium', 'coarse'];
const VARIANTS: [Boundary, boolean][] = [['soft', false], ['hard', false], ['soft', true], ['hard', true]];

const BASE: Settings = {underInk: true, boundary: 'soft', core: false, pattern: 'lines', angle: 45, density: 40, size: 'fine', hand: 'even', towardLight: 'stops'};

/**
 * A note on pow. At 45 degrees a run of exactly 4 px is as long as the shortest mark that is drawn, so whether it stays
 * depends on the last bit of its ends. Layered with three or four sets takes its gap from Math.pow, which the computer's
 * Java and Node do not round the same: Layered at Shade 70 on the curve differed by that one mark. The cases keep clear
 * of it. On the tablet Kotlin and the JavaScript both call the Android C library.
 */
export function fixtureCases(): Case[] {
  const cases: Case[] = [];
  const ground = (shape: Shape, patch: Partial<Ground> = {}): Ground => ({shape, light: 'upLeft', shadow: 'form', width: 'medium', closeGaps: 'small', ...patch});
  const add = (g: Ground, patch: Partial<Settings> = {}, kind: Case['kind'] = 'tone') => cases.push({...g, ...BASE, ...patch, kind});
  const [ring, curve, corner, crossing] = SHAPES;
  // Every pattern with every Hand and Size, on a closed line and on an open one.
  for (const g of [ground(ring), ground(curve, {light: 'downRight'})]) {
    add(g, {pattern: 'solid'});
    for (const pattern of PATTERNS.slice(1)) {
      for (const hand of HANDS) {
        for (const size of SIZES) {
          add(g, {pattern, hand, size});
        }
      }
    }
  }
  // Every pattern with every Boundary and Core, Form and Cast, and both "Toward the light".
  const shaped = [ground(ring, {width: 'narrow'}), ground(corner, {light: 'left', shadow: 'cast'}), ground(ring, {light: 'down', shadow: 'cast'}), ground(corner, {light: 'upRight'})];
  shaped.forEach((g, k) => {
    for (const pattern of PATTERNS) {
      VARIANTS.forEach(([boundary, core], v) => {
        add(g, {pattern, boundary, core, hand: HANDS[(k + v) % 3], towardLight: (k + v) % 2 === 0 ? 'breaksUp' : 'stops', density: 60});
      });
    }
  });
  for (const pattern of ['lines', 'crossed', 'layered', 'along'] as EdgePattern[]) {
    for (const hand of HANDS) {
      // Not 70 for Layered: see the note on pow below.
      add(ground(curve), {pattern, hand, towardLight: 'breaksUp', density: pattern === 'layered' ? 60 : 70});
    }
  }
  // Every Width, Front, the ends of Shade (the density), every Angle, and the tone off the ink.
  for (const g of [ground(corner, {width: 'wide', light: 'front', closeGaps: 'off'}), ground(crossing, {width: 'narrow', light: 'right'}), ground(crossing, {shadow: 'cast', closeGaps: 'large'})]) {
    for (const pattern of PATTERNS) {
      add(g, {pattern, density: 10});
      add(g, {pattern, density: 100, hand: 'loose', size: 'medium', underInk: false});
    }
  }
  for (const angle of [0, 90, 135] as Angle[]) {
    for (const pattern of ['lines', 'crossed', 'layered', 'dots'] as EdgePattern[]) {
      add(ground(curve, {light: 'down'}), {pattern, angle, hand: 'steady'});
    }
  }
  // The background's Solid lines, in the band of either rule at the ink.
  for (const g of [ground(ring), ground(curve), ground(corner, {light: 'left', shadow: 'cast'}), ground(crossing, {light: 'front'})]) {
    add(g, {}, 'background');
    add(g, {underInk: false, boundary: 'hard', core: true}, 'background');
  }
  return cases;
}

function bandOf(c: Case): EdgeBand {
  const found = findEdgeBand(c.shape.strokes, PAGE, {light: c.light, shadow: c.shadow, width: c.width, closeGaps: c.closeGaps, underInk: c.underInk, boundary: c.boundary, core: c.core});
  if (!found.ok) {
    throw new Error('no band for ' + c.shape.name);
  }
  return found.band;
}

function linesOf(c: Case): ToneLine[] {
  const band = bandOf(c);
  if (c.kind === 'background') {
    return edgeBackgroundLines(band, {pattern: 'lines', background: 20});
  }
  const {pattern, angle, density, size, hand, towardLight} = c;
  return edgeLines(band, {pattern, angle, density, size, fade: NO_FADE, hand, towardLight});
}

/** One line of the file per line drawn, as lines-fixture.txt has them: s, b or c, the width, then x y for each point. */
function describeLine(line: ToneLine): string {
  const points = isBentLine(line) ? line.points : [line.a, line.b];
  const kind = isBentLine(line) ? (line.closed ? 'c' : 'b') : 's';
  return [kind, round3(line.widthPx), ...points.map(p => round3(p.x) + ' ' + round3(p.y))].join(' ');
}

const caseLine = (c: Case): string =>
  ['case', c.shape.name, c.light, c.shadow, c.width, c.closeGaps, c.underInk ? 1 : 0, c.boundary, c.core ? 1 : 0, c.kind, c.pattern, c.angle, c.density, c.size, c.hand, c.towardLight].join(' ');

const drawn: ToneLine[][] = [];
const allDrawn = (): ToneLine[][] => (drawn.length > 0 ? drawn : drawn.concat(fixtureCases().map(linesOf)));

function fixtureText(all: ToneLine[][]): string {
  const lines: string[] = ['# Generated by __tests__/edge-lines-fixture.test.ts (UPDATE_EDGE_LINES_FIXTURE=1). Do not edit by hand.', 'page ' + PAGE.width + ' ' + PAGE.height];
  for (const shape of SHAPES) {
    lines.push('shape ' + shape.name);
    for (const s of shape.strokes) {
      lines.push('stroke ' + s.widthPx + ' ' + s.points.map(p => p.x + ',' + p.y).join(' '));
    }
  }
  fixtureCases().forEach((c, k) => {
    lines.push(caseLine(c), 'expect ' + all[k].length);
    for (const line of all[k]) {
      lines.push(describeLine(line));
    }
  });
  return lines.join('\n') + '\n';
}

describe("the fixture of Edge tone's lines shared with the Kotlin tests", () => {
  const all = allDrawn();

  it('holds the lines the JavaScript gives now', () => {
    const text = fixtureText(all);
    if (process.env.UPDATE_EDGE_LINES_FIXTURE) {
      fs.writeFileSync(FIXTURE, text);
    }
    // Compared by hand: a diff of a file this size would take minutes to print.
    const kept = fs.readFileSync(FIXTURE, 'utf8').split('\n');
    const now = text.split('\n');
    const at = now.findIndex((line, i) => line !== kept[i]);
    expect(at < 0 ? '' : 'line ' + (at + 1) + ': ' + now[at] + ' | the file has: ' + kept[at]).toBe('');
    expect(kept.length).toBe(now.length);
  });

  it('has the cases the task asks for, and lines in them', () => {
    const cases = fixtureCases();
    for (const shape of ['ring', 'curve']) {
      for (const pattern of PATTERNS.slice(1)) {
        for (const hand of HANDS) {
          for (const size of SIZES) {
            expect(cases.some(c => c.shape.name === shape && c.pattern === pattern && c.hand === hand && c.size === size)).toBe(true);
          }
        }
      }
    }
    for (const pattern of PATTERNS) {
      expect(cases.some((c, k) => c.pattern === pattern && all[k].length > 0)).toBe(true);
    }
    expect(all.filter(lines => lines.length === 0).length).toBeLessThan(cases.length / 10);
  });
});
