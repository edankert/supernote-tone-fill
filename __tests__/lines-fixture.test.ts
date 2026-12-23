/**
 * Shape tone's lines in Kotlin (TASK-0079) must be the lines the JavaScript gives.
 * android/app/src/test/resources/lines-fixture.txt holds several shapes, many settings and the JavaScript's lines for
 * each. This test fails if the JavaScript no longer gives those lines; ToneFillLinesTest in the Kotlin tests fails if the
 * Kotlin does not. After a deliberate change to a rule, regenerate the file with
 *   UPDATE_LINES_FIXTURE=1 npx jest __tests__/lines-fixture.test.ts
 * and change the Kotlin the same way. A file the test writes on every run could never fail, so it is checked in.
 */
import * as fs from 'fs';
import * as path from 'path';
import {backgroundLines, fadeOf, shadeBackgroundLines, DEFAULT_SETTINGS, type ToneSettings} from '../src/plan';
import {findInside, handSeed, isBentLine, seededRandom, toneLines} from '../src/tone';
import type {Angle, Boundary, Fade, FadeDirection, FadeShape, FadeToward, Hand, InnerShapes, OutlineStroke, Pattern, Region, ToneLine, ToneSize, TowardLight} from '../src/tone';

const FIXTURE = path.join(__dirname, '..', 'android', 'app', 'src', 'test', 'resources', 'lines-fixture.txt');
const PAGE = {width: 1134, height: 1949};

/** Sine and cosine can differ in the last digits between Node versions, so every input is rounded to 3 decimals. */
const round3 = (v: number): number => Math.round(v * 1000) / 1000;

type Shape = {name: string; inner: InnerShapes; strokes: OutlineStroke[]};

function outline(points: [number, number][], widthPx = 3): OutlineStroke {
  return {points: [...points, points[0]].map(([x, y]) => ({x: round3(x), y: round3(y)})), widthPx};
}

function ellipse(cx: number, cy: number, rx: number, ry: number, n = 48): OutlineStroke {
  const points: [number, number][] = [];
  for (let k = 0; k < n; k++) {
    const t = (k / n) * 2 * Math.PI;
    points.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t)]);
  }
  return outline(points);
}

const SHAPES: Shape[] = [
  {name: 'rectangle', inner: 'fill', strokes: [outline([[101.3, 203.7], [251.9, 203.7], [251.9, 297.1], [101.3, 297.1]])]},
  {name: 'ellipse', inner: 'fill', strokes: [ellipse(400.4, 300.6, 78.2, 61.3)]},
  {name: 'bent', inner: 'fill', strokes: [outline([[500, 100], [560, 100], [560, 190], [660, 190], [660, 250], [500, 250]])]},
  {name: 'slanted', inner: 'fill', strokes: [outline([[700.5, 320.5], [812.5, 291.5], [858.5, 379.5], [731.5, 431.5]])]},
  {name: 'rings', inner: 'each', strokes: [ellipse(200, 500, 80, 66), ellipse(188, 496, 31, 27, 24)]},
];

type Kind = 'tone' | 'whole' | 'shade';
type Settings = {
  pattern: Pattern;
  angle: Angle;
  density: number;
  size: ToneSize;
  hand: Hand;
  towardLight: TowardLight;
  fade: Fade;
};
type Case = {shape: Shape; underInk: boolean; kind: Kind; settings: Settings};

const NONE: Fade = {shape: 'none', direction: 'down', toward: 'edges', to: 0};

/** The fade the screen makes for a Shading choice and a light (plan.ts fadeOf). */
function shaded(shading: 'none' | 'flat' | 'form', light: ToneSettings['light'], more: Partial<ToneSettings> = {}): Fade {
  return fadeOf({...DEFAULT_SETTINGS, shading, light, ...more});
}

function fade(shape: FadeShape, direction: FadeDirection, toward: FadeToward = 'edges', to = 0, profile?: {reach: number; boundary: Boundary; core: boolean}): Fade {
  return {shape, direction, toward, to, ...(profile ? {profile} : {})};
}

const BASE: Settings = {pattern: 'lines', angle: 45, density: 30, size: 'fine', hand: 'even', towardLight: 'stops', fade: NONE};

export function fixtureCases(): Case[] {
  const cases: Case[] = [];
  const add = (shape: Shape, patch: Partial<Settings>, kind: Kind = 'tone', underInk = true) => cases.push({shape, underInk, kind, settings: {...BASE, ...patch}});
  // Every pattern with every Hand, Size and Shading, on four shapes. The light is different for each shape, so Flat and
  // Form give a straight, a round, a lit and an outline fade.
  const lights: ToneSettings['light'][] = ['downRight', 'front', 'up', 'left'];
  SHAPES.slice(0, 4).forEach((shape, k) => {
    for (const hand of ['even', 'steady', 'loose'] as Hand[]) {
      for (const shading of ['none', 'flat', 'form'] as const) {
        add(shape, {pattern: 'solid', hand, fade: shaded(shading, lights[k])});
      }
    }
    add(shape, {pattern: 'solid', size: 'medium'});
    add(shape, {pattern: 'solid', size: 'coarse'});
    for (const pattern of ['lines', 'crossed', 'layered', 'dots', 'along'] as Pattern[]) {
      for (const hand of ['even', 'steady', 'loose'] as Hand[]) {
        for (const size of ['fine', 'medium', 'coarse'] as ToneSize[]) {
          for (const shading of ['none', 'flat', 'form'] as const) {
            add(shape, {pattern, hand, size, density: pattern === 'layered' ? 70 : 30, fade: shaded(shading, lights[k])});
          }
        }
      }
    }
  });
  // "Toward the light" Breaks up, on flat parts of a profile too, and the profiles of the Shadow page.
  const shape = SHAPES[0];
  const round = SHAPES[1];
  for (const pattern of ['lines', 'layered', 'along'] as Pattern[]) {
    for (const hand of ['even', 'loose'] as Hand[]) {
      for (const f of [shaded('flat', 'left'), shaded('form', 'front'), shaded('form', 'upLeft'), shaded('flat', 'front', {core: true, reach: 'most'})]) {
        add(shape, {pattern, hand, density: 60, towardLight: 'breaksUp', fade: f});
      }
    }
  }
  for (const boundary of ['soft', 'hard'] as Boundary[]) {
    for (const core of [false, true]) {
      for (const reach of [1 / 3, 2 / 3, 1]) {
        const profile = {reach, boundary, core};
        add(shape, {density: 50, angle: 90, fade: fade('straight', 'right', 'edges', 0, profile)});
        add(round, {density: 40, angle: 0, pattern: 'dots', size: 'fine', fade: fade('round', 'down', 'edges', 0, profile)});
        add(SHAPES[2], {density: 50, pattern: 'crossed', towardLight: 'breaksUp', fade: fade('lit', 'right', 'edges', 10, profile)});
        add(round, {density: 50, pattern: 'along', fade: fade('outline', 'down', 'middle', 0, profile)});
      }
    }
  }
  // Every direction and angle, the mirrored fade both ways, "Fade to" above 0, and the ends of Density.
  for (const direction of ['left', 'right', 'up', 'down', 'upLeft', 'upRight', 'downLeft', 'downRight'] as FadeDirection[]) {
    add(shape, {angle: 0, density: 60, fade: fade('straight', direction)});
    add(SHAPES[2], {angle: 135, density: 60, fade: fade('lit', direction)});
  }
  for (const angle of [0, 45, 90, 135] as Angle[]) {
    for (const toward of ['edges', 'middle'] as FadeToward[]) {
      add(shape, {angle, density: 50, fade: fade('mirrored', angle === 0 ? 'down' : 'right', toward)});
    }
    add(shape, {angle, density: 80, pattern: 'layered', hand: 'steady', fade: shaded('flat', 'up')});
  }
  for (const toward of ['edges', 'middle'] as FadeToward[]) {
    add(round, {density: 70, fade: fade('round', 'down', toward, 20)});
    add(round, {density: 70, fade: fade('outline', 'down', toward, 20)});
  }
  for (const density of [10, 100]) {
    for (const pattern of ['lines', 'crossed', 'layered', 'dots', 'along'] as Pattern[]) {
      add(shape, {pattern, density, hand: 'loose', fade: shaded('flat', 'down')});
    }
  }
  // Inner shapes Each, and the tone off the ink.
  for (const pattern of ['lines', 'dots', 'along', 'solid'] as Pattern[]) {
    add(SHAPES[4], {pattern, hand: 'loose', fade: shaded('form', 'upRight')});
    add(SHAPES[4], {pattern, hand: 'even', fade: shaded('flat', 'front')}, 'tone', false);
  }
  // The background's lines.
  for (const s of [SHAPES[0], SHAPES[2], SHAPES[4]]) {
    add(s, {}, 'whole');
    for (const f of [NONE, shaded('flat', 'left'), shaded('form', 'front'), shaded('form', 'downRight', {boundary: 'hard'}), shaded('flat', 'front', {core: true, reach: 'third'}), fade('straight', 'up', 'edges', 30)]) {
      add(s, {fade: f}, 'shade');
    }
  }
  return cases;
}

const regions = new Map<string, Region>();

function regionOf(shape: Shape, underInk: boolean): Region {
  const key = shape.name + underInk;
  let region = regions.get(key);
  if (!region) {
    const found = findInside(shape.strokes, PAGE, {closeGaps: 'small', inner: shape.inner, underInk});
    if (!found.ok) {
      throw new Error('no area in ' + shape.name);
    }
    region = found.region;
    regions.set(key, region);
  }
  return region;
}

export function linesOf(c: Case): ToneLine[] {
  const region = regionOf(c.shape, c.underInk);
  if (c.kind === 'tone') {
    return toneLines(region, c.settings);
  }
  // The background's lines: the whole area in Solid, or under the shade only with the case's fade.
  return c.kind === 'whole' ? backgroundLines(region, {pattern: 'lines', background: 0}) : shadeBackgroundLines(region, c.settings.fade);
}

/** One line of the file per line drawn: s (straight), b (bent) or c (bent and closed), the width, then x y for each point. */
function describeLine(line: ToneLine): string {
  const points = isBentLine(line) ? line.points : [line.a, line.b];
  const kind = isBentLine(line) ? (line.closed ? 'c' : 'b') : 's';
  return [kind, round3(line.widthPx), ...points.map(p => round3(p.x) + ' ' + round3(p.y))].join(' ');
}

function caseLine(c: Case): string {
  const s = c.settings;
  const f = s.fade;
  const p = f.profile;
  return [
    'case', c.shape.name, c.underInk ? 1 : 0, c.kind, s.pattern, s.angle, s.density, s.size, s.hand, s.towardLight,
    f.shape, f.direction, f.toward, f.to, p ? p.reach : '-', p ? p.boundary : '-', p ? (p.core ? 1 : 0) : '-',
  ].join(' ');
}

function fixtureText(): string {
  const lines: string[] = ['# Generated by __tests__/lines-fixture.test.ts (UPDATE_LINES_FIXTURE=1). Do not edit by hand.', 'page ' + PAGE.width + ' ' + PAGE.height];
  for (const shape of SHAPES) {
    lines.push('shape ' + shape.name + ' ' + shape.inner);
    for (const s of shape.strokes) {
      lines.push('stroke ' + s.widthPx + ' ' + s.points.map(p => p.x + ',' + p.y).join(' '));
    }
    // The first numbers Hand takes for this area, so a change to the generator shows by itself.
    for (const underInk of [true, false]) {
      const region = regionOf(shape, underInk);
      const seed = handSeed(region);
      const random = seededRandom(seed);
      lines.push(['random', shape.name, underInk ? 1 : 0, seed, random(), random(), random(), random()].join(' '));
    }
  }
  for (const c of fixtureCases()) {
    lines.push(caseLine(c));
    const drawn = linesOf(c);
    lines.push('expect ' + drawn.length);
    for (const line of drawn) {
      lines.push(describeLine(line));
    }
  }
  return lines.join('\n') + '\n';
}

describe('the lines fixture shared with the Kotlin tests', () => {
  it('holds the lines the JavaScript gives now', () => {
    const text = fixtureText();
    if (process.env.UPDATE_LINES_FIXTURE) {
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
    const tone = fixtureCases().filter(c => c.kind === 'tone');
    const combined = new Set(tone.map(c => [c.shape.name, c.settings.pattern, c.settings.hand, c.settings.size].join(' ')));
    for (const shape of ['rectangle', 'ellipse', 'bent', 'slanted']) {
      for (const pattern of ['lines', 'crossed', 'layered', 'dots', 'along']) {
        for (const hand of ['even', 'steady', 'loose']) {
          for (const size of ['fine', 'medium', 'coarse']) {
            expect(combined.has([shape, pattern, hand, size].join(' '))).toBe(true);
          }
        }
      }
    }
    const empty = fixtureCases().filter(c => linesOf(c).length === 0);
    expect(empty.length).toBeLessThan(fixtureCases().length / 20);
  });
});
