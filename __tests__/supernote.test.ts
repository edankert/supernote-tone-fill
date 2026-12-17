import {DEFAULT_EDGE_SETTINGS, DEFAULT_SETTINGS, TONE_TAG, fillGroups, fillMarks, type OldTone, type ToneSettings} from '../src/plan';
import type {OutlineStroke} from '../src/tone';

/**
 * A fake page of the Supernote: the elements on it, and the few calls drawTone makes. Nothing here is the real device, so
 * the test shows what the plugin asks the device to do, not what the device does with it.
 */
type FakeElement = Record<string, unknown> & {numInPage?: number; userData?: string; layerNum?: number};
const page = {elements: [] as FakeElement[], next: 1, deleted: [] as number[][], inserted: [] as number[]};

jest.mock('sn-plugin-lib', () => {
  const ok = (result: unknown) => Promise.resolve({success: true, result});
  return {
    PluginManager: {hasPermission: () => Promise.resolve(1), requestPermission: () => Promise.resolve(1), closePluginView: () => Promise.resolve()},
    PluginNoteAPI: {saveCurrentNote: () => ok(true)},
    PluginCommAPI: {createElement: () => ok({type: 700}), reloadFile: () => ok(true), getCurrentFilePath: () => ok('/note/test.note'), getCurrentPageNum: () => ok(0)},
    PluginFileAPI: {
      getLayers: () =>
        ok([
          {layerId: -1, name: 'Background'},
          {layerId: 0, name: 'Main Layer'},
          {layerId: 3, name: 'Tone'},
        ]),
      getElements: () => ok(page.elements.map(e => ({...e}))),
      deleteElements: (_file: string, _page: number, nums: number[]) => {
        page.deleted.push(nums);
        page.elements = page.elements.filter(e => !nums.includes(e.numInPage as number));
        return ok(true);
      },
      insertElements: (_file: string, _page: number, elements: FakeElement[]) => {
        for (const e of elements) {
          e.numInPage = page.next++;
          page.elements.push(e);
          page.inserted.push(e.numInPage);
        }
        return ok(true);
      },
    },
  };
});

import {drawTone} from '../src/supernote';

const PAGE_SIZE = {width: 1404, height: 1872};
/** A closed square, 300 px wide, drawn as one stroke. */
const SQUARE: OutlineStroke[] = [
  {
    points: [
      {x: 100, y: 100},
      {x: 400, y: 100},
      {x: 400, y: 400},
      {x: 100, y: 400},
      {x: 100, y: 100},
    ],
    widthPx: 3,
  },
];

/** One fill of the square with these settings, drawn on the Tone layer with the given Old tone. */
async function fillSquare(settings: ToneSettings, oldTone: OldTone) {
  const made = fillMarks('fill', SQUARE, PAGE_SIZE, settings, DEFAULT_EDGE_SETTINGS);
  if (made.kind !== 'fill' || !made.found.ok) {
    throw new Error('no area');
  }
  const groups = fillGroups(made.lines, made.background, settings);
  const report = await drawTone(groups, {filePath: '/note/test.note', page: 0}, {layer: {kind: 'existing', layerId: 3}, oldTone, region: made.found.region, outlineLayers: [0]});
  return report;
}

const tagged = () => page.elements.filter(e => e.userData === TONE_TAG);

beforeEach(() => {
  jest.spyOn(console, 'log').mockImplementation(() => undefined);
  // The outline the user drew, on the Main Layer, with no tag: a fill never touches it.
  page.elements = [{numInPage: 1, layerNum: 0, type: 700, geometry: {type: 'straightLine', points: [{x: 100, y: 100}, {x: 400, y: 100}]}}];
  page.next = 2;
  page.deleted = [];
  page.inserted = [];
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('Old tone Keep and Replace on the page (TASK-0046)', () => {
  const lines: ToneSettings = {...DEFAULT_SETTINGS, pattern: 'lines', density: 30};
  const dots: ToneSettings = {...DEFAULT_SETTINGS, pattern: 'dots', density: 30};

  it('Keep: a second fill of the same outline leaves the first fill\'s marks and adds the new ones', async () => {
    const first = await fillSquare(lines, 'keep');
    const firstMarks = tagged().map(e => e.numInPage);
    expect(first.drawn).toBeGreaterThan(0);
    expect(firstMarks.length).toBe(first.drawn);

    const second = await fillSquare(dots, 'keep');
    expect(second.removed).toBe(0);
    expect(page.deleted).toEqual([]);
    // Every mark of the first fill is still on the page, and the second fill's marks are there with them.
    const all = tagged().map(e => e.numInPage);
    expect(all.slice(0, firstMarks.length)).toEqual(firstMarks);
    expect(all.length).toBe(first.drawn + second.drawn);
    expect(second.drawn).toBeGreaterThan(0);
    // The outline is still there too.
    expect(page.elements.some(e => e.numInPage === 1 && e.userData === undefined)).toBe(true);
  });

  it('Replace: a second fill removes the first fill\'s marks, so only the new ones and the outline remain', async () => {
    const first = await fillSquare(lines, 'replace');
    const firstMarks = tagged().map(e => e.numInPage);
    const second = await fillSquare(dots, 'replace');
    expect(second.removed).toBe(first.drawn);
    expect(page.deleted.flat().sort((a, b) => (a as number) - (b as number))).toEqual(firstMarks);
    expect(tagged().length).toBe(second.drawn);
    expect(tagged().some(e => firstMarks.includes(e.numInPage))).toBe(false);
    expect(page.elements.some(e => e.numInPage === 1)).toBe(true);
  });
});
