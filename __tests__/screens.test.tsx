/**
 * The title bar, the message band and the help page (TASK-0092, TASK-0093), on the real screens with the device modules
 * replaced, so a test can hold a read or a fill open. The tone maths is the plugin's own, in JavaScript.
 */
import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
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
  toneLayer: false,
  log: [] as string[],
  progress: null as ((...a: unknown[]) => void) | null,
  awake: null as ((news: {asked: boolean; sleptWhileHeld: boolean}) => void) | null,
  holdPage: null as null | (() => void),
  holdFill: false,
  endFill: null as null | {done: () => void; fail: (e: Error) => void},
  undo: 'works',
};
jest.mock('../src/supernote', () => ({
  closeScreen: () => mockDevice.closes++,
  logLine: (line: string) => mockDevice.log.push(line),
  setProgressListener: (l: ((...a: unknown[]) => void) | null) => {
    mockDevice.progress = l;
  },
  setAwakeListener: (l: typeof mockDevice.awake) => {
    mockDevice.awake = l;
  },
  readCurrentPage: () => {
    mockDevice.pageReads++;
    const page = {filePath: '/a.note', page: 0, size: {width: 1920, height: 2560}};
    return mockDevice.holdPage ? new Promise(resolve => (mockDevice.holdPage = () => resolve(page))) : Promise.resolve(page);
  },
  readLassoOutline: async () => {
    const corners = [
      {x: 400, y: 400},
      {x: 800, y: 400},
      {x: 800, y: 700},
      {x: 400, y: 700},
      {x: 400, y: 400},
    ];
    // A level line: with the light at the right no tone lands beside it.
    const points = mockDevice.level ? corners.slice(0, 2) : mockDevice.gap ? corners.slice(0, 3) : corners;
    return {strokes: [{points, widthPx: 4}], shapesOnly: false, layers: [0], unread: 0};
  },
  readLayers: async () => [
    ...(mockDevice.toneLayer ? [{layerId: 1, name: 'Tone'}] : []),
    {layerId: 0, name: 'Main Layer'},
    {layerId: -1, name: 'Background Layer'},
  ],
  readNativeGrid: async () => {
    throw new Error('no module');
  },
  readNativePictures: async () => {
    throw new Error('no module');
  },
  drawTone: (groups: {lines: unknown[]}[]) => {
    mockDevice.fills++;
    const count = groups.length;
    const report = {requested: count, drawn: count, removed: 0, removeFailed: null, reloaded: true, undo: mockDevice.undo, leftOnLayer: false, error: null, asleepMs: 0, totalMs: 1000, layerName: 'Tone'};
    if (!mockDevice.holdFill) {
      return Promise.resolve(report);
    }
    return new Promise((resolve, reject) => (mockDevice.endFill = {done: () => resolve(report), fail: reject}));
  },
}));

import App from '../App';
import {BUTTON_EDGE_TONE, BUTTON_TONE_FILL} from '../src/buttons';
import {SLEEP_NOTICE} from '../src/plan';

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

let tree: TestRenderer.ReactTestRenderer;
const tick = () =>
  act(async () => {
    await new Promise<void>(resolve => setTimeout(resolve, 5));
  });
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
  helpAsked.times = 0;
  Object.assign(mockDevice, {closes: 0, pageReads: 0, fills: 0, gap: false, level: false, toneLayer: false, log: [], holdPage: null, holdFill: false, endFill: null, undo: 'works'});
});
afterEach(() => act(() => tree.unmount()));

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

  it('after a fill that failed: what went wrong and "Close", until a setting changes the band and the next opening the word', async () => {
    mockDevice.holdFill = true;
    await open(id);
    await until(costShown);
    await press('Fill');
    act(() => mockDevice.endFill!.fail(new Error('The Supernote said no.')));
    await settle();
    expect(title()).toBe(heading);
    expect(bands()).toEqual([['The tone was not drawn. The Supernote said no.']]);
    expect(byLabel('Cancel')).toBeUndefined();
    expect(off('Close')).toBe(false);
    await press('Keep');
    await until(costShown);
    expect(bands()[0][0]).toMatch(/^Found /);
    expect(byLabel('Close')).toBeDefined();
    await press('Close');
    expect(mockDevice.closes).toBe(1);
    act(() => mockPress({id}));
    await settle();
    expect([byLabel('Cancel') !== undefined, byLabel('Close')]).toEqual([true, undefined]);
  });

  it('offers "Close" after a fill that was drawn and left the screen open', async () => {
    mockDevice.undo = 'refused';
    await open(id);
    await until(costShown);
    await press('Fill');
    expect(mockDevice.closes).toBe(0);
    expect(byLabel('Close')).toBeDefined();
    expect(bands()[0][0]).toContain('Drew');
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
    await act(async () => {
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
  }, 30000);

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
  }, 30000);

  it('is not there in Edge tone', async () => {
    await open(BUTTON_EDGE_TONE);
    await until(costShown);
    await until(() => drawn().every(n => n > 0));
    expect(byTestId('sun-patch')).toEqual([]);
  }, 30000);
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
