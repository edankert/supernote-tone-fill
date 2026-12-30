/**
 * The title bar, the message band and the help page (TASK-0092, TASK-0093), on the real screens with the device modules
 * replaced, so a test can hold a read or a fill open. The tone maths is the plugin's own, in JavaScript.
 */
import React from 'react';
import {DeviceEventEmitter, Dimensions, PixelRatio, Pressable, ScrollView, StyleSheet, Text, TextInput, View} from 'react-native';
import TestRenderer, {act} from 'react-test-renderer';

let mockPress: (e: {id: number}) => void;
jest.mock('sn-plugin-lib', () => ({
  PluginManager: {
    registerButtonListener: (l: {onButtonPress: (e: {id: number}) => void}) => {
      mockPress = l.onButtonPress;
      return {remove: () => {}};
    },
  },
}));

const mockDevice = {
  closes: 0,
  pageReads: 0,
  fills: 0,
  gap: false,
  level: false,
  large: false,
  toneLayer: false,
  outlineLayer: 0,
  fullPage: false,
  sentTo: null as unknown,
  /** The size of the note page, and the outline's left, top, right and bottom when a test places it itself. */
  pageSize: {width: 1920, height: 2560},
  outlineAt: null as null | number[],
  /** The marks and the page the last fill was given. */
  drawn: null as null | {groups: unknown; page: unknown},
  log: [] as string[],
  progress: null as ((...a: unknown[]) => void) | null,
  awake: null as ((news: {asked: boolean; sleptWhileHeld: boolean}) => void) | null,
  holdPage: null as null | (() => void),
  holdFill: false,
  endFill: null as null | {done: () => void; fail: (e: Error) => void},
  undo: 'works',
  report: {} as Record<string, unknown>,
  closeFails: false,
  /** The dialog and the calls round it: their order, the texts asked, and the answer, which a test can hold back. */
  calls: [] as string[],
  asked: [] as string[][],
  answer: false as boolean | null,
  holdDialog: false,
  answerDialog: null as null | ((answer: boolean | null) => void),
  showFails: false,
  layersRead: 0,
  newLayers: [] as {layerId: number; name: string}[],
  layersFail: false,
};
jest.mock('../src/supernote', () => ({
  askUnfinished: (text: string, close: string, openAgain: string) => {
    mockDevice.calls.push('dialog');
    mockDevice.asked.push([text, close, openAgain]);
    return mockDevice.holdDialog ? new Promise(resolve => (mockDevice.answerDialog = resolve)) : Promise.resolve(mockDevice.answer);
  },
  showScreen: async () => {
    mockDevice.calls.push('show');
    return !mockDevice.showFails;
  },
  closeScreen: async () => {
    mockDevice.calls.push('close');
    mockDevice.closes++;
    if (mockDevice.closeFails) {
      throw new Error('no view');
    }
  },
  logLine: (line: string) => mockDevice.log.push(line),
  setProgressListener: (l: ((...a: unknown[]) => void) | null) => {
    mockDevice.progress = l;
  },
  setAwakeListener: (l: typeof mockDevice.awake) => {
    mockDevice.awake = l;
  },
  readCurrentPage: () => {
    mockDevice.pageReads++;
    const page = {filePath: '/a.note', page: 0, size: mockDevice.pageSize};
    return mockDevice.holdPage ? new Promise(resolve => (mockDevice.holdPage = () => resolve(page))) : Promise.resolve(page);
  },
  readLassoOutline: async () => {
    // The large outline is wider and taller than the sample box, so the piece the sample shows can move.
    const [left, top, right, bottom] = mockDevice.outlineAt ?? (mockDevice.large ? [200, 300, 1500, 1500] : [400, 400, 800, 700]);
    const corners = [
      {x: left, y: top},
      {x: right, y: top},
      {x: right, y: bottom},
      {x: left, y: bottom},
      {x: left, y: top},
    ];
    // A level line: with the light at the right no tone lands beside it.
    const points = mockDevice.level ? corners.slice(0, 2) : mockDevice.gap ? corners.slice(0, 3) : corners;
    return {strokes: [{points, widthPx: 4}], shapesOnly: false, layers: [mockDevice.outlineLayer], unread: 0};
  },
  readLayers: async () => {
    mockDevice.layersRead++;
    mockDevice.calls.push('layers');
    if (mockDevice.layersFail) {
      throw new Error('getLayers failed: refused (code 1)');
    }
    return [
    ...mockDevice.newLayers,
    ...(mockDevice.toneLayer ? [{layerId: 1, name: 'Tone'}] : []),
    // With the main and the background layer the five a page can hold.
    ...(mockDevice.fullPage ? [{layerId: 3, name: 'C'}, {layerId: 2, name: 'B'}, {layerId: 1, name: 'A'}] : []),
    {layerId: 0, name: 'Main Layer'},
    {layerId: -1, name: 'Background Layer'},
    ];
  },
  readNativeGrid: async () => {
    throw new Error('no module');
  },
  readNativePictures: async () => {
    throw new Error('no module');
  },
  drawTone: (groups: {lines: unknown[]}[], page: unknown, options: {layer: unknown}) => {
    mockDevice.drawn = {groups, page};
    mockDevice.fills++;
    mockDevice.sentTo = options.layer;
    const count = groups.length;
    const report = {requested: count, drawn: count, removed: 0, removeFailed: null, reloaded: true, undo: mockDevice.undo, leftOnLayer: false, error: null, asleepMs: 0, totalMs: 1000, layerName: 'Tone', ...mockDevice.report};
    if (!mockDevice.holdFill) {
      return Promise.resolve(report);
    }
    return new Promise((resolve, reject) => (mockDevice.endFill = {done: () => resolve(report), fail: reject}));
  },
}));

import App from '../App';
import {BUTTON_EDGE_TONE, BUTTON_TONE_FILL} from '../src/buttons';
import {LINE, bandHeight} from '../src/Look';
import {MORE_BELOW_HEIGHT} from '../src/geometry';
import {
  DEFAULT_EDGE_SETTINGS,
  DEFAULT_SETTINGS,
  FULL_PAGE_LAYER_MESSAGE,
  OPEN_PAGE_LABEL,
  OVERVIEW_FRAME_LINE_PX,
  SAMPLE_FRAME,
  SLEEP_NOTICE,
  FILL_FAILED_TEXT,
  MISPLACED_TEXT,
  NEARBY_LOST_TEXT,
  NOT_SHOWN_TEXT,
  OLD_TONE_LEFT_TEXT,
  OLD_TONE_LOST_TEXT,
  PART_DRAWN_TEXT,
  layerFailedMessage,
  userError,
  recallEdgeSettings,
  recallSettings,
  rememberEdgeSettings,
  rememberSettings,
  sampleBox,
  sampleSide,
} from '../src/plan';

jest.mock('../src/helpTopics', () => {
  const real = jest.requireActual('../src/helpTopics');
  const asked = {times: 0};
  return {
    ...real,
    asked,
    helpTopics: () => {
      asked.times++;
      return real.helpTopics();
    },
  };
});
/** How often the help page's words and pictures were asked for, counted from the moment `App.tsx` is loaded. */
const helpAsked = (jest.requireMock('../src/helpTopics') as {asked: {times: number}}).asked;
const HELP_ASKED_AT_LOAD = helpAsked.times;

// On a busy Mac the first test can need more than jest's 5 s: React Native loads its parts on first use, during that test.
jest.setTimeout(60_000);

let tree: TestRenderer.ReactTestRenderer;
/** The wait inside act() that is running now. */
let waiting: Promise<void> = Promise.resolve();
/** True from the end of a test until the next one starts. */
let testOver = false;
/**
 * Runs `wait` inside act(). A test that ran out of time goes on running. It must stop before the next test calls act():
 * two act() calls that overlap leave React holding back every later update, so all the tests after it fail too. So the
 * wait throws once its test is over.
 */
const inAct = async (wait: () => Promise<void>) => {
  waiting = (async () => {
    await act(wait);
  })();
  await waiting;
  if (testOver) {
    throw new Error('this test is over');
  }
};
const tick = () => inAct(() => new Promise<void>(resolve => setTimeout(resolve, 5)));
const settle = async () => {
  for (let i = 0; i < 10; i++) {
    await tick();
  }
};
const texts = (n: TestRenderer.ReactTestInstance) => n.findAllByType(Text).map(t => [t.props.children].flat().join(''));
const byTestId = (id: string) => tree.root.findAll(n => n.type === View && n.props.testID === id);
/** The words of each band, without the "?", which is a mark and not a message. */
const bands = () => byTestId('status-band').map(b => b.findAllByType(Text).filter(t => t.props.testID !== 'help-mark').map(t => [t.props.children].flat().join('')));
const title = () => texts(tree.root)[0];
const byLabel = (label: string) => tree.root.findAllByType(Pressable).find(p => p.props.accessibilityLabel === label);
const off = (label: string) => byLabel(label)!.props.disabled === true;
const press = async (label: string) => {
  act(() => {
    (byLabel(label) ?? tree.root.findAllByType(Pressable).find(p => texts(p).includes(label)))!.props.onPress();
  });
  await settle();
};
/** Waits until the tone of the settings on the screen is worked out. */
const until = async (ready: () => boolean) => {
  for (let i = 0; i < 1000 && !ready(); i++) {
    await tick();
  }
  expect(ready()).toBe(true);
};
const costShown = () => /, about .+\.$/.test(bands()[0]?.[0] ?? '');
const open = async (id: number) => {
  act(() => {
    tree = TestRenderer.create(<App />);
  });
  act(() => mockPress({id}));
  await settle();
};
const bar = /^[■□]{20}$/;

beforeEach(() => {
  testOver = false;
  helpAsked.times = 0;
  Object.assign(mockDevice, {closes: 0, pageReads: 0, fills: 0, gap: false, level: false, large: false, toneLayer: false, outlineLayer: 0, fullPage: false, sentTo: null, log: [], holdPage: null, holdFill: false, endFill: null, undo: 'works', report: {}, closeFails: false, calls: [], asked: [], answer: false, holdDialog: false, answerDialog: null, showFails: false, layersRead: 0, newLayers: [], layersFail: false, pageSize: {width: 1920, height: 2560}, outlineAt: null, drawn: null});
});
afterEach(async () => {
  testOver = true;
  await waiting.catch(() => {});
  act(() => tree.unmount());
});

describe.each([
  ['Shape tone', BUTTON_TONE_FILL, 'Shape Tone'],
  ['Edge tone', BUTTON_EDGE_TONE, 'Edge Tone'],
])('the %s screen', (_name, id, heading) => {
  it('before a fill: "Cancel", the title, "Fill", and the band with what was found and the cost', async () => {
    mockDevice.holdPage = () => {};
    await open(id);
    expect(title()).toBe(heading);
    expect(bands()).toEqual([['Reading the selection…']]);
    expect([off('Cancel'), off('Fill'), byLabel('Fill')!.props.accessibilityState]).toEqual([false, true, {disabled: true}]);
    expect(byLabel('Help')).toBeDefined();
    act(() => mockDevice.holdPage!());
    await until(costShown);
    expect(bands()).toHaveLength(1);
    expect(bands()[0][0]).toMatch(/^Found .+ px\. .+, about .+\.$/);
    expect([off('Cancel'), off('Fill')]).toEqual([false, false]);
    expect(byLabel('Close')).toBeUndefined();
    await press('Cancel');
    expect([mockDevice.closes, mockDevice.fills]).toEqual([1, 0]);
  });

  it('the time of the fill: both times with Replace on a layer that is there already, else one (TASK-0083)', async () => {
    const both = /, about \d+ seconds, or \d+ seconds when it replaces old tone\.$/;
    await open(id);
    await until(costShown);
    await press('Replace');
    expect(bands()[0][0]).not.toMatch(both);
    act(() => tree.unmount());
    mockDevice.toneLayer = true;
    await open(id);
    await until(costShown);
    expect(bands()[0][0]).toMatch(both);
    await press('Keep');
    expect(bands()[0][0]).toMatch(/, about \d+ seconds\.$/);
    expect(bands()[0][0]).not.toMatch(both);
    await press('Replace');
    expect(bands()[0][0]).toMatch(both);
  });

  it('an outline on the tone layer: the warning that Replace can\'t be undone, with its triangle, above the cost (TASK-0110)', async () => {
    const warning = ["Your outline is on the tone layer. Replacing the tone can't be undone."];
    const signs = () => byTestId('warning-sign').length;
    Object.assign(mockDevice, {toneLayer: true, outlineLayer: 1, holdFill: true});
    await open(id);
    await until(() => bands()[0].some(t => /, about .+\.$/.test(t)));
    await press('Replace');
    expect(signs()).toBe(1);
    expect(bands()).toHaveLength(1);
    expect(bands()[0].slice(0, 2)).toEqual(['!', warning[0]]);
    expect(bands()[0][2]).toMatch(/^Found .+, about .+\.$/);
    await press('Keep');
    expect(signs()).toBe(0);
    expect(bands()[0]).toEqual([expect.stringMatching(/^Found .+, about .+\.$/)]);
    await press('Replace');
    await press('Fill');
    expect(signs()).toBe(0);
    expect(texts(tree.root)).not.toContain(warning[0]);
    act(() => mockDevice.endFill!.done());
    await settle();
  });

  it('during a fill: "Filling…", both words grey, the step with the squares, the sleep notice under it, no "?"', async () => {
    mockDevice.holdFill = true;
    await open(id);
    await until(costShown);
    await press('Fill');
    act(() => mockDevice.progress!('draw', 'Drawing 40 lines', 0.5));
    expect(title()).toBe('Filling…');
    expect([off('Cancel'), off('Fill')]).toEqual([true, true]);
    expect(bands()[0][0]).toBe('Drawing 40 lines');
    expect(bands()[0][1]).toMatch(bar);
    expect(bands()[1]).toEqual([SLEEP_NOTICE]);
    expect(byLabel('Help')).toBeUndefined();
    act(() => mockDevice.awake!({asked: true, sleptWhileHeld: false}));
    expect(bands()).toHaveLength(1);
    act(() => mockDevice.endFill!.done());
    await settle();
    expect([mockDevice.fills, mockDevice.closes]).toEqual([1, 1]);
  });

  it('two taps on "Fill" and one on "Cancel" in the same moment start one fill and do not close the screen', async () => {
    mockDevice.holdFill = true;
    await open(id);
    await until(costShown);
    act(() => {
      const [fill, cancel] = [byLabel('Fill')!.props.onPress, byLabel('Cancel')!.props.onPress];
      fill();
      fill();
      cancel();
    });
    await settle();
    expect([mockDevice.fills, mockDevice.closes]).toEqual([1, 0]);
    act(() => mockDevice.endFill!.done());
    await settle();
    expect([mockDevice.fills, mockDevice.closes]).toEqual([1, 1]);
  });

  /** A second opening, as from the lasso menu, once the fill is over. */
  const reopened = async () => {
    act(() => mockPress({id}));
    await settle();
    await until(costShown);
    expect(title()).toBe(heading);
    expect(bands()).toHaveLength(1);
    expect(bands()[0][0]).toMatch(/^Found /);
    expect([off('Cancel'), off('Fill'), byLabel('Close')]).toEqual([false, false, undefined]);
  };

  it('closes after a fill that failed, logs why and shows no device error (TASK-0104, TASK-0120)', async () => {
    mockDevice.holdFill = true;
    await open(id);
    await until(costShown);
    await press('Fill');
    act(() => mockDevice.endFill!.fail(new Error('The Supernote said no.')));
    await settle();
    expect(mockDevice.closes).toBe(1);
    expect(mockDevice.log).toContain('screen: the fill failed: The Supernote said no.');
    expect(bands().flat().join(' ')).not.toContain('The Supernote said no.');
    expect(mockDevice.asked).toEqual([[FILL_FAILED_TEXT, 'Close', 'Open again']]);
    await reopened();
    mockDevice.holdFill = false;
    await press('Fill');
    expect([mockDevice.fills, mockDevice.closes]).toEqual([2, 2]);
  });

  it.each<[string, Record<string, unknown>, string | null]>([
    ['every mark went in as a sticker', {}, null],
    ['only undo was lost', {undo: 'refused'}, null],
    ['the tablet slept', {asleepMs: 406_000}, null],
    ['nothing was drawn', {drawn: 0, error: 'busy'}, FILL_FAILED_TEXT],
    ['the old tone is gone', {drawn: 0, removed: 3, error: 'busy'}, OLD_TONE_LOST_TEXT],
    ['a part was drawn', {requested: 9, error: 'busy'}, PART_DRAWN_TEXT],
    ['the old tone stayed', {removeFailed: 'busy'}, OLD_TONE_LEFT_TEXT],
    ['nearby tone is gone', {removed: 1, removeFailed: 'Nearby tone could not be put back: busy'}, NEARBY_LOST_TEXT],
    ['the tone is misplaced', {undo: 'lost'}, MISPLACED_TEXT],
    ['the note was not reloaded', {undo: 'refused', reloaded: false}, NOT_SHOWN_TEXT],
    ['the tone\'s layer is still open', {leftOnLayer: true}, null],
  ])('closes when %s, and asks the dialog only for what went wrong (TASK-0104, TASK-0120)', async (_why, report, said) => {
    mockDevice.report = report;
    await open(id);
    await until(costShown);
    mockDevice.calls = [];
    await press('Fill');
    expect(mockDevice.closes).toBe(1);
    // The screen is closed before the dialog is asked.
    expect(mockDevice.calls).toEqual(said === null ? ['close'] : ['close', 'dialog']);
    expect(mockDevice.asked).toEqual(said === null ? [] : [[said, 'Close', 'Open again']]);
    await reopened();
  });

  describe('the dialog after a fill that went wrong (TASK-0120)', () => {
    const failed = {drawn: 0, error: 'busy'};
    /** Opens, fills with a fill that draws nothing, and settles. */
    const fillFails = async () => {
      mockDevice.report = failed;
      await open(id);
      await until(costShown);
      mockDevice.calls = [];
      await press('Fill');
    };

    it('"Close" does nothing more', async () => {
      await fillFails();
      expect(mockDevice.calls).toEqual(['close', 'dialog']);
    });

    it('"Open again" reads the layers, shows the screen with the outline and the choices as they were, and Fill draws again', async () => {
      mockDevice.holdDialog = true;
      mockDevice.report = failed;
      await open(id);
      await until(costShown);
      const before = bands();
      const outline = mockDevice.drawn;
      await press('Fill');
      const first = mockDevice.drawn!;
      const layer = mockDevice.sentTo;
      expect(outline).toBeNull();
      // The failed fill had made the layer.
      mockDevice.newLayers = [{layerId: 1, name: 'Tone'}];
      mockDevice.calls = [];
      act(() => mockDevice.answerDialog!(true));
      await settle();
      expect(mockDevice.calls).toEqual(['layers', 'show']);
      expect([mockDevice.pageReads, title(), off('Fill')]).toEqual([1, heading, false]);
      // The same outline and cost; the layer is there now, so the line has the time with Replace too.
      expect(bands()).toHaveLength(1);
      expect(bands()[0][0].startsWith(before[0][0].replace(/\.$/, ''))).toBe(true);
      expect(layer).toEqual({kind: 'new', name: 'Tone'});
      mockDevice.report = {};
      await press('Fill');
      // The layer that is there now is the one chosen, by its name.
      expect(mockDevice.sentTo).toEqual({kind: 'existing', layerId: 1});
      expect(mockDevice.drawn!.groups).toEqual(first.groups);
      expect(mockDevice.fills).toBe(2);
    });

    it('an unanswered dialog blocks nothing', async () => {
      mockDevice.holdDialog = true;
      await fillFails();
      expect([off('Cancel'), off('Fill')]).toEqual([false, false]);
      mockDevice.report = {};
      await press('Fill');
      expect(mockDevice.fills).toBe(2);
    });

    it('layers that cannot be read again: the screen still opens, and no device error shows', async () => {
      mockDevice.holdDialog = true;
      await fillFails();
      mockDevice.layersFail = true;
      mockDevice.calls = [];
      act(() => mockDevice.answerDialog!(true));
      await settle();
      expect(mockDevice.calls).toEqual(['layers', 'show']);
      expect(mockDevice.log).toContain('dialog: the layers could not be read again: getLayers failed: refused (code 1)');
      expect(bands().flat().join(' ')).not.toContain('getLayers');
      expect(off('Fill')).toBe(false);
    });

    it('a screen that cannot be opened again changes nothing else', async () => {
      mockDevice.showFails = true;
      mockDevice.answer = true;
      await fillFails();
      expect(mockDevice.calls).toEqual(['close', 'dialog', 'layers', 'show']);
      expect([mockDevice.closes, mockDevice.fills, mockDevice.asked.length]).toEqual([1, 1, 1]);
    });

    it('an answer after a new opening changes nothing of that opening', async () => {
      mockDevice.holdDialog = true;
      await fillFails();
      await reopened();
      mockDevice.calls = [];
      act(() => mockDevice.answerDialog!(true));
      await settle();
      expect(mockDevice.calls).toEqual([]);
      expect(bands()).toHaveLength(1);
    });

    it('a dialog that cannot be shown: the words are a warning at the next opening, once', async () => {
      mockDevice.answer = null;
      await fillFails();
      expect(bands().flat()).not.toContain(FILL_FAILED_TEXT);
      act(() => mockPress({id}));
      await settle();
      await until(() => /, about .+\.$/.test(bands()[0]?.[2] ?? ''));
      // The warning triangle, the words, and under them what the band says anyway.
      expect(bands()[0].slice(0, 2)).toEqual(['!', FILL_FAILED_TEXT]);
      expect(bands()[0][2]).toMatch(/^Found /);
      act(() => mockPress({id}));
      await settle();
      await until(costShown);
      expect(bands().flat()).not.toContain(FILL_FAILED_TEXT);
    });

    it('a change of a setting takes the kept words out of the band', async () => {
      mockDevice.answer = null;
      await fillFails();
      act(() => mockPress({id}));
      await settle();
      expect(bands().flat()).toContain(FILL_FAILED_TEXT);
      await press('Replace');
      expect(bands().flat()).not.toContain(FILL_FAILED_TEXT);
    });

    it('a screen that cannot be closed: the words stand in the band, and no dialog is asked', async () => {
      mockDevice.closeFails = true;
      await fillFails();
      expect(bands()).toEqual([[FILL_FAILED_TEXT]]);
      expect(mockDevice.asked).toEqual([]);
      expect([off('Cancel'), off('Fill')]).toEqual([false, false]);
    });

    it('a sentence written for the user is said as it is', async () => {
      mockDevice.holdFill = true;
      await open(id);
      await until(costShown);
      await press('Fill');
      act(() => mockDevice.endFill!.fail(userError(layerFailedMessage('Tone'))));
      await settle();
      expect(mockDevice.asked).toEqual([[layerFailedMessage('Tone'), 'Close', 'Open again']]);
    });
  });

  it('stays usable when the screen cannot be closed, and logs that (TASK-0104)', async () => {
    mockDevice.closeFails = true;
    await open(id);
    await until(costShown);
    await press('Fill');
    expect(mockDevice.log).toContain('screen: could not be closed: no view');
    expect([title(), off('Cancel'), off('Fill')]).toEqual([heading, false, false]);
    await press('Fill');
    expect(mockDevice.fills).toBe(2);
  });

  it('"?" opens the help, and ‹ comes back with the choices, the band and the sample as they were', async () => {
    await open(id);
    await until(costShown);
    await press('Keep');
    await until(costShown);
    await settle();
    const look = () => JSON.stringify([texts(tree.root), tree.root.findAllByType(View).map(v => StyleSheet.flatten(v.props.style))]);
    const before = look();
    expect([HELP_ASKED_AT_LOAD, helpAsked.times]).toEqual([0, 0]);
    const lines = () => byTestId('help-picture').map(p => p.findAll(n => n.type === View).length - 1);
    const sizes = () => byTestId('help-picture').map(p => StyleSheet.flatten(p.props.style));
    // Right after the tap, before any timer: the whole page with its words, and room for the pictures.
    act(() => byLabel('Help')!.props.onPress());
    expect(helpAsked.times).toBeGreaterThan(0);
    expect(title()).toBe('Tone Fill Help');
    expect([byTestId('help-topic').length, lines()]).toEqual([7, Array(9).fill(0)]);
    const first = [texts(tree.root), sizes()];
    await until(() => lines().every(n => n > 0));
    expect([texts(tree.root), sizes()]).toEqual(first);
    expect(byTestId('help-page')).toHaveLength(1);
    expect(byTestId('help-picture')).toHaveLength(9);
    expect([bands(), byLabel('Fill'), byLabel('Cancel'), byLabel('Help')]).toEqual([[], undefined, undefined, undefined]);
    await press('Back');
    expect(title()).toBe(heading);
    expect(look()).toBe(before);
    expect([mockDevice.pageReads, mockDevice.fills, mockDevice.closes]).toEqual([1, 0, 0]);
  });
});

it('a gap: the band gives the reason and nothing about the cost, "Fill" is grey and the "?" is there', async () => {
  mockDevice.gap = true;
  await open(BUTTON_TONE_FILL);
  await until(() => bands()[0]?.[0].includes('gap'));
  expect(bands()[0][0]).not.toContain('about');
  expect(off('Fill')).toBe(true);
  expect(byLabel('Help')).toBeDefined();
});

it('has a row\'s name in bold when a sentence stands under it, also on the rows that open a page', async () => {
  await open(BUTTON_TONE_FILL);
  await until(costShown);
  for (const name of ['Tone', 'Shading', 'Close gaps']) {
    const text = tree.root.findAllByType(Text).find(t => t.props.children === name)!;
    expect([name, StyleSheet.flatten(text.props.style).fontWeight]).toEqual([name, '600']);
  }
});

/** How many things are drawn in each of the Sample row's two boxes: the overview, then the sample. */
const drawn = () =>
  tree.root
    .findAll(n => n.type === View && StyleSheet.flatten(n.props.style)?.overflow === 'hidden' && StyleSheet.flatten(n.props.style)?.borderWidth === 1)
    .map(box => box.findAll(n => n.type === View && StyleSheet.flatten(n.props.style)?.position === 'absolute').length);
const sampleLines = () => mockDevice.log.filter(line => /^screen: sample/.test(line));

describe('the two boxes before the drawing is there (TASK-0095)', () => {
  /** Lets the lasso and the layers be read, without letting a timer run: the Sample row shows, no work is done yet. */
  const readOnly = async () => {
    act(() => mockDevice.holdPage!());
    await inAct(async () => {
      for (let k = 0; k < 20; k++) {
        await Promise.resolve();
      }
    });
  };

  it('are empty in Edge tone until the drawing is worked out, and no made-up sample is', async () => {
    mockDevice.holdPage = () => {};
    await open(BUTTON_EDGE_TONE);
    expect(drawn()).toEqual([]);
    expect(mockDevice.log.filter(line => line.startsWith('screen: '))).toEqual([]);
    await readOnly();
    expect(drawn()).toEqual([0, 0]);
    await until(costShown);
    await until(() => drawn().every(n => n > 0));
    expect(sampleLines()).toEqual([]);
  });

  it('show the lines alone when no tone lands beside them, and the band says why; a tap keeps the old picture until then', async () => {
    mockDevice.level = true;
    await open(BUTTON_EDGE_TONE);
    await press('Change Shadow');
    await press('Top left');
    await until(() => drawn().every(n => n > 0));
    act(() => byLabel('Right')!.props.onPress());
    // Not worked out yet: the old picture is still there.
    expect(drawn().every(n => n > 0)).toBe(true);
    const toned = drawn()[1];
    await until(() => drawn()[1] < toned);
    await press('Back');
    expect(bands()[0][0]).toContain('No tone lands beside these lines');
    expect(drawn().every(n => n > 0)).toBe(true);
    expect(sampleLines()).toEqual([]);
    await press('Change Shadow');
    await press('Top left');
  });

  it('show Shape tone\'s ball and rectangle as before', async () => {
    mockDevice.holdPage = () => {};
    await open(BUTTON_TONE_FILL);
    await readOnly();
    expect(drawn()[0]).toBe(0);
    expect(drawn()[1]).toBeGreaterThan(0);
  });
});

describe('the white patch under the small sun (TASK-0097)', () => {
  /** The colours of the last ten things drawn in the sample: the patch and the sun's nine marks, when both show. */
  const top = () =>
    tree.root
      .findAll(n => n.type === View && StyleSheet.flatten(n.props.style)?.overflow === 'hidden' && StyleSheet.flatten(n.props.style)?.borderWidth === 1)[1]
      .findAll(n => n.type === View && StyleSheet.flatten(n.props.style)?.position === 'absolute')
      .slice(-10)
      .map(n => StyleSheet.flatten(n.props.style).backgroundColor);
  const SUN_ON_PATCH = ['#ffffff', ...Array(9).fill('#000000')];

  it('lies right under the sun in Shape tone, over all else, and goes when the sun goes', async () => {
    await open(BUTTON_TONE_FILL);
    await until(costShown);
    await press('Change Shading');
    await press('Form');
    await until(() => byTestId('sun-patch').length > 0);
    expect(byTestId('sun-patch')).toHaveLength(1);
    expect(top()).toEqual(SUN_ON_PATCH);
    await press('None');
    await until(() => byTestId('sun-patch').length === 0);
  });

  it('is not there in Edge tone', async () => {
    await open(BUTTON_EDGE_TONE);
    await until(costShown);
    await until(() => drawn().every(n => n > 0));
    expect(byTestId('sun-patch')).toEqual([]);
  });
});

describe('the pages behind the rows', () => {
  it.each([
    ['Tone', BUTTON_TONE_FILL],
    ['Shading', BUTTON_TONE_FILL],
    ['Shadow', BUTTON_EDGE_TONE],
  ])('"%s" has ‹ and the band with what the fill costs, and no "Cancel", "Fill" or "?"', async (row, id) => {
    await open(id);
    await until(costShown);
    await press('Change ' + row);
    await until(() => (bands()[0]?.[0] ?? '').startsWith('This fill: '));
    expect(title()).toBe(row);
    expect(byLabel('Back')).toBeDefined();
    expect([byLabel('Cancel'), byLabel('Fill'), byLabel('Help')]).toEqual([undefined, undefined, undefined]);
  });

  it('"Layer" has no band', async () => {
    await open(BUTTON_TONE_FILL);
    await until(costShown);
    await press('Layer');
    expect(byLabel('Back')).toBeDefined();
    expect(bands()).toEqual([]);
  });
});

// Real touches on the two boxes (TASK-0107). They reach App.tsx through React Native's own PanResponder, which reads the
// touch history. The pictures' module throws here, so the boxes are drawn from Views, and the frame on the small picture
// says which piece of the drawing the sample shows.
describe('dragging and tapping on the two boxes (TASK-0107)', () => {
  const ratio = PixelRatio.get();
  const box = sampleBox(sampleSide(Dimensions.get('window').width, ratio));
  /** The two boxes' touch handlers, the small picture's first. A button takes touches too, but holds no box. */
  const isBox = (n: TestRenderer.ReactTestInstance) => n.type === View && StyleSheet.flatten(n.props.style)?.overflow === 'hidden';
  const responders = () => tree.root.findAll(n => n.type === View && n.props.onResponderRelease !== undefined && n.findAll(isBox).length > 0);
  /** The black box of the frame on the small picture, in layout units. */
  const frame = () => {
    const styles = responders()[0]
      .findAll(n => n.type === View)
      .map(n => StyleSheet.flatten(n.props.style))
      .filter(s => s?.borderColor === '#000000' && s.position === 'absolute');
    expect(styles).toHaveLength(1);
    return styles[0] as {left: number; top: number; width: number; height: number};
  };
  /** How much of the small picture one page pixel takes. */
  const scale = () => (frame().width * ratio - OVERVIEW_FRAME_LINE_PX) / box.width;
  /** The page point at the sample's top left corner, less a constant: only differences of it are used. */
  const corner = () => {
    const {left, top} = frame();
    return {x: (left * ratio) / scale(), y: (top * ratio) / scale()};
  };
  /** How far the sample's corner is from where it was, in page pixels. */
  const since = (was: {x: number; y: number}) => ({x: Math.round(corner().x - was.x), y: Math.round(corner().y - was.y)});

  /** As since, for places worked out through the frame's width, which can round one page pixel apart. */
  const near = (was: Spot, x: number, y: number) => {
    const got = since(was);
    expect([Math.abs(got.x - x) <= 1, Math.abs(got.y - y) <= 1, got]).toEqual([true, true, got]);
  };

  /** The time the touches see. It moves only when a test moves it, so no test waits for a drag's next drawing. */
  let now = 1_000_000;
  let stamp = 0;
  const atNow = (run: () => void) => {
    const clock = jest.spyOn(Date, 'now').mockReturnValue(now);
    try {
      act(run);
    } finally {
      clock.mockRestore();
    }
  };
  type Spot = {x: number; y: number};
  /** One finger on a box: down at `from` (layout units from the box's corner), then moves and the lift, each by dx, dy from there. */
  const finger = (which: 'small' | 'sample', from: Spot = {x: 100, y: 100}) => {
    const handlers = () => responders()[which === 'small' ? 0 : 1].props;
    let last = from;
    const event = (dx: number, dy: number, active: number) => {
      const at = {x: from.x + dx, y: from.y + dy};
      stamp += 1;
      const track = {touchActive: active > 0, currentPageX: at.x, currentPageY: at.y, previousPageX: last.x, previousPageY: last.y, currentTimeStamp: stamp};
      last = at;
      return {
        nativeEvent: {pageX: at.x, pageY: at.y, locationX: at.x, locationY: at.y, touches: []},
        touchHistory: {numberActiveTouches: active, indexOfSingleActiveTouch: 0, mostRecentTimeStamp: stamp, touchBank: [track]},
      };
    };
    atNow(() => {
      const down = event(0, 0, 1);
      handlers().onStartShouldSetResponder(down);
      handlers().onResponderGrant(down);
    });
    const touch = {
      move: (dx: number, dy: number) => {
        atNow(() => handlers().onResponderMove(event(dx, dy, 1)));
        return touch;
      },
      /** The finger rests long enough for the next move to be drawn. */
      wait: () => {
        now += 300;
        return touch;
      },
      lift: (dx: number = last.x - from.x, dy: number = last.y - from.y) => atNow(() => handlers().onResponderRelease(event(dx, dy, 0))),
    };
    return touch;
  };
  const tap = (which: 'small' | 'sample', from?: Spot) => finger(which, from).lift();
  const later = (ms: number) => (now += ms);

  /** Opens the screen on the large outline and waits until both boxes show the drawing. */
  const shown = async () => {
    await until(costShown);
    await until(() => drawn().every(n => n > 0));
  };
  beforeEach(async () => {
    mockDevice.large = true;
    await open(BUTTON_TONE_FILL);
    await shown();
    later(1000);
  });

  it('a drag on the sample is drawn while the finger moves, and ends where the finger lifts', () => {
    const start = corner();
    const touch = finger('sample').wait().move(30, 20);
    // The finger carries the picture, so the corner moves the other way, by two page pixels for a layout unit here.
    expect(since(start)).toEqual({x: -30 * ratio, y: -20 * ratio});
    touch.move(40, 25);
    // Too soon for the next drawing.
    expect(since(start)).toEqual({x: -30 * ratio, y: -20 * ratio});
    touch.lift(50, 35);
    expect(since(start)).toEqual({x: -50 * ratio, y: -35 * ratio});
    expect(mockDevice.log.filter(line => line.startsWith('sample: at '))).toHaveLength(1);
  });

  it('a drag out and back ends where the finger lifts, and is neither tap of a double tap', () => {
    const start = corner();
    finger('sample').move(-60, -40).lift();
    const moved = since(start);
    expect(moved).toEqual({x: 60 * ratio, y: 40 * ratio});
    later(1000);
    // A tap, at once a drag away and back to within a tap's distance, and at once a tap again.
    tap('sample');
    later(100);
    const touch = finger('sample').wait().move(50, 30);
    touch.wait().move(3, 2).lift();
    expect(since(start)).toEqual({x: moved.x - 3 * ratio, y: moved.y - 2 * ratio});
    later(100);
    tap('sample');
    expect(since(start)).toEqual({x: moved.x - 3 * ratio, y: moved.y - 2 * ratio});
  });

  it('two taps on the sample close together go back to where it started', () => {
    const start = corner();
    finger('sample').move(-60, -40).lift();
    const moved = since(start);
    later(1000);
    tap('sample');
    later(500);
    tap('sample');
    expect(since(start)).toEqual(moved);
    later(100);
    tap('sample');
    expect(since(start)).toEqual({x: 0, y: 0});
  });

  it('a tap on the small picture centres the sample there, and a drag on it carries the frame', () => {
    const start = corner();
    const s = scale();
    const {left, top, width, height} = frame();
    /** The place on the small picture's box, this far from the frame's middle. */
    const fromMiddle = (x: number, y: number) => ({x: left + width / 2 + SAMPLE_FRAME + x, y: top + height / 2 + SAMPLE_FRAME + y});
    const page = (units: number) => Math.round((units * ratio) / s);
    tap('small', fromMiddle(20, 10));
    near(start, page(20), page(10));
    const tapped = since(start);
    // A drag from inside the frame, away from its middle: the frame goes as far as the finger.
    const from = fromMiddle(20 - 15, 10 - 5);
    const touch = finger('small', from).wait().move(-30, -20);
    near(start, tapped.x - page(30), tapped.y - page(20));
    // Back to where it came down: still a drag, so the frame is where it was, not centred under the finger.
    touch.wait().move(0, 0).lift();
    expect(since(start)).toEqual(tapped);
    finger('small', from).move(-30, -20).lift();
    near(start, tapped.x - page(30), tapped.y - page(20));
  });

  it('a new opening starts in the starting place, and a drag then moves it again', async () => {
    const start = corner();
    finger('sample').move(-60, -40).lift();
    expect(since(start)).not.toEqual({x: 0, y: 0});
    act(() => mockPress({id: BUTTON_TONE_FILL}));
    await settle();
    await shown();
    expect(since(start)).toEqual({x: 0, y: 0});
    later(1000);
    finger('sample').move(-30, -20).lift();
    expect(since(start)).toEqual({x: 30 * ratio, y: 20 * ratio});
  });

  it('a setting changed after a drag leaves the sample where it was dragged to', async () => {
    const start = corner();
    finger('sample').move(-60, -40).lift();
    const moved = since(start);
    await press('Change Tone');
    await press('Higher density');
    await press('Back');
    await shown();
    expect(since(start)).toEqual(moved);
  });
});

describe('the drop-downs on the real pages (TASK-0108)', () => {
  beforeEach(() => {
    rememberSettings(DEFAULT_SETTINGS);
    rememberEdgeSettings(DEFAULT_EDGE_SETTINGS);
  });

  const lists = () => byTestId('dropDown-list');
  const listed = () => lists()[0].findAllByType(Pressable).map(p => p.props.accessibilityLabel);
  const ticks = () => lists()[0].findAll(n => n.type === View && n.props.testID === 'dropDown-tick');
  /** What a drop-down's box shows, without the ▾. */
  const box = (name: string) => texts(byLabel(name)!)[0];
  /** Taps a drop-down's box. The test's views never say where they are, so they are made to, or the list opens late. */
  const openList = async (name: string) => {
    for (const n of tree.root.findAll(v => !!v.instance?.measureInWindow?.mockImplementation)) {
      n.instance.measureInWindow.mockImplementation((answer: (...at: number[]) => void) => answer(0, 0, 0, 0));
    }
    await inAct(() => byLabel(name)!.props.onPress());
    expect(lists()).toHaveLength(1);
  };
  const pick = async (name: string, label: string) => {
    await openList(name);
    act(() => lists()[0].findAllByType(Pressable).find(p => p.props.accessibilityLabel === label)!.props.onPress());
    expect(lists()).toHaveLength(0);
  };
  const tap = (label: string) => act(() => byLabel(label)!.props.onPress());
  /** True when a button of a row is the black, chosen one. */
  const chosen = (label: string) => StyleSheet.flatten(byLabel(label)!.props.style).backgroundColor === '#000000';
  /** True when the drop-down's row is greyed out and takes no taps. */
  const greyed = (name: string) => {
    let n: TestRenderer.ReactTestInstance | null = byLabel(name)!;
    while (n && !(n.type === View && n.props.pointerEvents)) {
      n = n.parent;
    }
    return n!.props.pointerEvents === 'none';
  };
  const patterns = [
    ['Crossed', 'crossed'],
    ['Dots', 'dots'],
    ['Solid', 'solid'],
    ['Along', 'along'],
    ['Layered', 'layered'],
    ['Lines', 'lines'],
  ];

  it.each([
    ['Shape tone', BUTTON_TONE_FILL],
    ['Edge tone', BUTTON_EDGE_TONE],
  ])('%s: each choice of Preset, Pattern and Angle sets its own setting', async (_name, id) => {
    const isEdge = id === BUTTON_EDGE_TONE;
    await open(id);
    await until(costShown);
    await press('Change Tone');

    for (const [label, value] of patterns) {
      await pick('Pattern', label);
      expect([box('Pattern'), recallSettings().pattern]).toEqual([label, value]);
      expect([label, greyed('Angle')]).toEqual([label, value === 'solid' || value === 'along']);
    }
    await openList('Pattern');
    expect(listed()).toEqual(['Lines', 'Crossed', 'Dots', 'Solid', 'Along', 'Layered', ...(isEdge ? ['Strokes'] : [])]);
    tap('Close the list');

    for (const [label, value] of [['0°', 0], ['90°', 90], ['135°', 135], ['45°', 45]] as const) {
      await pick('Angle', label);
      expect([box('Angle'), recallSettings().angle]).toEqual([label, value]);
    }
    // A tap outside the list closes it and changes nothing.
    await openList('Angle');
    tap('Close the list');
    expect([lists().length, box('Angle'), recallSettings().angle]).toEqual([0, '45°', 45]);

    await pick('Pattern', 'Dots');
    for (const [label, preset, pattern, hand, towardLight] of [
      ['Clean lines', 'cleanLines', 'Lines', 'Steady', 'Breaks up'],
      ['Etching', 'etching', 'Layered', 'Steady', 'Stops'],
      ['Loose pen', 'loosePen', 'Along', 'Loose', 'Breaks up'],
      ['Plain', 'plain', 'Along', 'Even', 'Stops'],
    ]) {
      await pick('Preset', label);
      expect([box('Preset'), recallSettings().preset, box('Pattern')]).toEqual([label, preset, pattern]);
      expect([label, chosen(hand), chosen(towardLight)]).toEqual([label, true, true]);
    }

    // A change of Hand by hand empties the Preset box, and its list has no tick.
    tap('Loose');
    expect([box('Preset'), recallSettings().preset]).toEqual(['', null]);
    await openList('Preset');
    expect([listed(), ticks().length]).toEqual([['Plain', 'Clean lines', 'Etching', 'Loose pen'], 0]);
  });

  it('Edge tone: Strokes is kept apart from the pattern Shape tone uses', async () => {
    await open(BUTTON_EDGE_TONE);
    await until(costShown);
    await press('Change Tone');
    await pick('Pattern', 'Dots');
    await pick('Pattern', 'Strokes');
    expect([box('Pattern'), recallEdgeSettings().strokes, recallSettings().pattern, greyed('Angle')]).toEqual(['Strokes', true, 'dots', true]);
    // Plain keeps Strokes; a preset with a pattern of its own leaves them.
    await pick('Preset', 'Plain');
    expect([box('Pattern'), recallEdgeSettings().strokes]).toEqual(['Strokes', true]);
    await pick('Preset', 'Clean lines');
    expect([box('Pattern'), recallEdgeSettings().strokes]).toEqual(['Lines', false]);
    await pick('Pattern', 'Strokes');
    await pick('Pattern', 'Crossed');
    expect([box('Pattern'), recallEdgeSettings().strokes, recallSettings().pattern]).toEqual(['Crossed', false, 'crossed']);
  });

  it('Reach: each choice sets it, it is greyed with Shading None, and Edge tone has none', async () => {
    await open(BUTTON_TONE_FILL);
    await until(costShown);
    await press('Change Shading');
    expect(greyed('Reach')).toBe(true);
    tap('Form');
    expect(greyed('Reach')).toBe(false);
    for (const [label, value] of [['A third', 'third'], ['Most', 'most'], ['All', 'all'], ['Half', 'half']]) {
      await pick('Reach', label);
      expect([box('Reach'), recallSettings().reach]).toEqual([label, value]);
    }
    act(() => tree.unmount());
    await open(BUTTON_EDGE_TONE);
    await until(costShown);
    await press('Change Shadow');
    expect([title(), byLabel('Reach')]).toEqual(['Shadow', undefined]);
  });
});

it('the "▼ More below" bar shows while part of a row is hidden, under a line across the screen (TASK-0108)', async () => {
  await open(BUTTON_TONE_FILL);
  await until(costShown);
  const moreBar = () => tree.root.findAll(n => n.type === View && n.findAll(t => t.type === Text && t.props.children === '▼ More below').length > 0 && StyleSheet.flatten(n.props.style)?.position === 'absolute');
  for (const page of ['main', 'Tone']) {
    if (page !== 'main') {
      await press('Change ' + page);
    }
    const list = () => tree.root.findByType(ScrollView).props;
    const scroll = (handler: string, y: number) => act(() => list()[handler]({nativeEvent: {contentOffset: {y}}}));
    // A window of 500, and rows 900 high with the empty room of the bar's height under the last.
    const content = 900 + MORE_BELOW_HEIGHT;
    act(() => list().onLayout({nativeEvent: {layout: {height: 500}}}));
    act(() => list().onContentSizeChange(0, content));
    expect(moreBar()).toHaveLength(1);
    expect(StyleSheet.flatten(moreBar()[0].props.style)).toMatchObject({left: 0, right: 0, bottom: 0, height: MORE_BELOW_HEIGHT, alignItems: 'center', borderTopWidth: 2 * LINE, borderTopColor: '#000000'});
    expect(StyleSheet.flatten(moreBar()[0].findByType(Text).props.style)).toMatchObject({fontSize: 20, fontWeight: '600'});
    expect(StyleSheet.flatten(list().contentContainerStyle).paddingBottom).toBe(MORE_BELOW_HEIGHT);
    for (const handler of ['onScroll', 'onScrollEndDrag', 'onMomentumScrollEnd']) {
      scroll(handler, content - 500);
      expect([page, handler, moreBar().length]).toEqual([page, handler, 0]);
      scroll(handler, 380);
      expect([page, handler, moreBar().length]).toEqual([page, handler, 1]);
    }
    // The last row is whole in the window, with only the empty room below it.
    scroll('onScroll', 400);
    expect(moreBar()).toEqual([]);
  }
});

/** Where a list stands (TASK-0118). Jest has no layout engine: each list is told its window, content and scroll. */
const WINDOW = 500;
const CONTENT = 900 + MORE_BELOW_HEIGHT;
const theList = () => tree.root.findByType(ScrollView);
/** The calls made to any list's scrollTo, which the jest preset shares between them. */
const movedTo = () => ((theList().instance as unknown as {scrollTo: jest.Mock}).scrollTo.mock.calls as {y: number}[][]).map(c => c[0].y);
const forget = () => (theList().instance as unknown as {scrollTo: jest.Mock}).scrollTo.mockClear();
const laidOut = () =>
  act(() => {
    theList().props.onLayout({nativeEvent: {layout: {height: WINDOW}}});
    theList().props.onContentSizeChange(0, CONTENT);
  });
const scrollList = (y: number) => act(() => theList().props.onScroll({nativeEvent: {contentOffset: {y}}}));
const moreBelow = () => texts(tree.root).includes('▼ More below');
const back = () => press('Back');

const PAGES: [string, number, string[]][] = [
  ['Shape tone', BUTTON_TONE_FILL, ['Change Tone', 'Change Shading', 'Layer', 'Help']],
  ['Edge tone', BUTTON_EDGE_TONE, ['Change Tone', 'Change Shadow', 'Layer', 'Help']],
];

describe.each(PAGES)('%s: where a list stands', (_name, id, rows) => {
  // A layer picked from its row is remembered for the next opening.
  beforeEach(() => rememberSettings(DEFAULT_SETTINGS));
  const openMain = async () => {
    await open(id);
    await until(costShown);
    forget();
    laidOut();
    expect(movedTo()).toEqual([]);
  };

  it('going back from a page shows the main page where the user left it', async () => {
    await openMain();
    for (const [i, row] of rows.entries()) {
      const y = 100 + 10 * i;
      scrollList(y);
      await press(row);
      forget();
      await back();
      laidOut();
      expect([row, movedTo()]).toEqual([row, [y]]);
      expect([row, moreBelow()]).toEqual([row, true]);
    }
    // A layer picked from its row goes back too.
    scrollList(CONTENT - WINDOW);
    await press('Layer');
    forget();
    await press('Main Layer');
    laidOut();
    expect(movedTo()).toEqual([CONTENT - WINDOW]);
    expect(moreBelow()).toBe(false);
  });

  it('a page opened from a row starts at its top, also the second time', async () => {
    await openMain();
    for (const row of rows) {
      scrollList(200);
      for (const time of [1, 2]) {
        forget();
        await press(row);
        laidOut();
        expect([row, time, movedTo(), moreBelow()]).toEqual([row, time, [], true]);
        scrollList(CONTENT - WINDOW);
        await back();
      }
    }
  });

  it('a new opening starts at the top, from the main page and from another page', async () => {
    await openMain();
    for (const from of [null, 'Change Tone']) {
      scrollList(200);
      if (from) {
        await press(from);
      }
      const before = from ? null : theList().instance;
      forget();
      act(() => mockPress({id}));
      await settle();
      await until(costShown);
      laidOut();
      expect([from, movedTo(), moreBelow()]).toEqual([from, [], true]);
      // A new list: the one on the screen would keep its offset.
      expect(theList().instance).not.toBe(before);
    }
  });

  it('at the end of every page the last row has the room of the bar under it, and the bar is gone', async () => {
    await openMain();
    for (const row of [null, ...rows]) {
      if (row) {
        await press(row);
      }
      expect([row, StyleSheet.flatten(theList().props.contentContainerStyle).paddingBottom]).toEqual([row, MORE_BELOW_HEIGHT]);
      laidOut();
      scrollList(CONTENT - WINDOW);
      expect([row, moreBelow()]).toEqual([row, false]);
      if (row) {
        await back();
      }
    }
  });
});

it('the Layer page gets as much room at its end as the reported keyboard is high (TASK-0118)', async () => {
  await open(BUTTON_TONE_FILL);
  await until(costShown);
  await press('Layer');
  await press('+ New layer');
  const room = () => byTestId('keyboard-room');
  expect(room()).toEqual([]);
  act(() => {
    DeviceEventEmitter.emit('keyboardDidShow', {endCoordinates: {height: 300}});
  });
  // In the list, after the name box, so the box can be scrolled up past the keyboard.
  const inList = theList().findAll(n => n.type === TextInput || (n.type === View && n.props.testID === 'keyboard-room'));
  expect(inList.map(n => n.type === TextInput)).toEqual([true, false]);
  expect(StyleSheet.flatten(room()[0].props.style).height).toBe(300);
  act(() => {
    DeviceEventEmitter.emit('keyboardDidHide', {});
  });
  expect(room()).toEqual([]);
});

it.each([
  ['Shape tone', BUTTON_TONE_FILL],
  ['Edge tone', BUTTON_EDGE_TONE],
])('%s: a page with five layers offers no new layer, says why, and fills on a layer it has (TASK-0109)', async (_name, id) => {
  rememberSettings(DEFAULT_SETTINGS);
  mockDevice.fullPage = true;
  await open(id);
  await until(costShown);
  await press('Layer');
  expect(texts(tree.root)).toContain(FULL_PAGE_LAYER_MESSAGE);
  /** The row that holds this name: how it looks, and whether a tap on it does something. */
  const row = (name: string) => {
    let n: TestRenderer.ReactTestInstance | null = tree.root.findAllByType(Text).find(t => t.props.children === name)!;
    let tapped = false;
    let faded = false;
    for (; n; n = n.parent) {
      tapped = tapped || (n.type === Pressable && !!n.props.onPress && !n.props.disabled);
      faded = faded || (n.type === View && (StyleSheet.flatten(n.props.style)?.opacity ?? 1) < 1);
    }
    return {tapped, faded};
  };
  expect(row('+ New layer')).toEqual({tapped: false, faded: true});
  expect(row('B')).toEqual({tapped: true, faded: false});
  await press('Back');
  await press('Fill');
  // The page here names no open layer, so the fill goes on the top one.
  expect(mockDevice.sentTo).toEqual({kind: 'existing', layerId: 3});
});

/**
 * A Nomad's and an A5X's note page has 1404 x 1872 pixels, a Manta's 1920 x 2560 (TASK-0114), and each has the two the
 * other way round when the tablet is held sideways (TASK-0117).
 */
describe.each(
  (
    [
      [1404, 1872],
      [1872, 1404],
      [2560, 1920],
    ] as const
  ).flatMap(([width, height]) => [
    ['Shape tone', width, height, BUTTON_TONE_FILL] as const,
    ['Edge tone', width, height, BUTTON_EDGE_TONE] as const,
  ]),
)('%s on a note page of %i x %i pixels', (_name, width, height, id) => {
  const size = {width, height};

  beforeEach(() => {
    rememberSettings(DEFAULT_SETTINGS);
    rememberEdgeSettings(DEFAULT_EDGE_SETTINGS);
    mockDevice.pageSize = size;
  });

  /** Every point in what a fill was given, however the marks hold them. */
  const points = (from: unknown): {x: number; y: number}[] => {
    if (typeof from !== 'object' || from === null) {
      return [];
    }
    const {x, y} = from as {x?: unknown; y?: unknown};
    return typeof x === 'number' && typeof y === 'number' ? [{x, y}] : Object.values(from).flatMap(points);
  };

  it('works the fill out from that size: an outline past the right and bottom edges gets no tone off the page', async () => {
    // It starts 304 by 372 pixels inside the lower right corner and ends 296 by 228 past it.
    mockDevice.outlineAt = [width - 304, height - 372, width + 296, height + 228];
    // Edge tone shades the sides away from the light: from the lower right those are the top and the left, the two that
    // start on the page.
    rememberSettings({...DEFAULT_SETTINGS, light: 'downRight'});
    await open(id);
    await until(costShown);
    await press('Fill');
    const sent = points(mockDevice.drawn!.groups);
    const right = Math.max(...sent.map(p => p.x));
    const bottom = Math.max(...sent.map(p => p.y));
    // The tone reaches the two edges, give or take a grid cell, and stops there.
    expect(right).toBeGreaterThan(size.width - 40);
    expect(right).toBeLessThanOrEqual(size.width + 8);
    expect(bottom).toBeGreaterThan(size.height - 40);
    expect(bottom).toBeLessThanOrEqual(size.height + 8);
  });

  it('hands the page with that size to the drawing', async () => {
    await open(id);
    await until(costShown);
    await press('Fill');
    expect(mockDevice.drawn!.page).toEqual({filePath: '/a.note', page: 0, size});
  });
});

/** Only the main pages keep room for two lines of messages; the pages behind a row give that room to their rows (TASK-0115). */
it.each([
  ['Shape tone', BUTTON_TONE_FILL, ['Tone', 'Shading']],
  ['Edge tone', BUTTON_EDGE_TONE, ['Tone', 'Shadow']],
] as const)('the band of %s has room for two lines, and of the pages behind its rows for one', async (_name, id, pages) => {
  rememberSettings(DEFAULT_SETTINGS);
  rememberEdgeSettings(DEFAULT_EDGE_SETTINGS);
  const band = () => StyleSheet.flatten(byTestId('status-band')[0].props.style);
  await open(id);
  await until(costShown);
  expect(band().minHeight).toBe(bandHeight(2));
  for (const page of pages) {
    await press(OPEN_PAGE_LABEL + ' ' + page);
    expect(title()).toBe(page);
    // At least one line: no fixed height, so a longer text is not cut off.
    expect([page, band().minHeight, band().height, band().maxHeight]).toEqual([page, bandHeight(1), undefined, undefined]);
    await press('Back');
  }
  expect(band().minHeight).toBe(bandHeight(2));
});
