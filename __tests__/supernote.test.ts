import {DEFAULT_EDGE_SETTINGS, DEFAULT_SETTINGS, fillGroups, fillMarks, type OldTone, type ToneSettings} from '../src/plan';
import {readTag} from '../src/tag';
import type {OutlineStroke} from '../src/tone';

/**
 * A fake page of the Supernote: the elements on it, and the few calls drawTone makes. Nothing here is the real device, so
 * the test shows what the plugin asks the device to do, not what the device does with it.
 */
type FakeElement = Record<string, unknown> & {numInPage?: number; userData?: string; layerNum?: number};
const page = {elements: [] as FakeElement[], next: 1, deleted: [] as number[][], inserted: [] as number[], lasso: [] as FakeElement[], shapes: [] as unknown[]};
/** What `getPageSize` answers, and what it was asked. */
const pageSize = {result: {width: 1404, height: 1872}, asked: [] as unknown[]};

jest.mock('sn-plugin-lib', () => {
  const ok = (result: unknown) => Promise.resolve({success: true, result});
  return {
    NativeUIUtils: {showRattaDialog: jest.fn()},
    PluginManager: {hasPermission: () => Promise.resolve(1), requestPermission: () => Promise.resolve(1), closePluginView: () => Promise.resolve(), showPluginView: jest.fn()},
    PluginNoteAPI: {saveCurrentNote: () => ok(true)},
    PluginCommAPI: {createElement: () => ok({type: 700}), reloadFile: () => ok(true), getCurrentFilePath: () => ok('/note/test.note'), getCurrentPageNum: () => ok(0), getLassoElements: () => ok(page.lasso), getLassoGeometries: () => ok(page.shapes)},
    PluginFileAPI: {
      getPageSize: (...asked: unknown[]) => {
        pageSize.asked = asked;
        return ok(pageSize.result);
      },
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

import {askUnfinished, drawTone, readCurrentPage, readLassoOutline, showScreen} from '../src/supernote';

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

const tagged = () => page.elements.filter(e => typeof e.userData === 'string' && e.userData.startsWith('tf1|'));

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

describe('The tag of every mark (TASK-0045)', () => {
  const withBackground: ToneSettings = {...DEFAULT_SETTINGS, pattern: 'lines', density: 30, background: 0, shade: 201};

  it('gives every mark of one fill the same id, and the part of its group', async () => {
    const report = await fillSquare(withBackground, 'keep');
    const added = page.elements.filter(e => e.numInPage !== 1);
    expect(added.length).toBe(report.drawn);
    const tags = added.map(e => readTag(e.userData));
    expect(tags.every(t => t !== null)).toBe(true);
    expect(new Set(tags.map(t => t?.fillId)).size).toBe(1);
    expect(new Set(tags.map(t => t?.part))).toEqual(new Set(['background', 'shape']));
    // The background is drawn first.
    expect(tags[0]?.part).toBe('background');
  });

  it('gives each tap its own id', async () => {
    await fillSquare(withBackground, 'keep');
    const firstId = readTag(page.elements[page.elements.length - 1].userData)?.fillId;
    jest.spyOn(Date, 'now').mockReturnValue(Date.now() + 12345);
    await fillSquare(withBackground, 'keep');
    const secondId = readTag(page.elements[page.elements.length - 1].userData)?.fillId;
    expect(firstId).toBeDefined();
    expect(secondId).not.toBe(firstId);
  });

  it('Replace removes tf1 marks and 1.0.0 marks, leaves another plugin\'s line, and the log counts both tags', async () => {
    const inside = {type: 700, layerNum: 3, geometry: {type: 'straightLine', points: [{x: 200, y: 200}, {x: 210, y: 200}]}};
    page.elements.push({...inside, numInPage: 90, userData: 'tone-fill'}, {...inside, numInPage: 91, userData: 'fg1|k3x9a2|ball'});
    page.next = 100;
    await fillSquare(withBackground, 'replace');
    expect(page.deleted.flat()).toContain(90);
    expect(page.deleted.flat()).not.toContain(91);
    expect(page.elements.some(e => e.numInPage === 91)).toBe(true);
    const lines = (console.log as jest.Mock).mock.calls.map(c => String(c[0]));
    expect(lines.some(l => l.includes('replace: rule') && l.includes('1 tagged tone-fill'))).toBe(true);
    // A second Replace over a tf1 fill removes it.
    const second = await fillSquare(withBackground, 'replace');
    expect(second.removed).toBeGreaterThan(0);
    expect((console.log as jest.Mock).mock.calls.map(c => String(c[0])).some(l => l.includes('replace: rule') && /[1-9]\d* tagged tf1/.test(l))).toBe(true);
  });
});

describe('Reading the lassoed outline (TASK-0075)', () => {
  /** A list as the library gives it: read a range at a time, and -1 long when it is empty. */
  const list = (values: unknown[]) => ({size: () => Promise.resolve(values.length || -1), getRange: (start: number, count: number) => Promise.resolve(values.slice(start, start + count))});
  const recycled: number[] = [];
  const pen = (numInPage: number, points: unknown[], rings: unknown[], more: Record<string, unknown> = {}): FakeElement => ({
    type: 0,
    numInPage,
    layerNum: 0,
    thickness: 480,
    stroke: {points: list(points)},
    contoursSrc: list(rings),
    recycle: () => recycled.push(numInPage),
    ...more,
  });
  /** The ink of a level stroke from x0 to x1, 5 px thick round y. */
  const bar = (x0: number, x1: number, y: number) => [{x: x0, y: y - 2.5}, {x: x1, y: y - 2.5}, {x: x1, y: y + 2.5}, {x: x0, y: y + 2.5}];
  const said = () => (console.log as jest.Mock).mock.calls.map(c => String(c[0]));

  beforeEach(() => {
    recycled.length = 0;
    page.lasso = [];
    page.shapes = [];
  });

  it('reads a partly erased stroke from its ink, beside the strokes that have points', async () => {
    page.lasso = [
      pen(1, [{x: 100, y: 100}, {x: 100, y: 400}], [bar(98, 102, 250)]),
      pen(2, [], [bar(100, 400, 100)]),
    ];
    const read = await readLassoOutline();
    expect(read.strokes.length).toBe(2);
    expect(read.strokes[0].points).toEqual([{x: 100, y: 100}, {x: 100, y: 400}]);
    expect(read.strokes[1].widthPx).toBe(5);
    expect(read.strokes[1].points.every(p => Math.abs(p.y - 100) <= 1)).toBe(true);
    expect(read).toMatchObject({shapesOnly: false, layers: [0], unread: 0});
    expect(said().some(l => l.includes('2 outline lines') && l.includes('1 partly erased, 0 left out'))).toBe(true);
    expect(recycled).toEqual([1, 2]);
  });

  it('counts a line it cannot read and says why in the log', async () => {
    page.lasso = [
      pen(1, [{x: 100, y: 100}, {x: 100, y: 400}], []),
      pen(2, [], []),
      {type: 700, numInPage: 3, layerNum: 0, geometry: {type: 'GEO_unknown', points: []}},
      pen(4, [], [], {contoursSrc: {size: () => Promise.reject(new Error('gone')), getRange: () => Promise.resolve([])}}),
    ];
    const read = await readLassoOutline();
    expect(read.strokes.length).toBe(1);
    expect(read.unread).toBe(3);
    const out = said().filter(l => l.includes('left out element'));
    expect(out.map(l => l.replace(/.*left out element /, ''))).toEqual([
      '2: a stroke without points and with 0 ink outlines',
      '3: a shape of type GEO_unknown without usable points',
      '4: gone',
    ]);
  });

  it('does not count what is no line: a single dot and a text box', async () => {
    page.lasso = [pen(1, [{x: 100, y: 100}, {x: 100, y: 400}], []), pen(2, [{x: 5, y: 5}], []), {type: 500, numInPage: 3, layerNum: 0}];
    const read = await readLassoOutline();
    expect(read.strokes.length).toBe(1);
    expect(read.unread).toBe(0);
  });

  it('still skips tone the plugin drew, also when it has no points', async () => {
    page.lasso = [pen(1, [{x: 100, y: 100}, {x: 100, y: 400}], []), pen(2, [], [bar(100, 400, 100)], {userData: 'tf1|abc123|shape'})];
    expect((await readLassoOutline()).strokes.length).toBe(1);
  });
});

describe('The page the screen works on (TASK-0114)', () => {
  it.each([
    ['a Nomad or an A5X', {width: 1404, height: 1872}],
    ['a Manta', {width: 1920, height: 2560}],
  ])('has the size getPageSize gave, as on %s', async (_model, size) => {
    pageSize.result = size;
    expect(await readCurrentPage()).toEqual({filePath: '/note/test.note', page: 0, size});
    expect(pageSize.asked).toEqual(['/note/test.note', 0]);
  });
});

describe('the dialog after a fill that went wrong (TASK-0120)', () => {
  const {NativeUIUtils, PluginManager} = jest.requireMock('sn-plugin-lib');
  const logged = () => jest.mocked(console.log).mock.calls.map(c => String(c[0]).replace(/^\S+ /, ''));

  it('is the Supernote\'s own dialog: true for the word at the right, false for the one at the left', async () => {
    for (const answer of [true, false]) {
      NativeUIUtils.showRattaDialog.mockResolvedValueOnce(answer);
      expect(await askUnfinished('The words.', 'Close', 'Open again')).toBe(answer);
      expect(NativeUIUtils.showRattaDialog).toHaveBeenLastCalledWith('The words.', 'Close', 'Open again', false);
      expect(logged()).toEqual(expect.arrayContaining(['dialog: asking: The words.', 'dialog: answered ' + answer]));
    }
  });

  it('gives null when it cannot be shown: it throws, or answers neither true nor false', async () => {
    NativeUIUtils.showRattaDialog.mockRejectedValueOnce(new Error('no dialog'));
    expect(await askUnfinished('The words.', 'Close', 'Open again')).toBeNull();
    expect(logged()).toContain('dialog: could not be shown: no dialog');
    NativeUIUtils.showRattaDialog.mockResolvedValueOnce(undefined);
    expect(await askUnfinished('The words.', 'Close', 'Open again')).toBeNull();
  });

  it('says whether the screen opened again', async () => {
    PluginManager.showPluginView.mockResolvedValueOnce(true).mockResolvedValueOnce(false).mockRejectedValueOnce(new Error('no view'));
    expect([await showScreen(), await showScreen(), await showScreen()]).toEqual([true, false, false]);
    expect(logged()).toContain('dialog: showPluginView failed: no view');
  });
});
