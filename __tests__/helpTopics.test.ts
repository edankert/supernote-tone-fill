/** The words and pictures of the help page (TASK-0093). */
import {readFileSync, writeFileSync} from 'fs';
import {join} from 'path';
import {HELP_TONE, type HelpToneName} from '../src/helpTone';
import {helpTopics, withoutLines} from '../src/helpTopics';
import {
  CLOSE_GAPS_CHOICES,
  EDGE_ROW_NAMES,
  FILL_WORD,
  INNER_CHOICES,
  LASSO_NAMES,
  LIGHT_ROW_NAME,
  OLD_TONE_CHOICES,
  ROW_NAMES,
  SCREEN_TITLES,
  SHADING_CHOICES,
  SHADOW_CHOICES,
} from '../src/plan';
import * as tone from '../src/tone';
import {helpToneFile, makeHelpTone} from '../testing/helpToneMaker';

jest.mock('../src/tone', () => {
  const actual = jest.requireActual('../src/tone');
  return {...actual, findInside: jest.fn(actual.findInside), findEdgeBand: jest.fn(actual.findEdgeBand)};
});

const worked = () => (tone.findInside as jest.Mock).mock.calls.length + (tone.findEdgeBand as jest.Mock).mock.calls.length;

it('works out no tone when it is loaded, nor when the page opens', () => {
  const first = helpTopics();
  expect(helpTopics()).toBe(first);
  withoutLines(first);
  expect(worked()).toBe(0);
});

it('has the tone that the plugin\'s own maths gives for the pictures\' outlines', () => {
  const now = makeHelpTone();
  if (process.env.UPDATE_HELP_TONE) {
    writeFileSync(join(__dirname, '..', 'src', 'helpTone.ts'), helpToneFile(now));
    return;
  }
  expect(Object.keys(HELP_TONE)).toEqual(Object.keys(now));
  for (const name of Object.keys(now) as HelpToneName[]) {
    expect([name, HELP_TONE[name].length]).toEqual([name, now[name].length]);
    // A last digit can differ between versions of Node.
    expect([name, HELP_TONE[name].filter((v, i) => Math.abs(v - now[name][i]) > 0.11)]).toEqual([name, []]);
  }
});

it('has the same page without the lines: the same words, and pictures of the same size', () => {
  const bare = (list: typeof first) => JSON.stringify(list.map(t => [t.name, t.steps, t.figures?.map(f => [f.text, f.picture.width, f.picture.height])]));
  const first = helpTopics();
  const empty = withoutLines(first);
  expect(bare(empty)).toBe(bare(first));
  expect(empty.flatMap(t => t.figures ?? []).flatMap(f => f.picture.lines)).toEqual([]);
});

const topics = () => helpTopics();
const steps = () => topics().flatMap(t => t.steps ?? []);
const captions = () => topics().flatMap(t => (t.figures ?? []).flatMap(f => (f.text ? [f.text] : [])));

it('has the topics of the note, in order', () => {
  expect(topics().map(t => t.name)).toEqual([
    'Fill a shape with tone',
    'Put tone beside a line',
    'See the tone before you fill',
    'Shade a shape',
    'Shapes inside the outline',
    'When the outline has a gap',
    'Change or remove tone',
  ]);
});

it('has steps of at most 20 words, and at most five in a topic', () => {
  expect(steps().filter(s => s.split(/\s+/).length > 20)).toEqual([]);
  expect(Math.max(...topics().map(t => (t.steps ?? []).length))).toBeLessThanOrEqual(5);
});

it('quotes only words that the screens show', () => {
  const label = <T,>(choices: {value: T; label: string}[], value: T) => choices.find(c => c.value === value)!.label;
  // The names of the lasso items are written out in index.js.
  const index = readFileSync(join(__dirname, '..', 'index.js'), 'utf8');
  for (const name of Object.values(LASSO_NAMES)) {
    expect(index).toContain(`name: '${name}'`);
  }
  const known = [
    ...Object.values(LASSO_NAMES),
    SCREEN_TITLES.fill,
    FILL_WORD,
    EDGE_ROW_NAMES.shadow,
    ROW_NAMES.fade,
    ROW_NAMES.closeGaps,
    LIGHT_ROW_NAME,
    ...SHADOW_CHOICES.map(c => c.label),
    ...SHADING_CHOICES.map(c => c.label),
    ...INNER_CHOICES.map(c => c.label),
    label(CLOSE_GAPS_CHOICES, 'small'),
    label(CLOSE_GAPS_CHOICES, 'large'),
    label(OLD_TONE_CHOICES, 'replace'),
    // The Supernote's own mark for the rest of the lasso menu.
    '⋯',
  ];
  const quoted = [...steps(), ...captions()].flatMap(s => [...s.matchAll(/"([^"]+)"/g)].map(m => m[1]));
  expect(quoted.length).toBeGreaterThan(15);
  expect(quoted.filter(q => !known.includes(q))).toEqual([]);
});

it('draws a modest number of lines, all inside their pictures, with tone where a picture shows it', () => {
  const figures = topics().flatMap(t => t.figures ?? []);
  expect(figures).toHaveLength(9);
  // A dashed line becomes several views.
  const views = figures.reduce((n, f) => n + f.picture.lines.length + 8 * f.picture.lines.filter(l => l.tone === 'lasso').length, 0);
  expect(views).toBeLessThan(600);
  for (const f of figures) {
    for (const q of f.picture.lines.flatMap(l => [l.a, l.b])) {
      expect([q.x >= -1 && q.x <= f.picture.width + 1, q.y >= -1 && q.y <= f.picture.height + 1]).toEqual([true, true]);
    }
  }
  const toned = figures.map(f => f.picture.lines.filter(l => l.tone === 'guide').length);
  // The two pictures with a lasso have no tone; every other picture has some.
  expect(toned.map(n => n > 0)).toEqual([false, true, false, true, true, true, true, true, true]);
});

it('shows the three kinds of inner shapes as three different pictures', () => {
  const shapes = topics()[4].figures!.map(f => JSON.stringify(f.picture));
  expect(new Set(shapes).size).toBe(3);
});
