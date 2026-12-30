import {NativeModules, Vibration} from 'react-native';
import {
  drawnGroups,
  DEFAULT_EDGE_SETTINGS,
  DEFAULT_SETTINGS,
  LEFT_ON_LAYER_SENTENCE,
  MAX_MARKS,
  MAX_CHECKED_RUNS,
  INSERT_PROBE,
  INSERT_PROBE_MIN,
  fillMarks,
  fillProgress,
  layerNotOpenMessage,
  failedText,
  unfinishedText,
  NEARBY_LOST_TEXT,
  penWidthFor,
  type FillStage,
  type ReplaceRule,
  type FillGroup,
  type LayerChoice,
  type OldTone,
} from '../src/plan';
import {readTag} from '../src/tag';
import type {BentLine, OutlineStroke, Region, ToneMark} from '../src/tone';

/**
 * Runs whole fills against a stand-in for the Supernote: a page with layers, an open layer, a selection, a sticker file
 * and an undo list. Calls that work on the note's file empty the undo list, as they do on the device. The stand-in shows
 * what the plugin asks the device to do and in which order, not what the device does with it.
 */
type Pt = {x: number; y: number};
/** A list of a pen stroke, as the stand-in keeps it: what the SDK's accessor reaches. */
class MockList {
  data: any[] = [];
  constructor(data: any[] = []) {
    this.data = data;
  }
  async size() {
    // As the SDK does for an empty list.
    return this.data.length || -1;
  }
  async getRange(start: number, count: number) {
    return this.data.slice(start, start + count);
  }
  /** True when the device refuses to write a list. */
  static refused = false;
  /** How many writes are running, the most that ran at once, and a list whose write is refused. */
  static running = 0;
  static peak = 0;
  static refusedList: ((values: any[]) => boolean) | null = null;
  async setRange(index: number, endIndex: number, values: any[]) {
    MockList.peak = Math.max(MockList.peak, ++MockList.running);
    await null;
    MockList.running--;
    note.calls.push('setRange');
    if (MockList.refused || MockList.refusedList?.(values)) {
      return false;
    }
    this.data.splice(index, endIndex - index + 1, ...values);
    return true;
  }
}
type El = {
  numInPage: number;
  layerNum: number;
  userData: string;
  type?: number;
  /** A shape has a geometry; a pen stroke (type 0) has `stroke` and `thickness`. */
  geometry: {type?: string; points: Pt[]; penColor?: number; penType?: number; penWidth?: number};
  thickness?: number;
  stroke?: {penType?: number; penColor?: number; points: MockList; pressures: MockList; flagDraw: MockList};
  recognizeResult?: Record<string, unknown>;
};
type Box = {left: number; top: number; right: number; bottom: number};

const note = {
  layers: [] as {layerId: number; name: string; isCurrentLayer: boolean; isVisible: boolean}[],
  page: [] as El[],
  sticker: [] as El[],
  stickerPath: '',
  held: null as El[] | null,
  box: null as Box | null,
  /** The page as it was when a lasso took elements, which a delete of that lasso makes an undo step of. */
  lassoBefore: null as El[] | null,
  /** For how many asks getLassoRect goes on giving the box of a selection that was closed, as the device does for up to 0.7 s. */
  linger: 0,
  oldBox: null as Box | null,
  oldAsks: 0,
  /** True when getLassoElements leaves out the page numbers, as it may on the device. */
  plain: false,
  /** What the page held before each step that undo can take back. */
  undo: [] as El[][],
  before: null as El[] | null,
  calls: [] as string[],
  /** Calls that are refused every time, and how many times a call is still to be refused. */
  refuse: [] as string[],
  /** The waits the fill has asked for, added up, and until when the note app is loading after a new layer. */
  now: 0,
  loadingUntil: 0,
  /** True when insertLayer leaves the user's layer open, and when modifyLayers answers success and changes nothing. */
  newLayerStaysShut: false,
  layersStayAsTheyAre: false,
  refuseTimes: {} as Record<string, number>,
  /** How many of the next insertSticker calls the device accepts but drops, as when the note is loading again: no mark, no selection box. */
  dropStickers: 0,
  /** From this call of convertElement2Sticker on (1 is the first), the device refuses it. */
  convertFrom: null as number | null,
  /** The elements each convertElement2Sticker call was given. */
  converted: [] as El[][],
  next: 100,
  /** The page in pixels, and how the tablet is held over it: null is as the page is. */
  size: {width: 1920, height: 2560},
  holding: null as 'upright' | 'sideways' | null,
  /** What getStickerSize does besides being refused (note.refuse): it can throw, or never answer. */
  stickerSizeFails: null as 'throws' | 'never' | null,
  /** True when the device refuses to make a pen stroke, or a shape element. */
  noStrokes: false,
  noShapes: false,
  /** How often an element of each type was asked for. */
  asked: {stroke: 0, shape: 0},
  /** The elements the plugin made, and those it released. */
  made: [] as El[],
  recycled: [] as El[],
  /** True when releasing an element throws. */
  recycleFails: false,
  /** The page numbers of the pen strokes whose points were asked for, once for each time. */
  pointsAsked: [] as number[],
  /** Elements being made, the most at once, how long each waits for its answer, and which request for one is refused. */
  making: 0,
  mostMaking: 0,
  delay: null as ((asked: number) => number) | null,
  refuseStroke: 0,
  /** Elements released by their uuid, as the library's recycleElement releases them. */
  releasedIds: [] as string[],
  /** True when the elements are as the library hands them out: with a uuid and no recycle of their own. */
  plainElements: false,
};
const pathOf = (e: El): Pt[] => e.stroke?.points.data ?? e.geometry.points;
/** An element as the device hands it out: a copy, whose list of points notes that it was asked. */
const handOut = (stored: El): El => {
  // The device's copy has a release of its own, not the one of the element the plugin made.
  const e: El & {recycle?: unknown} = {...stored};
  delete e.recycle;
  if (!e.stroke) {
    return e;
  }
  const points = new MockList(e.stroke.points.data);
  const read = points.getRange.bind(points);
  points.getRange = async (start: number, count: number) => {
    note.pointsAsked.push(e.numInPage);
    return read(start, count);
  };
  return {...e, stroke: {...e.stroke, points}};
};
const openLayerId = () => note.layers.find(l => l.isCurrentLayer)!.layerId;
const boundsOf = (els: El[]): Box => {
  const pts = els.flatMap(pathOf);
  return {left: Math.min(...pts.map(p => p.x)), top: Math.min(...pts.map(p => p.y)), right: Math.max(...pts.map(p => p.x)), bottom: Math.max(...pts.map(p => p.y))};
};
const answer = (name: string, run: () => unknown = () => true) => {
  note.calls.push(name);
  if (note.refuse.includes(name) || (note.refuseTimes[name] ?? 0) > 0) {
    if (note.refuseTimes[name]) {
      note.refuseTimes[name]--;
    }
    return {success: false, error: {code: 1, message: 'refused'}};
  }
  const result = run();
  return result === undefined ? {success: false, error: {code: 904, message: 'no lasso'}} : {success: true, result};
};
const shift = (el: El, dx: number, dy: number): El => {
  const points = pathOf(el).map(p => ({x: p.x + dx, y: p.y + dy}));
  return el.stroke ? {...el, stroke: {...el.stroke, points: new MockList(points)}} : {...el, geometry: {...el.geometry, points}};
};

/** An element with its points moved by `to` and its pen width `times` as wide, as the device does when it shrinks or grows one. */
const scaled = (el: El, to: (p: Pt) => Pt, times: number): El => {
  const points = pathOf(el).map(to);
  if (el.stroke) {
    return {...el, thickness: Math.round(el.thickness! * times), stroke: {...el.stroke, points: new MockList(points)}};
  }
  const {penWidth} = el.geometry;
  return {...el, geometry: {...el.geometry, points, ...(penWidth === undefined ? {} : {penWidth: Math.round(penWidth * times)})}};
};

jest.mock('sn-plugin-lib', () => ({
  PluginManager: {
    hasPermission: async () => 1,
    requestPermission: async () => 1,
    getDeviceType: async () => 5,
    getPluginDirPath: async () => '/plugin',
    closePluginView: async () => undefined,
  },
  PluginNoteAPI: {saveCurrentNote: async () => answer('saveCurrentNote')},
  PluginCommAPI: {
    createElement: async (type: number) => {
      const asked = ++note.asked[type === 0 ? 'stroke' : 'shape'];
      note.mostMaking = Math.max(note.mostMaking, ++note.making);
      for (let i = note.delay?.(asked) ?? 0; i > 0; i--) {
        await null;
      }
      note.making--;
      if (type === 0 ? note.noStrokes || asked === note.refuseStroke : note.noShapes) {
        return {success: false, error: {code: 1, message: 'refused'}};
      }
      const el: any = type === 0 ? {type: 0, stroke: {points: new MockList(), pressures: new MockList(), flagDraw: new MockList()}, recognizeResult: {}} : {};
      el.recycle = async () => {
        note.recycled.push(el);
        if (note.recycleFails) {
          throw new Error('nothing to release');
        }
      };
      note.made.push(el);
      if (note.plainElements) {
        delete el.recycle;
        el.uuid = 'js-' + note.made.length;
      }
      return {success: true, result: el};
    },
    recycleElement: (uuid: string) => {
      note.releasedIds.push(uuid);
    },
    reloadFile: async () =>
      answer('reloadFile', () => {
        note.undo = [];
        return true;
      }),
    convertElement2Sticker: async (p: {elements: El[]; stickerPath: string}) =>
      answer('convertElement2Sticker', () => {
        // An element that was released has lost its lists.
        if (p.elements.some(e => note.recycled.includes(e))) {
          throw new Error('a released element was written');
        }
        if (note.convertFrom !== null && note.calls.filter(c => c === 'convertElement2Sticker').length >= note.convertFrom) {
          return false;
        }
        // As the device does: a sticker whose marks name a layer other than the main one is refused with result false.
        if (p.elements.some(e => e.layerNum !== 0)) {
          return false;
        }
        note.sticker = p.elements;
        note.converted.push(p.elements);
        note.stickerPath = p.stickerPath;
        return true;
      }),
    getStickerSize: (path: string) => {
      if (note.stickerSizeFails === 'never') {
        note.calls.push('getStickerSize');
        return new Promise(() => undefined);
      }
      if (note.stickerSizeFails === 'throws') {
        note.calls.push('getStickerSize');
        return Promise.reject(new Error('native error'));
      }
      return Promise.resolve(
        answer('getStickerSize', () => {
          if (path !== note.stickerPath) {
            return false;
          }
          // The full size, however the tablet is held; on a sideways page it is cut as the box is.
          const b = boundsOf(note.sticker);
          const right = note.size.width > note.size.height ? Math.min(b.right, note.size.height) : b.right;
          return {width: right - b.left + 16, height: b.bottom - b.top + 16};
        }),
      );
    },
    insertSticker: async (path: string) =>
      answer('insertSticker', () => {
        if (path !== note.stickerPath) {
          return false;
        }
        if (note.dropStickers > 0) {
          note.dropStickers--;
          return true;
        }
        // In the middle of the page, on the open layer, whatever layer the elements name. The box is 8 pixels wider than
        // the marks on every side. On a sideways page the device measures as if the page were upright, so the width stops
        // at the short side; the marks stay whole. Marks that all lie right of it are taken as the worst case: no box.
        const {width, height} = note.size;
        const sideways = width > height;
        const measured = Math.min(width, height);
        const b = boundsOf(note.sticker);
        if (sideways && b.left >= measured) {
          return true;
        }
        note.before = note.page;
        const w = (sideways ? Math.min(b.right, measured) : b.right) - b.left + 16;
        const h = b.bottom - b.top + 16;
        // With the tablet held the other way from the page, marks, pen width and box are placed smaller.
        const otherWay = note.holding !== null && (note.holding === 'sideways') !== sideways;
        const share = otherWay ? Math.min(width, height) / Math.max(width, height) : 1;
        const left = width / 2 - (w * share) / 2;
        const top = height / 2 - (h * share) / 2;
        const to = (p: Pt) => ({x: left + (p.x - b.left + 8) * share, y: top + (p.y - b.top + 8) * share});
        note.held = note.sticker.map(e => ({...scaled(e, to, share), layerNum: openLayerId(), numInPage: note.next++}));
        note.page = [...note.page, ...note.held];
        const exact = {left, top, right: left + w * share, bottom: top + h * share};
        // The device reports whole pixels.
        note.box = share === 1 ? exact : {left: Math.round(exact.left), top: Math.round(exact.top), right: Math.round(exact.right), bottom: Math.round(exact.bottom)};
        return true;
      }),
    lassoElements: async (rect: Box) =>
      answer('lassoElements', () => {
        // Everything of the open layer that lies even partly in the rectangle; a pen stroke only when it lies wholly in it.
        const within = (p: Pt) => p.x >= rect.left && p.x <= rect.right && p.y >= rect.top && p.y <= rect.bottom;
        const inside = note.page.filter(e => e.layerNum === openLayerId() && (e.stroke ? pathOf(e).every(within) : pathOf(e).some(within)));
        if (inside.length === 0) {
          return false;
        }
        note.held = inside;
        note.box = boundsOf(inside);
        note.lassoBefore = note.page;
        return true;
      }),
    getLassoElements: async () => answer('getLassoElements', () => (note.held ?? []).map(handOut).map(e => (note.plain ? (({numInPage: _n, ...rest}) => rest)(e) : e))),
    getLassoRect: async () => answer('getLassoRect', () => (note.oldAsks > 0 && note.oldAsks-- ? note.oldBox : note.box) ?? undefined),
    resizeLassoRect: async (to: Box) =>
      answer('resizeLassoRect', () => {
        // The selected marks go where the box goes and take its size, the pen width with it.
        const from = note.box!;
        const sx = (to.right - to.left) / (from.right - from.left);
        const sy = (to.bottom - to.top) / (from.bottom - from.top);
        const same = Math.abs(sx - 1) < 1e-9 && Math.abs(sy - 1) < 1e-9;
        const moved = note.held!.map(e =>
          same ? shift(e, to.left - from.left, to.top - from.top) : scaled(e, p => ({x: to.left + (p.x - from.left) * sx, y: to.top + (p.y - from.top) * sy}), (sx + sy) / 2),
        );
        note.page = note.page.map(e => moved.find(m => m.numInPage === e.numInPage) ?? e);
        note.held = moved;
        note.box = to;
        return true;
      }),
    setLassoBoxState: async () =>
      answer('setLassoBoxState', () => {
        if (!note.held) {
          return undefined;
        }
        if (note.before) {
          note.undo.push(note.before);
        }
        Object.assign(note, {oldBox: note.box, oldAsks: note.linger});
        Object.assign(note, {held: null, box: null, before: null, lassoBefore: null});
        return true;
      }),
    deleteLassoElements: async () =>
      answer('deleteLassoElements', () => {
        const gone = note.held!;
        if (note.lassoBefore) {
          // Taking a lasso's contents away is a step of undo.
          note.undo.push(note.lassoBefore);
        }
        note.page = note.page.filter(e => !gone.some(g => g.numInPage === e.numInPage));
        Object.assign(note, {held: null, box: null, before: null, lassoBefore: null});
        return true;
      }),
  },
  PluginFileAPI: {
    getLayers: async () => answer('getLayers', () => [...note.layers, {layerId: -1, name: 'Background Layer', isCurrentLayer: false, isVisible: true}]),
    modifyLayers: async (_f: string, _p: number, layers: typeof note.layers) =>
      answer('modifyLayers', () => {
        if (layers.some(l => l.layerId < 0)) {
          return false;
        }
        // The note app writes the list it read back over a change sent while it loads after a new layer. It answers success.
        if (note.now >= note.loadingUntil && !note.layersStayAsTheyAre) {
          // Opening another layer is an undo step that shows nothing on the page.
          if (layers.find(l => l.isCurrentLayer)?.layerId !== openLayerId()) {
            note.undo.push(note.page);
          }
          note.layers = layers;
        }
        return true;
      }),
    insertLayer: async (_f: string, _p: number, layer: (typeof note.layers)[0]) =>
      answer('insertLayer', () => {
        // With isCurrentLayer true the new layer is the open one and the others are closed.
        const opens = layer.isCurrentLayer && !note.newLayerStaysShut;
        if (opens) {
          note.undo.push(note.page);
        }
        note.layers = [{...layer, isCurrentLayer: opens}, ...note.layers.map(l => ({...l, isCurrentLayer: opens ? false : l.isCurrentLayer}))];
        note.loadingUntil = note.now + 135;
        return true;
      }),
    getElements: async () => answer('getElements', () => note.page.map(handOut)),
    getElement: async (_f: string, _p: number, num: number) =>
      answer('getElement', () => {
        const found = note.page.find(e => e.numInPage === num);
        return found && handOut(found);
      }),
    getLastElement: async () => answer('getLastElement', () => handOut(note.page[note.page.length - 1])),
    insertElements: async (_f: string, _p: number, els: El[]) =>
      answer('insertElements', () => {
        if (els.some(e => note.recycled.includes(e))) {
          throw new Error('a released element was written');
        }
        note.undo = [];
        note.page = [...note.page, ...els.map(e => ({...e, numInPage: note.next++}))];
        return true;
      }),
    deleteElements: async (_f: string, _p: number, nums: number[]) =>
      answer('deleteElements', () => {
        note.undo = [];
        note.page = note.page.filter(e => !nums.includes(e.numInPage));
        return true;
      }),
  },
}));

import {KOTLIN_GROUP, LAYER_LOAD_MS, NATIVE_VERSION, STICKER_SIZE_WAIT_MS, drawTone, forgetKotlinFill, setProgressListener} from '../src/supernote';

/**
 * A timer of the plugin's, run at once. The one that gives up on the sticker's size waits for every answer that is on
 * its way first, so it only wins when the device never answers.
 */
const atOnce = (fn: () => void, ms?: number) => {
  if (ms === STICKER_SIZE_WAIT_MS) {
    setImmediate(fn);
  } else {
    Promise.resolve().then(fn);
  }
  return 0;
};

const FILE = {filePath: '/note/test.note', page: 0};
const MAIN = 0;
const TONE = 1;
const line = (x1: number, y1: number, x2: number, y2: number): ToneMark => ({a: {x: x1, y: y1}, b: {x: x2, y: y2}, widthPx: 3});
const group = (lines: (ToneMark | BentLine)[], penColor = 0, part: FillGroup['part'] = 'shape'): FillGroup => ({lines, penColor, part});
const some = (n: number): ToneMark[] => Array.from({length: n}, (_, i) => line(100 + (i % 100) * 10, 100 + Math.floor(i / 100) * 10, 105 + (i % 100) * 10, 140 + Math.floor(i / 100) * 10));
const bent: BentLine = {points: [{x: 200, y: 200}, {x: 300, y: 260}, {x: 380, y: 200}], closed: false, widthPx: 3};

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
/** The area of an outline, which Replace looks for old tone in. */
function regionOf(outline: OutlineStroke[]): Region {
  const made = fillMarks('fill', outline, {width: 1404, height: 1872}, DEFAULT_SETTINGS, DEFAULT_EDGE_SETTINGS);
  if (made.kind !== 'fill' || !made.found.ok) {
    throw new Error('no area');
  }
  return made.found.region;
}
const REGION = regionOf(SQUARE);

const stroke = (numInPage: number, layerNum: number): El => ({numInPage, layerNum, userData: '', geometry: {points: [{x: 400, y: 600}, {x: 450, y: 650}]}});
const draw = (groups: FillGroup[], opts: {layer?: LayerChoice; oldTone?: OldTone} = {}) =>
  drawTone(groups, FILE, {
    layer: opts.layer ?? {kind: 'existing', layerId: TONE},
    oldTone: opts.oldTone ?? 'keep',
    region: REGION,
    outlineLayers: [MAIN],
  });
const tagged = () => note.page.filter(e => readTag(e.userData));
/** Every line of the device log so far. */
const deviceLog = () => jest.mocked(console.log).mock.calls.map(c => String(c[0]));
/** The line a fill ends with when it did not stop with an error: what it came to. */
const endLine = () => deviceLog().filter(l => /^TFTIME fill: \d+ of \d+ marks on /.test(l)).pop()!;
const undoOnce = () => {
  note.page = note.undo.pop()!;
};
/** The calls that work on the note's file, which the sticker way never makes. */
const FILE_CALLS = ['insertElements', 'reloadFile', 'deleteElements', 'deletePageElements', 'insertPageElements', 'batchUpdatePageElements'];
const fileCalls = () => note.calls.filter(c => FILE_CALLS.includes(c));
const marksOf = (els: El[]) => els.map(pathOf);

/** The stand-in as each test finds it: two layers, the user's on top, and one stroke of theirs. */
function resetNote() {
  Object.assign(note, {
    linger: 0,
    oldBox: null,
    oldAsks: 0,
    layers: [
      {layerId: TONE, name: 'Tone', isCurrentLayer: false, isVisible: true},
      {layerId: MAIN, name: 'Main Layer', isCurrentLayer: true, isVisible: true},
    ],
    page: [stroke(1, MAIN)],
    sticker: [],
    stickerPath: '',
    undo: [[]],
    held: null,
    box: null,
    lassoBefore: null,
    plain: false,
    before: null,
    calls: [],
    refuse: [],
    now: 0,
    loadingUntil: 0,
    newLayerStaysShut: false,
    layersStayAsTheyAre: false,
    refuseTimes: {},
    dropStickers: 0,
    converted: [],
    convertFrom: null,
    next: 100,
    size: {width: 1920, height: 2560},
    holding: null,
    stickerSizeFails: null,
    pointsAsked: [],
    noStrokes: false,
    noShapes: false,
    asked: {stroke: 0, shape: 0},
    made: [],
    recycled: [],
    recycleFails: false,
    making: 0,
    mostMaking: 0,
    delay: null,
    refuseStroke: 0,
    releasedIds: [],
    plainElements: false,
  });
  MockList.refused = false;
  MockList.refusedList = null;
  MockList.running = 0;
  MockList.peak = 0;
  forgetKotlinFill();
  delete NativeModules.ToneFillGrid;
}

/** Old tone drawn as a pen stroke, with the pen, colour, width and tag a copy needs. */
const penMark = (numInPage: number, from: number, to: number = from + 50, userData = 'tf1|abc123|shape'): El => ({
  numInPage,
  layerNum: TONE,
  userData,
  type: 0,
  geometry: undefined as never,
  thickness: 300,
  stroke: {
    penType: 10,
    penColor: 157,
    points: new MockList([{x: from, y: from}, {x: to, y: to}]),
    pressures: new MockList([1500, 1500]),
    flagDraw: new MockList([true, true]),
  },
});

describe('a fill on the Supernote', () => {
  let cancel: jest.SpyInstance;
  beforeEach(() => {
    jest.spyOn(console, 'log').mockImplementation(() => undefined);
    jest.spyOn(Vibration, 'vibrate').mockImplementation(() => undefined);
    cancel = jest.spyOn(Vibration, 'cancel').mockImplementation(() => undefined);
    cancel.mockClear();
    // The waits for the sticker's box and for the undo step end at once.
    jest.spyOn(global, 'setTimeout').mockImplementation(((fn: () => void, ms?: number) => {
      // The wait for the note to load after a change of layer is the only one of this length.
      if (ms === LAYER_LOAD_MS) {
        note.calls.push('wait for the note to load');
      }
      note.now += ms === STICKER_SIZE_WAIT_MS ? 0 : (ms ?? 0);
      return atOnce(fn, ms);
    }) as never);
    resetNote();
  });
  afterEach(() => jest.restoreAllMocks());

  it('takes two taps on undo, and the stroke before it can still be undone', async () => {
    const lines = some(40);
    const report = await draw([group(lines)]);
    expect(report).toMatchObject({requested: 40, drawn: 40, undo: 'works', leftOnLayer: false, reloaded: true, error: null});
    expect(tagged()).toHaveLength(40);
    expect(marksOf(tagged())).toEqual(lines.map(l => [l.a, l.b]));
    // Opening the tone's layer, the sticker and opening the user's layer are a step each.
    expect(note.undo).toHaveLength(4);
    undoOnce();
    expect(tagged()).toHaveLength(40);
    undoOnce();
    expect(note.page).toEqual([stroke(1, MAIN)]);
    undoOnce();
    undoOnce();
    expect(note.page).toEqual([]);
  });

  it('is one tap on undo when the tone goes on the layer that is open', async () => {
    await draw([group(some(4))], {layer: {kind: 'existing', layerId: MAIN}});
    expect(note.undo).toHaveLength(2);
    undoOnce();
    expect(note.page).toEqual([stroke(1, MAIN)]);
  });

  it('calls none of the calls that work on the note\'s file, and never reloads', async () => {
    await draw([group(some(40))]);
    expect(fileCalls()).toEqual([]);
    expect(note.calls.filter(c => c === 'convertElement2Sticker')).toHaveLength(1);
    expect(note.calls.filter(c => c === 'insertSticker')).toHaveLength(1);
    expect(note.stickerPath).toBe('/plugin/tone-js.sticker');
  });

  it('puts the marks on the chosen layer and opens the user\'s layer again', async () => {
    const report = await draw([group(some(10))]);
    expect(tagged().every(e => e.layerNum === TONE)).toBe(true);
    expect(openLayerId()).toBe(MAIN);
    expect(report.leftOnLayer).toBe(false);
    expect(note.calls.filter(c => c === 'modifyLayers')).toHaveLength(2);
  });

  it('does not wait when the tone goes on the layer that is already open', async () => {
    await draw([group(some(6))], {layer: {kind: 'existing', layerId: MAIN}});
    expect(note.calls).not.toContain('wait for the note to load');
  });

  it('sends the sticker once more when no selection box comes for the first, and keeps undo', async () => {
    note.dropStickers = 1;
    const lines = some(6);
    const report = await draw([group(lines)]);
    expect(report).toMatchObject({undo: 'works', drawn: 6, leftOnLayer: false});
    expect(note.calls.filter(c => c === 'insertSticker')).toHaveLength(2);
    expect(note.calls).not.toContain('deleteLassoElements');
    expect(marksOf(tagged())).toEqual(lines.map(l => [l.a, l.b]));
    expect(note.undo).toHaveLength(4);
  });

  it('sends the sticker only once when its selection box comes', async () => {
    await draw([group(some(6))]);
    expect(note.calls.filter(c => c === 'insertSticker')).toHaveLength(1);
  });

  it('ends as before when neither of two stickers gets a selection box', async () => {
    note.dropStickers = 2;
    const report = await draw([group(some(6))]);
    expect(note.calls.filter(c => c === 'insertSticker')).toHaveLength(2);
    expect(report.undo).toBe('lost');
    expect(note.calls).toContain('deleteLassoElements');
  });

  it('names the main layer on every mark it hands to convertElement2Sticker, though the tone goes on another layer', async () => {
    const report = await draw([group(some(10))]);
    expect(report.undo).toBe('works');
    expect(note.converted).toHaveLength(1);
    expect(note.converted[0].length).toBeGreaterThan(0);
    expect(note.converted[0].every(e => e.layerNum === 0)).toBe(true);
    expect(tagged().every(e => e.layerNum === TONE)).toBe(true);
  });

  it('names the tone\'s layer on the marks it inserts the old way when the sticker is refused', async () => {
    note.refuse = ['insertSticker'];
    const report = await draw([group(some(10))]);
    expect(report.undo).toBe('refused');
    const inserted = note.page.filter(e => e.numInPage >= 100);
    expect(inserted.length).toBeGreaterThan(0);
    expect(inserted.every(e => e.layerNum === TONE)).toBe(true);
  });

  it('makes a new layer first, and changes no layer when the tone goes on the open one', async () => {
    note.layers = [{layerId: MAIN, name: 'Main Layer', isCurrentLayer: true, isVisible: true}];
    const made = await draw([group(some(10))], {layer: {kind: 'new', name: 'Tone'}});
    expect(made).toMatchObject({undo: 'works', layerCreated: true});
    expect(note.layers.map(l => l.layerId)).toEqual([1, MAIN]);
    expect(openLayerId()).toBe(MAIN);
    expect(tagged().every(e => e.layerNum === 1)).toBe(true);
    note.calls = [];
    const onMain = await draw([group(some(10))], {layer: {kind: 'existing', layerId: MAIN}});
    expect(onMain.undo).toBe('works');
    expect(note.calls).not.toContain('modifyLayers');
  });

  describe('a fill that makes its layer (TASK-0100)', () => {
    const newLayer = () => draw([group(some(10))], {layer: {kind: 'new', name: 'Tone'}});
    const count = (name: string) => note.calls.filter(c => c === name).length;
    beforeEach(() => {
      note.layers = [{layerId: MAIN, name: 'Main Layer', isCurrentLayer: true, isVisible: true}];
    });
    /** The user is on Main Layer again, and the call that opened it came after the wait for the note to load. */
    const backOnMain = () => {
      expect(openLayerId()).toBe(MAIN);
      expect(note.calls.lastIndexOf('modifyLayers')).toBeGreaterThan(note.calls.indexOf('wait for the note to load'));
    };

    it('puts the marks on the new layer, opened by insertLayer itself', async () => {
      const report = await newLayer();
      expect(report).toMatchObject({undo: 'works', drawn: 10, layerCreated: true, leftOnLayer: false});
      expect(tagged()).toHaveLength(10);
      expect(tagged().every(e => e.layerNum === 1)).toBe(true);
      const at = (name: string) => note.calls.indexOf(name);
      // No modifyLayers until the sticker is placed: only the one that gives the user's layer back.
      expect(count('modifyLayers')).toBe(1);
      expect(at('modifyLayers')).toBeGreaterThan(at('insertSticker'));
      expect(at('insertLayer')).toBeLessThan(at('wait for the note to load'));
      expect(at('wait for the note to load')).toBeLessThan(note.calls.lastIndexOf('getLayers'));
      expect(note.calls.lastIndexOf('getLayers')).toBeLessThan(at('insertSticker'));
      backOnMain();
    });

    it('makes the same calls as before on a layer the page already has', async () => {
      note.layers = [
        {layerId: TONE, name: 'Tone', isCurrentLayer: false, isVisible: true},
        {layerId: MAIN, name: 'Main Layer', isCurrentLayer: true, isVisible: true},
      ];
      await draw([group(some(10))]);
      expect(count('insertLayer')).toBe(0);
      expect(count('getLayers')).toBe(1);
      expect(count('modifyLayers')).toBe(2);
      expect(count('wait for the note to load')).toBe(1);
    });

    it('opens the new layer with modifyLayers when insertLayer did not', async () => {
      note.newLayerStaysShut = true;
      const report = await newLayer();
      expect(report).toMatchObject({undo: 'works', drawn: 10, leftOnLayer: false});
      expect(tagged().every(e => e.layerNum === 1)).toBe(true);
      expect(count('modifyLayers')).toBe(2);
      expect(count('wait for the note to load')).toBe(2);
      backOnMain();
    });

    it.each(['refused', 'answered and not done'])('draws nothing and says so when the layer does not open (modifyLayers %s)', async how => {
      note.newLayerStaysShut = true;
      note.layersStayAsTheyAre = how !== 'refused';
      note.refuse = how === 'refused' ? ['modifyLayers'] : [];
      const thrown = await newLayer().catch((e: unknown) => e);
      // A sentence for the user, so the dialog shows it as it is (TASK-0120).
      expect(failedText(thrown)).toBe(layerNotOpenMessage('Tone'));
      expect(note.calls).not.toContain('insertSticker');
      expect(note.calls).not.toContain('insertElements');
      expect(note.page).toEqual([stroke(1, MAIN)]);
      expect(openLayerId()).toBe(MAIN);
    });

    it('gives the user their layer back when no stroke can be made', async () => {
      note.noStrokes = true;
      note.noShapes = true;
      await expect(newLayer()).rejects.toThrow();
      expect(note.page).toEqual([stroke(1, MAIN)]);
      backOnMain();
    });

    it('says the new layer is still the open one when it cannot open the user\'s layer after an error', async () => {
      note.noStrokes = true;
      note.noShapes = true;
      note.refuse = ['modifyLayers'];
      await expect(newLayer()).rejects.toThrow(LEFT_ON_LAYER_SENTENCE);
    });

    it('gives the user their layer back when the sticker is refused and the marks go in the old way', async () => {
      note.refuse = ['insertSticker'];
      const report = await newLayer();
      expect(report).toMatchObject({undo: 'refused', drawn: 10, leftOnLayer: false});
      expect(tagged().every(e => e.layerNum === 1)).toBe(true);
      backOnMain();
    });

    it('gives the user their layer back when the note\'s file refuses the marks too', async () => {
      note.refuse = ['insertSticker', 'insertElements'];
      const report = await newLayer();
      expect(report).toMatchObject({drawn: 0, leftOnLayer: false});
      backOnMain();
    });
  });

  it('keeps the background first, then the marks, in their colours, with the tag of the fill', async () => {
    const report = await draw([group(some(5), 0, 'background'), group(some(3), 157, 'shape')]);
    expect(report.undo).toBe('works');
    const given = note.converted[0];
    expect(given).toHaveLength(8);
    expect(given.map(e => readTag(e.userData)?.part)).toEqual([...Array(5).fill('background'), ...Array(3).fill('shape')]);
    expect(new Set(given.map(e => readTag(e.userData)?.fillId)).size).toBe(1);
  });

  it('closes a selection of the user\'s that is still open before the sticker goes in, and leaves their stroke alone', async () => {
    note.held = [stroke(1, MAIN)];
    note.box = {left: 390, top: 590, right: 460, bottom: 660};
    const lines = some(6);
    await draw([group(lines)]);
    expect(note.calls.indexOf('setLassoBoxState')).toBeLessThan(note.calls.indexOf('insertSticker'));
    expect(note.page).toContainEqual(stroke(1, MAIN));
    expect(marksOf(tagged())).toEqual(lines.map(l => [l.a, l.b]));
  });

  it('saves the note between placing the marks and giving the user\'s layer back', async () => {
    await draw([group(some(6))]);
    const {calls} = note;
    expect(calls.lastIndexOf('saveCurrentNote')).toBeGreaterThan(calls.lastIndexOf('insertSticker'));
    expect(calls.lastIndexOf('modifyLayers')).toBeGreaterThan(calls.lastIndexOf('saveCurrentNote'));
  });

  it('takes a fill of 3000 marks as one sticker', async () => {
    const report = await draw([group(some(MAX_MARKS))]);
    expect(report).toMatchObject({requested: MAX_MARKS, drawn: MAX_MARKS, undo: 'works'});
    expect(note.converted).toHaveLength(1);
    expect(note.converted[0]).toHaveLength(MAX_MARKS);
    expect(tagged()).toHaveLength(MAX_MARKS);
    expect(note.undo).toHaveLength(4);
    expect(fileCalls()).toEqual([]);
  });

  it('holds the tablet awake and gives the hold back, by sticker and by file', async () => {
    await draw([group(some(10))]);
    expect(cancel).toHaveBeenCalledTimes(1);
    note.refuse = ['insertSticker'];
    await draw([group(some(10))]);
    expect(cancel).toHaveBeenCalledTimes(2);
  });

  it.each(['convertElement2Sticker', 'modifyLayers', 'insertSticker', 'resizeLassoRect'])(
    'draws the old way when %s is refused, once, and logs why undo is lost',
    async name => {
      note.refuse = [name];
      const lines = some(12);
      const report = await draw([group(lines)]);
      expect(report).toMatchObject({requested: 12, drawn: 12, undo: 'refused', reloaded: true, leftOnLayer: false});
      expect(tagged()).toHaveLength(12);
      expect(marksOf(tagged())).toEqual(lines.map(l => [l.a, l.b]));
      expect(tagged().every(e => e.layerNum === TONE)).toBe(true);
      expect(note.calls).toContain('insertElements');
      expect(note.calls).toContain('reloadFile');
      expect(openLayerId()).toBe(MAIN);
      expect(endLine()).toContain('undo refused (' + name);
    },
  );

  it('draws the old way when the plugin has no folder of its own', async () => {
    const lib = jest.requireMock('sn-plugin-lib');
    jest.spyOn(lib.PluginManager, 'getPluginDirPath').mockResolvedValue(null);
    const report = await draw([group(some(5))]);
    expect(report).toMatchObject({undo: 'refused', drawn: 5});
    expect(note.calls).not.toContain('convertElement2Sticker');
    expect(tagged()).toHaveLength(5);
  });

  it('takes a sticker away again when it cannot be placed, then draws the old way, with no mark twice', async () => {
    note.refuse = ['resizeLassoRect'];
    const report = await draw([group(some(7))]);
    expect(note.calls).toContain('deleteLassoElements');
    expect(report.undo).toBe('refused');
    expect(tagged()).toHaveLength(7);
  });

  it('says the marks may be in the wrong place when the sticker can be neither placed nor taken away', async () => {
    note.refuse = ['resizeLassoRect', 'deleteLassoElements'];
    const report = await draw([group(some(7))]);
    expect(report.undo).toBe('lost');
    expect(note.calls).not.toContain('insertElements');
    expect(openLayerId()).toBe(MAIN);
    expect(endLine()).toContain('undo lost (resizeLassoRect');
    expect(endLine()).toContain('and it could not be taken away)');
  });

  it('says so when the user\'s layer cannot be opened again', async () => {
    note.refuseTimes = {};
    const lib = jest.requireMock('sn-plugin-lib');
    const real = lib.PluginFileAPI.modifyLayers;
    let n = 0;
    jest.spyOn(lib.PluginFileAPI, 'modifyLayers').mockImplementation((...args: unknown[]) => {
      n++;
      if (n === 2) {
        note.calls.push('modifyLayers');
        return Promise.resolve({success: false, error: {code: 1, message: 'refused'}});
      }
      return real(...args);
    });
    const report = await draw([group(some(4))]);
    expect(report).toMatchObject({undo: 'works', leftOnLayer: true});
    expect(endLine()).toContain(', left on the tone layer');
    expect(deviceLog()).toContain('TFTIME fill: modifyLayers, open 0 refused: refused (code 1)');
  });

  it('tries bent lines as straight pieces when the sticker is refused, before the old way', async () => {
    note.noStrokes = true;
    note.refuseTimes = {convertElement2Sticker: 1};
    const report = await draw([group([bent, ...some(3)])]);
    expect(note.converted).toHaveLength(1);
    // Two pieces for the bent line and the three straight lines.
    expect(note.converted[0]).toHaveLength(5);
    expect(note.converted[0].every(e => (e.geometry as {type: string}).type === 'straightLine')).toBe(true);
    expect(report).toMatchObject({undo: 'works', requested: 5, drawn: 5});
    expect(fileCalls()).toEqual([]);
  });

  it('tries pieces when insertSticker refuses a sticker with polygons', async () => {
    note.noStrokes = true;
    note.refuseTimes = {insertSticker: 1};
    const report = await draw([group([bent])]);
    expect(note.calls.filter(c => c === 'convertElement2Sticker')).toHaveLength(2);
    expect(report.undo).toBe('works');
    expect(note.converted[0][0].geometry.type).toBe('GEO_polygon');
    expect(note.converted[1].every(e => e.geometry.type === 'straightLine')).toBe(true);
  });

  it('keeps a polygon a polygon in the sticker when the device takes it', async () => {
    note.noStrokes = true;
    const report = await draw([group([bent])]);
    expect(report).toMatchObject({undo: 'works', requested: 1});
    expect(note.converted[0][0].geometry.type).toBe('GEO_polygon');
  });

  it('goes the old way after pieces are refused too', async () => {
    note.noStrokes = true;
    note.refuse = ['convertElement2Sticker'];
    const report = await draw([group([bent])]);
    expect(note.calls.filter(c => c === 'convertElement2Sticker')).toHaveLength(2);
    expect(report.undo).toBe('refused');
    expect(tagged()).toHaveLength(1);
  });

  /** Old tone as the plugin draws it: a tagged straight line inside the area, on the tone layer. */
  const oldMark = (numInPage: number, at: number, userData = 'tf1|abc123|shape'): El => ({
    numInPage,
    layerNum: TONE,
    userData,
    type: 700,
    geometry: {type: 'straightLine', points: [{x: at, y: at}, {x: at + 50, y: at + 50}]},
  });
  /** A stroke of the user's, handwriting, on the tone layer and inside the area. */
  const userStroke = (numInPage: number): El => ({numInPage, layerNum: TONE, userData: '', type: 0, geometry: {points: [{x: 150, y: 300}, {x: 180, y: 320}]}});

  it('with Replace, takes the old tone away with a lasso, so three taps on undo bring it back', async () => {
    note.page = [stroke(1, MAIN), oldMark(7, 200), oldMark(8, 220)];
    const lines = some(5);
    const report = await draw([group(lines)], {oldTone: 'replace'});
    expect(report).toMatchObject({undo: 'works', removed: 2, removeFailed: null, drawn: 5, reloaded: true});
    expect(fileCalls()).toEqual([]);
    expect(marksOf(tagged())).toEqual(lines.map(l => [l.a, l.b]));
    const at = (name: string) => note.calls.indexOf(name);
    // The lasso first, to look at the old tone, then the sticker file, then the delete, then the sticker.
    expect(at('lassoElements')).toBeLessThan(at('convertElement2Sticker'));
    expect(at('convertElement2Sticker')).toBeLessThan(at('deleteLassoElements'));
    expect(at('deleteLassoElements')).toBeLessThan(at('insertSticker'));
    expect(note.undo).toHaveLength(5);
    // The first tap only changes the open layer. The second takes the new tone away, the third brings the old one back.
    undoOnce();
    undoOnce();
    expect(note.page.map(e => e.numInPage)).toEqual([1]);
    undoOnce();
    expect(note.page.map(e => e.numInPage)).toEqual([1, 7, 8]);
    expect(openLayerId()).toBe(MAIN);
  });

  it('waits for the note to load after opening the tone\'s layer, before the lasso and the sticker, and not when it gives the layer back', async () => {
    note.page = [stroke(1, MAIN), oldMark(7, 200), oldMark(8, 220)];
    const lines = jest.spyOn(console, 'log');
    await draw([group(some(6))], {oldTone: 'replace'});
    const {calls} = note;
    const opened = calls.indexOf('modifyLayers');
    expect(calls.filter(c => c === 'wait for the note to load')).toHaveLength(1);
    expect(calls.indexOf('wait for the note to load')).toBeGreaterThan(opened);
    expect(calls.indexOf('wait for the note to load')).toBeLessThan(calls.indexOf('lassoElements'));
    expect(calls.indexOf('wait for the note to load')).toBeLessThan(calls.indexOf('insertSticker'));
    expect(calls.lastIndexOf('wait for the note to load')).toBeLessThan(calls.lastIndexOf('modifyLayers'));
    expect(lines.mock.calls.some(c => String(c[0]).includes('layer: opened 1, waiting 1000 ms for the note to load'))).toBe(true);
  });

  it('takes old tone of 1.0.0, tagged tone-fill, and one that gives no page numbers, with the lasso too', async () => {
    note.plain = true;
    note.page = [oldMark(7, 200, 'tone-fill'), oldMark(8, 220)];
    const report = await draw([group(some(3))], {oldTone: 'replace'});
    expect(report).toMatchObject({undo: 'works', removed: 2});
    expect(note.calls).toContain('deleteLassoElements');
    expect(note.page.some(e => e.numInPage === 7 || e.numInPage === 8)).toBe(false);
  });

  it('with a stroke of the user\'s inside the area on the tone layer, keeps it and draws the old way', async () => {
    note.page = [stroke(1, MAIN), oldMark(7, 200), userStroke(9)];
    const report = await draw([group(some(5))], {oldTone: 'replace'});
    expect(report).toMatchObject({undo: 'refused', removed: 1, drawn: 5});
    // The lasso held a stroke that is not old tone, so it deleted nothing and left no selection.
    expect(note.calls).toContain('lassoElements');
    expect(note.calls).not.toContain('deleteLassoElements');
    expect(note.held).toBeNull();
    expect(note.page.some(e => e.numInPage === 9)).toBe(true);
    expect(note.page.some(e => e.numInPage === 7)).toBe(false);
    expect(note.page.some(e => e.numInPage === 1)).toBe(true);
    expect(tagged()).toHaveLength(5);
  });

  /** A mark of a neighbouring fill that reaches into the area's rectangle, with the pen, colour and width a copy needs. */
  const neighbourMark = (numInPage: number, userData = 'tf1|zzzzzz|shape'): El => ({
    numInPage,
    layerNum: TONE,
    userData,
    type: 700,
    geometry: {type: 'straightLine', points: [{x: 395, y: 395}, {x: 900, y: 900}], penColor: 157, penType: 10, penWidth: 300},
  });

  it('with a neighbouring fill\'s mark in the rectangle, takes it with the old tone, puts a copy in the sticker, and three taps on undo bring the page back', async () => {
    const before = [stroke(1, MAIN), oldMark(7, 200), oldMark(8, 220), neighbourMark(6)];
    note.page = before;
    const lines = some(5);
    const report = await draw([group(lines)], {oldTone: 'replace'});
    expect(report).toMatchObject({undo: 'works', removed: 2, removeFailed: null, drawn: 5, reloaded: true});
    expect(fileCalls()).toEqual([]);
    // The sticker held the five new marks and the copy, every one on the main layer, the copy with the neighbour's own tag and look.
    expect(note.converted.at(-1)).toHaveLength(6);
    expect(note.converted.at(-1)!.every(e => e.layerNum === 0)).toBe(true);
    const copyGiven = note.converted.at(-1)![5];
    expect(copyGiven).toMatchObject({userData: 'tf1|zzzzzz|shape', geometry: {type: 'straightLine', penColor: 157, penType: 10, penWidth: 300}});
    expect(copyGiven.geometry.points).toEqual([{x: 395, y: 395}, {x: 900, y: 900}]);
    // The neighbour's mark is on the page again, in its place, with its tag, on the tone layer; the originals are gone.
    const copies = note.page.filter(e => e.userData === 'tf1|zzzzzz|shape');
    expect(copies).toHaveLength(1);
    expect(copies[0].numInPage).not.toBe(6);
    expect(copies[0].layerNum).toBe(TONE);
    expect(copies[0].geometry.points).toEqual([{x: 395, y: 395}, {x: 900, y: 900}]);
    expect(note.page.some(e => e.numInPage === 7 || e.numInPage === 8)).toBe(false);
    expect(tagged()).toHaveLength(5 + 1);
    const at = (name: string) => note.calls.indexOf(name);
    expect(at('lassoElements')).toBeLessThan(at('deleteLassoElements'));
    // The sticker file is written once, with the copy, before the delete.
    expect(note.calls.filter(c => c === 'convertElement2Sticker')).toHaveLength(1);
    expect(note.calls.lastIndexOf('convertElement2Sticker')).toBeLessThan(at('deleteLassoElements'));
    expect(note.undo).toHaveLength(5);
    // The first tap only changes the open layer. The second takes the new tone away, the third brings the old one back.
    undoOnce();
    undoOnce();
    expect(note.page.map(e => e.numInPage)).toEqual([1]);
    undoOnce();
    expect(note.page).toEqual(before);
    expect(note.held).toBeNull();
  });

  it('says in the device log how many nearby marks went back in the sticker', async () => {
    const log = console.log as jest.Mock;
    note.page = [oldMark(7, 200), oldMark(8, 220), neighbourMark(6)];
    await draw([group(some(3))], {oldTone: 'replace'});
    const lines = log.mock.calls.map(c => String(c[0]));
    expect(lines).toContain('TFTIME replace: from the lasso, 3 items held, 3 tagged, 2 to remove, 1 nearby (rule all)');
    expect(lines.some(l => /2 old marks taken away with a lasso, so undo can bring them back; 1 mark of nearby tone went with them/.test(l))).toBe(true);
  });

  it('with a neighbouring mark that cannot be copied, deletes nothing and draws the old way', async () => {
    const bare = {...neighbourMark(6), geometry: {type: 'straightLine', points: [{x: 395, y: 395}, {x: 900, y: 900}]}};
    note.page = [oldMark(7, 200), bare];
    const report = await draw([group(some(4))], {oldTone: 'replace'});
    expect(report).toMatchObject({undo: 'refused', removed: 1});
    expect(note.calls).not.toContain('deleteLassoElements');
    expect(note.page.some(e => e.numInPage === 6)).toBe(true);
    expect(note.page.some(e => e.numInPage === 7)).toBe(false);
  });

  it('with a neighbour\'s mark and a stroke of the user\'s in the rectangle, deletes nothing and draws the old way', async () => {
    note.page = [oldMark(7, 200), neighbourMark(6), userStroke(9)];
    const report = await draw([group(some(4))], {oldTone: 'replace'});
    expect(report).toMatchObject({undo: 'refused', removed: 1});
    expect(note.calls).not.toContain('deleteLassoElements');
    expect(note.page.some(e => e.numInPage === 6 || e.numInPage === 9)).toBe(true);
  });

  it('deletes nothing when the sticker with the nearby marks cannot be written', async () => {
    note.convertFrom = 1;
    note.page = [oldMark(7, 200), neighbourMark(6)];
    const report = await draw([group(some(4))], {oldTone: 'replace'});
    expect(report).toMatchObject({undo: 'refused', removed: 1, drawn: 4});
    expect(note.calls).not.toContain('deleteLassoElements');
    expect(note.held).toBeNull();
    // The neighbour's own mark stayed where it was, and no copy was made.
    expect(note.page.filter(e => e.userData === 'tf1|zzzzzz|shape').map(e => e.numInPage)).toEqual([6]);
  });

  it('puts the nearby marks back through the file when the sticker is refused after the lasso took them', async () => {
    note.refuse = ['insertSticker'];
    note.page = [oldMark(7, 200), neighbourMark(6)];
    const report = await draw([group(some(4))], {oldTone: 'replace'});
    expect(report).toMatchObject({undo: 'refused', removed: 1, removeFailed: null, drawn: 4});
    expect(note.calls).toContain('deleteLassoElements');
    const copies = note.page.filter(e => e.userData === 'tf1|zzzzzz|shape');
    expect(copies).toHaveLength(1);
    expect(copies[0].layerNum).toBe(TONE);
    expect(copies[0].geometry.points).toEqual([{x: 395, y: 395}, {x: 900, y: 900}]);
    expect(note.page.some(e => e.numInPage === 7)).toBe(false);
    expect(tagged()).toHaveLength(4 + 1);
  });

  /** A pen stroke of the user's on the tone layer: the same kind of element as a tone stroke, with no tag. */
  const written = (numInPage: number, from: number, to: number): El => penMark(numInPage, from, to, '');

  it.each([
    ['by lasso, with handwriting that reaches out of the rectangle', 900, 'works'],
    ['through the file, with handwriting inside the rectangle', 320, 'refused'],
  ])('with Replace, takes straight-line and pen-stroke tone and leaves the handwriting, %s', async (_name, end, undo) => {
    note.page = [stroke(1, MAIN), oldMark(7, 200), penMark(8, 220), written(9, 300, end)];
    const report = await draw([group(some(3))], {oldTone: 'replace'});
    expect(report).toMatchObject({undo, removed: 2, removeFailed: null, drawn: 3});
    expect(note.page.some(e => e.numInPage === 7 || e.numInPage === 8)).toBe(false);
    expect(note.page.some(e => e.numInPage === 9)).toBe(true);
    // No points of the handwriting are asked for. Through the file, the tone's are read twice: from the lasso, then from the page.
    expect(note.pointsAsked).toEqual(undo === 'works' ? [8] : [8, 8]);
  });

  it('with a neighbour\'s pen stroke in the lasso, puts it back as a pen stroke, and three taps on undo bring the page back', async () => {
    // A triangle: the lasso's rectangle also holds the far corner, which is no part of the area.
    const triangle: OutlineStroke[] = [{points: [{x: 100, y: 100}, {x: 400, y: 100}, {x: 100, y: 400}, {x: 100, y: 100}], widthPx: 3}];
    const neighbour = penMark(6, 370, 395, 'tf1|zzzzzz|shape');
    neighbour.stroke!.points.data = [{x: 370, y: 375}, {x: 385, y: 390}, {x: 395, y: 395}];
    const before = [stroke(1, MAIN), penMark(7, 120), oldMark(8, 150), neighbour, written(9, 300, 900)];
    note.page = before;
    const log = console.log as jest.Mock;
    const report = await drawTone([group(some(3))], FILE, {layer: {kind: 'existing', layerId: TONE}, oldTone: 'replace', region: regionOf(triangle), outlineLayers: [MAIN]});
    expect(report).toMatchObject({undo: 'works', removed: 2, removeFailed: null});
    expect(fileCalls()).toEqual([]);
    const copies = note.page.filter(e => e.userData === 'tf1|zzzzzz|shape');
    expect(copies).toHaveLength(1);
    expect(copies[0].numInPage).not.toBe(6);
    expect(copies[0]).toMatchObject({type: 0, layerNum: TONE, thickness: 300, stroke: {penType: 10, penColor: 157}});
    expect(pathOf(copies[0])).toEqual(pathOf(neighbour));
    const given = note.converted.at(-1)!.at(-1)!;
    expect(given.stroke!.pressures.data).toEqual([1500, 1500, 1500]);
    expect(given.stroke!.flagDraw.data).toEqual([true, true, true]);
    expect(given.recognizeResult).toEqual({predict_name: 'others', up_left_point_x: 370, up_left_point_y: 375, down_right_point_x: 395, down_right_point_y: 395});
    expect([...note.pointsAsked].sort()).toEqual([6, 7]);
    expect(log.mock.calls.some(c => /replace: points of 2 pen strokes of tone read, 0 without points, in \d+ ms/.test(String(c[0])))).toBe(true);
    undoOnce();
    undoOnce();
    undoOnce();
    expect(note.page).toEqual(before);
  });

  it('deletes nothing with the lasso when a neighbour\'s pen stroke cannot be made again, and closes the selection', async () => {
    const triangle: OutlineStroke[] = [{points: [{x: 100, y: 100}, {x: 400, y: 100}, {x: 100, y: 400}, {x: 100, y: 100}], widthPx: 3}];
    note.page = [penMark(7, 120), penMark(6, 370, 395, 'tf1|zzzzzz|shape')];
    MockList.refused = true;
    const log = console.log as jest.Mock;
    const report = await drawTone([group(some(3))], FILE, {layer: {kind: 'existing', layerId: TONE}, oldTone: 'replace', region: regionOf(triangle), outlineLayers: [MAIN]});
    expect(report).toMatchObject({undo: 'refused', removed: 1});
    expect(note.calls).not.toContain('deleteLassoElements');
    expect(note.held).toBeNull();
    expect(note.page.some(e => e.numInPage === 6)).toBe(true);
    expect(note.page.some(e => e.numInPage === 7)).toBe(false);
    expect(log.mock.calls.some(c => String(c[0]).includes('setRange of points failed for a pen stroke'))).toBe(true);
  });

  it('spares a line with another plugin\'s tag, which the lasso also holds, and draws the old way', async () => {
    note.page = [oldMark(7, 200), oldMark(8, 230, 'fg1|k3x9a2|ball')];
    const report = await draw([group(some(4))], {oldTone: 'replace'});
    expect(report).toMatchObject({undo: 'refused', removed: 1});
    expect(note.calls).not.toContain('deleteLassoElements');
    expect(note.page.some(e => e.numInPage === 8)).toBe(true);
  });

  it('removes nothing with the lasso when the sticker file could not be written', async () => {
    note.refuse = ['convertElement2Sticker'];
    note.page = [oldMark(7, 200), oldMark(8, 220)];
    const report = await draw([group(some(3))], {oldTone: 'replace'});
    expect(note.calls).not.toContain('deleteLassoElements');
    expect(note.held).toBeNull();
    // The old way takes the old tone away through the note's file, as it did before.
    expect(report).toMatchObject({undo: 'refused', removed: 2, drawn: 3});
    expect(note.calls.indexOf('deleteElements')).toBeLessThan(note.calls.indexOf('insertElements'));
    expect(note.page.some(e => e.numInPage === 7 || e.numInPage === 8)).toBe(false);
  });

  it.each(['lassoElements', 'getLassoElements', 'deleteLassoElements'])('draws the old way, removing the old tone through the file, when %s is refused', async name => {
    note.refuse = [name];
    note.page = [oldMark(7, 200), oldMark(8, 220)];
    const report = await draw([group(some(3))], {oldTone: 'replace'});
    expect(report).toMatchObject({undo: 'refused', removed: 2, drawn: 3});
    expect(note.held).toBeNull();
    expect(note.page.some(e => e.numInPage === 7 || e.numInPage === 8)).toBe(false);
    expect(tagged()).toHaveLength(3);
  });

  it('writes one device log line for the lasso: items held, items with the tag, expected, and the verdict', async () => {
    const log = console.log as jest.Mock;
    note.page = [oldMark(7, 200), oldMark(8, 220), userStroke(9)];
    // With the lasso's answer alone the page is no longer read here (TASK-0088), so the first lasso is refused.
    note.refuseTimes = {lassoElements: 1};
    await draw([group(some(3))], {oldTone: 'replace'});
    const lines = log.mock.calls.map(c => String(c[0]));
    expect(lines.some(l => /lasso holds 3 items, 2 carry Tone Fill's tag, Replace expected 2, compared by numInPage: not exactly the old tone, so nothing is deleted/.test(l))).toBe(true);
    expect(lines.some(l => l.includes("old tone goes by way of the note's file, because: old tone: the lasso held more or less than the old tone"))).toBe(true);
    log.mockClear();
    note.page = [oldMark(7, 200), oldMark(8, 220)];
    await draw([group(some(3))], {oldTone: 'replace'});
    const good = log.mock.calls.map(c => String(c[0]));
    expect(good).toContain('TFTIME replace: from the lasso, 2 items held, 2 tagged, 2 to remove, 0 nearby (rule all)');
    expect(good.some(l => /2 old marks taken away with a lasso/.test(l))).toBe(true);
  });

  it('with Replace and nothing in the area on the tone\'s layer, does not read the page (TASK-0099)', async () => {
    const far = {...oldMark(7, 200)};
    note.page = [{...far, geometry: {...far.geometry, points: far.geometry.points.map((p: Pt) => ({x: p.x + 5000, y: p.y + 5000}))}}] as typeof note.page;
    const report = await draw([group(some(5))], {oldTone: 'replace'});
    expect(report).toMatchObject({undo: 'works', removed: 0, drawn: 5});
    expect(note.calls).toContain('lassoElements');
    expect(note.calls).not.toContain('getElements');
    expect(fileCalls()).toEqual([]);
  });

  it('with Replace and nothing to remove, goes in as a sticker', async () => {
    const report = await draw([group(some(5))], {oldTone: 'replace'});
    expect(report).toMatchObject({undo: 'works', removed: 0});
    expect(fileCalls()).toEqual([]);
  });

  it('writes one device log line saying which way ran and why', async () => {
    const log = console.log as jest.Mock;
    await draw([group(some(3))]);
    const lines = log.mock.calls.map(c => String(c[0]));
    expect(lines.some(l => /convertElement2Sticker 3 marks \d+ ms/.test(l))).toBe(true);
    expect(lines.some(l => /insertSticker 3 marks \d+ ms/.test(l))).toBe(true);
    expect(lines.some(l => /fill: placed 3 marks in \d+ ms, undo works/.test(l))).toBe(true);
    log.mockClear();
    note.refuse = ['insertSticker'];
    await draw([group(some(3))]);
    const refused = log.mock.calls.map(c => String(c[0]));
    expect(refused.some(l => l.includes("fill: by way of the note's file, because: insertSticker: ") && l.includes('refused'))).toBe(true);
    expect(refused.some(l => / undo refused \(insertSticker/.test(l))).toBe(true);
  });
});

describe('every mark as a pen stroke, and what follows when the device refuses it (TASK-0073)', () => {
  const dot = line(300, 300, 301, 300);
  const loop: BentLine = {points: [{x: 150, y: 150}, {x: 190, y: 150}, {x: 190, y: 190}], closed: true, widthPx: 5};
  const straight = line(120, 120, 160, 180);
  const geometryTypes = () => tagged().map(e => e.geometry?.type);
  const stickers = () => note.calls.filter(c => c === 'convertElement2Sticker').length;
  const logged = () => (console.log as jest.Mock).mock.calls.map(c => String(c[0]));
  /** Every element the plugin made has been released, each once. */
  const allReleased = () => {
    expect(note.recycled).toHaveLength(note.made.length);
    expect(new Set(note.recycled).size).toBe(note.made.length);
  };

  beforeEach(() => {
    jest.spyOn(console, 'log').mockImplementation(() => undefined);
    jest.spyOn(Vibration, 'vibrate').mockImplementation(() => undefined);
    jest.spyOn(Vibration, 'cancel').mockImplementation(() => undefined);
    jest.spyOn(global, 'setTimeout').mockImplementation(atOnce as never);
    resetNote();
  });
  afterEach(() => jest.restoreAllMocks());

  it('puts each mark on the page as one pen stroke, with its points, width, colour, tag, pressures and flags', async () => {
    const report = await draw([group([straight], 157, 'background'), group([dot, bent, loop])]);
    expect(report).toMatchObject({undo: 'works', requested: 4, drawn: 4});
    const marks = tagged();
    expect(marks.map(e => e.type)).toEqual([0, 0, 0, 0]);
    // In their place, to the pixel the stand-in's selection box allows.
    expect(marks.map(pathOf)).toEqual([
      [straight.a, straight.b],
      [dot.a, dot.b],
      bent.points,
      [...loop.points, loop.points[0]],
    ]);
    expect(marks.map(e => e.thickness)).toEqual([3, 3, 3, 5].map(penWidthFor));
    expect(marks.map(e => [e.stroke!.penType, e.stroke!.penColor])).toEqual([[10, 157], [10, 0], [10, 0], [10, 0]]);
    expect(marks.map(e => readTag(e.userData)?.part)).toEqual(['background', 'shape', 'shape', 'shape']);
    for (const mark of marks) {
      const count = pathOf(mark).length;
      expect(mark.stroke!.pressures.data).toEqual(Array(count).fill(1500));
      expect(mark.stroke!.flagDraw.data).toEqual(Array(count).fill(true));
      expect(mark.recognizeResult).toMatchObject({predict_name: 'others'});
    }
    expect(note.asked).toEqual({stroke: 4, shape: 0});
    expect(logged().some(l => /fill: made 4 pen strokes \(11 points\) in \d+ ms, [\d.]+ ms per element/.test(l))).toBe(true);
    expect(logged().some(l => /fill: wrote 4 pen strokes \(11 points\) to the sticker in \d+ ms, [\d.]+ ms per element/.test(l))).toBe(true);
    allReleased();
  });

  it.each([
    ['a pen stroke cannot be made', () => (note.noStrokes = true)],
    ['a list of a pen stroke cannot be written', () => (MockList.refused = true)],
  ])('gives up pen strokes after the first that are made together when %s, and draws polygons in a sticker', async (_why, refuse) => {
    refuse();
    const report = await draw([group([bent, ...some(3)])]);
    expect(report).toMatchObject({undo: 'works', requested: 4, drawn: 4});
    // The four strokes are asked for side by side (TASK-0080), and none is asked for again.
    expect(note.asked.stroke).toBe(4);
    expect(stickers()).toBe(1);
    expect(tagged()).toHaveLength(4);
    expect(geometryTypes()).toEqual(['GEO_polygon', 'straightLine', 'straightLine', 'straightLine']);
    expect(fileCalls()).toEqual([]);
    expect(logged().some(l => l.includes('fill: the device refused pen strokes (') && l.includes('trying shapes'))).toBe(true);
    allReleased();
  });

  it.each(['convertElement2Sticker', 'insertSticker'])('draws polygons in a sticker, once, when %s refuses the pen strokes', async call => {
    note.refuseTimes = {[call]: 1};
    const report = await draw([group([bent, ...some(3)])]);
    expect(report).toMatchObject({undo: 'works', requested: 4, drawn: 4});
    expect(stickers()).toBe(2);
    expect(tagged()).toHaveLength(4);
    expect(tagged().every(e => e.geometry)).toBe(true);
    expect(fileCalls()).toEqual([]);
    allReleased();
  });

  it('goes by way of the file only when every kind is refused as a sticker, and starts there with pen strokes', async () => {
    note.refuse = ['convertElement2Sticker'];
    const report = await draw([group([bent, ...some(3)])]);
    expect(stickers()).toBe(3);
    expect(report).toMatchObject({undo: 'refused', requested: 4, drawn: 4});
    expect(tagged().map(e => e.type)).toEqual([0, 0, 0, 0]);
    expect(note.calls.filter(c => c === 'insertElements')).toHaveLength(1);
    allReleased();
  });

  it('falls back to shapes through the file when the file refuses the pen strokes, and draws the fill once', async () => {
    note.refuse = ['convertElement2Sticker'];
    note.refuseTimes = {insertElements: 1};
    const report = await draw([group(some(3))]);
    expect(report).toMatchObject({undo: 'refused', requested: 3, drawn: 3, error: null});
    expect(note.calls.filter(c => c === 'insertElements')).toHaveLength(2);
    expect(tagged()).toHaveLength(3);
    expect(geometryTypes()).toEqual(['straightLine', 'straightLine', 'straightLine']);
    allReleased();
  });

  it('stops with nothing on the page when the device makes no mark of any kind', async () => {
    note.noStrokes = true;
    note.noShapes = true;
    await expect(draw([group([bent])])).rejects.toThrow('making the marks failed after 0 of 2');
    expect(note.page).toHaveLength(1);
  });

  it('releases the strokes after the last write, also with a neighbour\'s mark in the sticker', async () => {
    const triangle: OutlineStroke[] = [{points: [{x: 100, y: 100}, {x: 400, y: 100}, {x: 100, y: 400}, {x: 100, y: 100}], widthPx: 3}];
    note.page = [penMark(7, 120), penMark(6, 370, 395, 'tf1|zzzzzz|shape')];
    const report = await drawTone([group(some(3))], FILE, {layer: {kind: 'existing', layerId: TONE}, oldTone: 'replace', region: regionOf(triangle), outlineLayers: [MAIN]});
    // The sticker is written once: the three strokes and a copy of the neighbour's.
    expect(note.converted.map(c => c.length)).toEqual([4]);
    expect(report).toMatchObject({undo: 'works', removed: 1, drawn: 3});
    expect(note.made).toHaveLength(4);
    allReleased();
  });

  it('does not fail a fill when releasing fails', async () => {
    note.recycleFails = true;
    expect(await draw([group(some(3))])).toMatchObject({undo: 'works', drawn: 3, error: null});
    allReleased();
  });

  it('draws once when the sticker is refused after Replace has taken the old tone away', async () => {
    await draw([group(some(3))]);
    // The device takes the sticker file and then refuses the sticker itself, once.
    note.refuseTimes = {insertSticker: 1};
    const report = await draw([group(some(5))], {oldTone: 'replace'});
    expect(report).toMatchObject({undo: 'works', removed: 3, drawn: 5});
    expect(tagged()).toHaveLength(5);
    expect(tagged().map(e => e.geometry?.type)).toEqual(Array(5).fill('straightLine'));
    expect(fileCalls()).toEqual([]);
    allReleased();
  });

  it('fills, replaces that fill, and three taps on undo bring the page back', async () => {
    await draw([group(some(3))]);
    const first = note.page;
    const report = await draw([group(some(5))], {oldTone: 'replace'});
    expect(report).toMatchObject({undo: 'works', removed: 3, drawn: 5});
    expect(tagged()).toHaveLength(5);
    undoOnce();
    undoOnce();
    expect(tagged()).toHaveLength(0);
    undoOnce();
    expect(note.page).toEqual(first);
  });
});

describe('Replace reads what the lasso holds, not the page (TASK-0085)', () => {
  let log: jest.SpyInstance;
  const logged = () => log.mock.calls.map(c => String(c[0]));
  beforeEach(() => {
    log = jest.spyOn(console, 'log').mockImplementation(() => undefined);
    jest.spyOn(Vibration, 'vibrate').mockImplementation(() => undefined);
    jest.spyOn(Vibration, 'cancel').mockImplementation(() => undefined);
    jest.spyOn(global, 'setTimeout').mockImplementation(atOnce as never);
    resetNote();
  });
  afterEach(() => {
    setProgressListener(null);
    jest.restoreAllMocks();
  });

  const RULES: [ReplaceRule, number[]][] = [
    ['all', [MAIN]],
    ['tagged', [TONE]],
  ];
  const replace = (outlineLayers: number[] = [MAIN], count = 3, region: Region = REGION) =>
    drawTone([group(some(count))], FILE, {layer: {kind: 'existing', layerId: TONE}, oldTone: 'replace', region, outlineLayers});
  const shape = (numInPage: number, at: number, userData = 'tf1|abc123|shape', type = 'straightLine'): El => ({
    numInPage,
    layerNum: TONE,
    userData,
    type: 700,
    geometry: {type, points: [{x: at, y: at}, {x: at + 30, y: at + 40}, {x: at + 50, y: at + 50}], penColor: 157, penType: 10, penWidth: 300},
  });
  /** getLassoElements gives what `change` makes of the items the stand-in would give. */
  const lassoGives = (change: (items: any[]) => unknown[]) => {
    const api = jest.requireMock('sn-plugin-lib').PluginCommAPI;
    const real = api.getLassoElements;
    jest.spyOn(api, 'getLassoElements').mockImplementation(async () => {
      const res: any = await real();
      return res.success ? {...res, result: change(res.result)} : res;
    });
  };

  it('takes the old tone away without reading the page, and releases what the lasso held', async () => {
    note.page = [stroke(1, MAIN), shape(7, 200), penMark(8, 220)];
    lassoGives(items => items.map(e => ({...e, uuid: 'held-' + e.numInPage})));
    expect(await replace()).toMatchObject({undo: 'works', removed: 2, removeFailed: null, drawn: 3});
    expect(note.calls).not.toContain('getElements');
    expect(note.releasedIds).toEqual(['held-7', 'held-8']);
    const at = (name: string) => note.calls.indexOf(name);
    expect(at('modifyLayers')).toBeLessThan(at('lassoElements'));
    expect(at('getLassoElements')).toBeLessThan(at('convertElement2Sticker'));
    expect(at('convertElement2Sticker')).toBeLessThan(at('deleteLassoElements'));
    expect(at('getLassoElements')).toBeLessThan(at('deleteLassoElements'));
  });

  it.each(RULES)('deletes nothing and reads no page when there is no old tone, also with the outline on the tone layer (rule %s)', async (_rule, layers) => {
    // An untagged pen stroke as the outline, and a neighbour's mark that reaches in from outside the area.
    const outline = penMark(5, 100, 400, '');
    const far = shape(6, 395);
    far.geometry.points = [{x: 395, y: 395}, {x: 900, y: 900}];
    note.page = [outline, far];
    expect(await replace(layers)).toMatchObject({undo: 'works', removed: 0, removeFailed: null});
    expect(note.calls).not.toContain('getElements');
    expect(note.calls).not.toContain('deleteLassoElements');
    expect(note.held).toBeNull();
    expect(note.page.map(e => e.numInPage)).toEqual(expect.arrayContaining([5, 6]));
    expect(tagged()).toHaveLength(1 + 3);
  });

  it('counts an empty list from the lasso as no old tone', async () => {
    note.page = [shape(6, 900)];
    const api = jest.requireMock('sn-plugin-lib').PluginCommAPI;
    jest.spyOn(api, 'lassoElements').mockResolvedValue({success: true, result: true});
    expect(await replace()).toMatchObject({undo: 'works', removed: 0, removeFailed: null});
    expect(note.calls).not.toContain('getElements');
    expect(logged().some(l => l.startsWith('TFTIME replace: from the lasso, 0 items held'))).toBe(true);
  });

  it('reads the page when the lasso answers no success, false and no reason', async () => {
    note.page = [shape(7, 200), shape(8, 220)];
    const api = jest.requireMock('sn-plugin-lib').PluginCommAPI;
    jest.spyOn(api, 'lassoElements').mockResolvedValueOnce({success: false, result: false});
    expect(await replace()).toMatchObject({undo: 'works', removed: 2, removeFailed: null});
    expect(note.calls).toContain('getElements');
  });

  it.each(['lassoElements', 'getLassoElements'])('reads the page when %s is refused once, then takes the old tone with the lasso', async name => {
    note.page = [shape(7, 200), shape(8, 220)];
    note.refuseTimes = {[name]: 1};
    expect(await replace()).toMatchObject({undo: 'works', removed: 2, removeFailed: null});
    expect(note.calls.indexOf(name)).toBeLessThan(note.calls.indexOf('getElements'));
    expect(fileCalls()).toEqual([]);
    expect(logged().some(l => l.startsWith(`TFTIME replace: from the page, because ${name}: refused`))).toBe(true);
  });

  it.each([
    ['a held item has no page number', (items: any[]) => items.map(({numInPage: _n, ...rest}) => rest)],
    ['a held item has no layer', (items: any[]) => items.map(({layerNum: _n, ...rest}) => rest)],
    [
      'the points of a mark that may be old tone cannot be read',
      (items: any[]) => items.map(e => (e.stroke ? {...e, stroke: {...e.stroke, points: {size: async () => Promise.reject(new Error('gone'))}}} : e)),
    ],
    ['the points of a mark that may be old tone cannot be read', (items: any[]) => items.map(e => (e.stroke ? e : {...e, geometry: undefined}))],
  ])('reads the page because %s', async (why, change) => {
    note.page = [shape(7, 200), penMark(8, 220)];
    lassoGives(change);
    await replace();
    expect(logged()).toContain('TFTIME replace: from the page, because ' + why);
    expect(note.calls).toContain('getElements');
    // Today's way did the rest: the old tone is off the page.
    expect(note.page.some(e => e.numInPage === 7 || e.numInPage === 8)).toBe(false);
  });

  it('keeps undo for the first fill of a shape drawn on the layer of the tone, and leaves the shape there', async () => {
    note.page = [penMark(5, 100, 400, '')];
    expect(await replace([TONE])).toMatchObject({undo: 'works', removed: 0, removeFailed: null, drawn: 3});
    expect(note.calls).not.toContain('deleteLassoElements');
    expect(note.page.some(e => e.numInPage === 5)).toBe(true);
  });

  it('puts the tone in its place while the device still reports the selection that was closed', async () => {
    const where = async (linger: number) => {
      Object.assign(note, {linger, page: [penMark(5, 100, 400, '')], next: 100, calls: []});
      expect(await replace([TONE])).toMatchObject({undo: 'works', removed: 0, removeFailed: null, drawn: 3});
      expect(note.held).toBeNull();
      expect(note.calls).not.toContain('deleteLassoElements');
      expect(note.calls.filter(c => c === 'insertSticker')).toHaveLength(1);
      return boundsOf(note.page.filter(e => e.numInPage !== 5));
    };
    const place = await where(0);
    // Not in the middle of the page, where a sticker arrives.
    expect((place.left + place.right) / 2).not.toBeCloseTo(960, 0);
    expect(await where(4)).toEqual(place);
  });

  it("draws through the note's file, and sends no sticker, when a closed selection does not go away", async () => {
    Object.assign(note, {linger: 1000, page: [penMark(5, 100, 400, '')]});
    expect(await replace([TONE])).toMatchObject({undo: 'refused', removed: 0, removeFailed: null, drawn: 3});
    expect(note.calls).not.toContain('insertSticker');
    expect(note.calls).not.toContain('deleteLassoElements');
    expect(note.page.some(e => e.numInPage === 5)).toBe(true);
  });

  it('reads the page before the delete through the file, also when the delete of the lasso is refused', async () => {
    note.page = [shape(7, 200), shape(8, 220)];
    note.refuse = ['deleteLassoElements'];
    expect(await replace()).toMatchObject({undo: 'refused', removed: 2, removeFailed: null});
    expect(note.calls.filter(c => c === 'getElements')).toHaveLength(1);
    expect(note.calls.indexOf('deleteLassoElements')).toBeLessThan(note.calls.indexOf('getElements'));
    expect(note.calls.indexOf('getElements')).toBeLessThan(note.calls.indexOf('deleteElements'));
  });

  it('says so when the page cannot be read for the way through the file', async () => {
    note.page = [shape(7, 200)];
    note.refuse = ['convertElement2Sticker', 'getElements'];
    const report = await replace();
    expect(report).toMatchObject({removed: 0, removeFailed: 'getElements failed: refused (code 1)'});
    expect(note.calls).not.toContain('deleteElements');
  });

  it('releases the elements of the page when it reads it', async () => {
    note.page = [shape(7, 200)];
    note.refuse = ['convertElement2Sticker'];
    const api = jest.requireMock('sn-plugin-lib').PluginFileAPI;
    const real = api.getElements;
    jest.spyOn(api, 'getElements').mockImplementation(async () => {
      const res: any = await real();
      return {...res, result: res.result.map((e: El) => ({...e, uuid: 'listed-' + e.numInPage}))};
    });
    expect(await replace()).toMatchObject({removed: 1});
    expect(note.releasedIds).toContain('listed-7');
  });

  describe.each(RULES)('handwriting and other marks in the lasso, rule %s', (_rule, layers) => {
    it.each<[string, El]>([
      ['an untagged pen stroke', penMark(9, 300, 320, '')],
      ['another plugin\'s line', shape(9, 300, 'fg1|k3x9a2|ball')],
    ])('never removes %s', async (_what, theirs) => {
      note.page = [shape(7, 200), theirs];
      await replace(layers);
      expect(note.calls).not.toContain('deleteLassoElements');
      expect(note.page.some(e => e.numInPage === 9)).toBe(true);
      expect(note.page.some(e => e.numInPage === 7)).toBe(false);
    });

    it('deletes nothing with the lasso when it holds a mark of another layer', async () => {
      note.page = [shape(7, 200)];
      const elsewhere = {...shape(9, 300), layerNum: MAIN};
      note.page.push(elsewhere);
      lassoGives(items => [...items, {...elsewhere}]);
      await replace(layers);
      expect(note.calls).not.toContain('deleteLassoElements');
      expect(note.page).toContain(elsewhere);
    });
  });

  it('never removes a line of the user\'s drawn with Smart Straight Line on the tone layer, under the rule tagged', async () => {
    note.page = [shape(7, 200), shape(9, 300, '')];
    await replace([TONE]);
    expect(note.calls).not.toContain('deleteLassoElements');
    expect(note.page.some(e => e.numInPage === 9)).toBe(true);
    expect(note.page.some(e => e.numInPage === 7)).toBe(false);
  });

  /** The page both ways are run on: every kind of old tone, a neighbour's marks of both kinds, and marks that stay. */
  const mixed = (untagged: boolean): El[] => {
    const nearShape = shape(20, 370, 'tf1|zzzzzz|shape');
    nearShape.geometry.points = [{x: 370, y: 370}, {x: 395, y: 395}];
    const nearStroke = penMark(21, 380, 395, 'tf1|yyyyyy|shape');
    nearStroke.stroke!.points.data = [{x: 375, y: 385}, {x: 390, y: 397}];
    return [
      stroke(1, MAIN),
      penMark(10, 120),
      shape(11, 160),
      shape(12, 200, 'tf1|abc123|shape', 'GEO_polygon'),
      shape(13, 130, 'tone-fill'),
      nearShape,
      nearStroke,
      ...(untagged ? [shape(30, 140, ''), shape(31, 150, '', 'GEO_polygon')] : []),
    ];
  };
  const TRIANGLE: OutlineStroke[] = [{points: [{x: 100, y: 100}, {x: 400, y: 100}, {x: 100, y: 400}, {x: 100, y: 100}], widthPx: 3}];
  const seen = (els: El[]) => els.map(e => JSON.stringify([e.userData, e.layerNum, e.type, pathOf(e)])).sort();

  it.each(RULES.flatMap(([rule, layers]) => [false, true].map(untagged => [rule, untagged, layers] as const)))(
    'removes and puts back the same marks from the lasso as from the page (rule %s, untagged shapes: %s)',
    async (_rule, untagged, layers) => {
      jest.spyOn(Date, 'now').mockReturnValue(1_700_000_000_000);
      jest.spyOn(Math, 'random').mockReturnValue(0.5);
      const run = async (fromPage: boolean) => {
        resetNote();
        note.page = mixed(untagged);
        note.refuseTimes = fromPage ? {lassoElements: 1} : {};
        const report = await replace(layers, 3, regionOf(TRIANGLE));
        return {removed: report.removed, undo: report.undo, page: seen(note.page), sticker: note.converted.length ? seen(note.converted.at(-1)!) : null};
      };
      const fromLasso = await run(false);
      const fromPage = await run(true);
      expect(note.calls).toContain('getElements');
      expect(fromLasso).toEqual(fromPage);
      // Untagged shapes go under the rule all; under tagged they make the fill take the way through the file.
      expect(fromLasso.removed).toBe(untagged && layers[0] === MAIN ? 6 : 4);
    },
  );

  it.each([[[] as string[]], [['lassoElements']]])('never moves the bar back, and names the steps in the order of the work (refused once: %s)', async once => {
    note.page = [shape(7, 200)];
    note.refuseTimes = Object.fromEntries(once.map(name => [name, 1]));
    const steps: FillStage[] = [];
    const shares: number[] = [];
    setProgressListener((stage, _label, fraction) => {
      shares.push(fillProgress(stage, fraction));
      if (steps.at(-1) !== stage) {
        steps.push(stage);
      }
    });
    await replace();
    expect(steps).toEqual(['save', 'remove', 'make', 'draw']);
    expect(shares).toEqual([...shares].sort((a, b) => a - b));
  });
});

describe('Refilling a shape on the layer of its tone does not read the page (TASK-0088)', () => {
  let log: jest.SpyInstance;
  const logged = () => log.mock.calls.map(c => String(c[0]));
  beforeEach(() => {
    log = jest.spyOn(console, 'log').mockImplementation(() => undefined);
    jest.spyOn(Vibration, 'vibrate').mockImplementation(() => undefined);
    jest.spyOn(Vibration, 'cancel').mockImplementation(() => undefined);
    jest.spyOn(global, 'setTimeout').mockImplementation(atOnce as never);
    resetNote();
  });
  afterEach(() => jest.restoreAllMocks());

  const replace = (outlineLayers: number[] = [TONE]) =>
    drawTone([group(some(3))], FILE, {layer: {kind: 'existing', layerId: TONE}, oldTone: 'replace', region: REGION, outlineLayers});
  const shape = (numInPage: number, at: number, userData = 'tf1|abc123|shape', layerNum = TONE): El => ({
    numInPage,
    layerNum,
    userData,
    type: 700,
    geometry: {type: 'straightLine', points: [{x: at, y: at}, {x: at + 30, y: at + 40}], penColor: 157, penType: 10, penWidth: 300},
  });
  const fileApi = () => jest.requireMock('sn-plugin-lib').PluginFileAPI;
  const commApi = () => jest.requireMock('sn-plugin-lib').PluginCommAPI;
  const deleted = () => jest.spyOn(fileApi(), 'deleteElements');
  /** The user's outline, drawn by hand on the layer of the tone. */
  const outline = () => penMark(5, 100, 400, '');
  const numbers = () => note.page.map(e => e.numInPage);
  const calls = (name: string) => note.calls.filter(c => c === name).length;

  it('deletes the old tone by the numbers the lasso gave, after checking both ends of the run', async () => {
    note.page = [outline(), shape(7, 200), shape(8, 220), penMark(9, 240)];
    const api = fileApi();
    const real = api.getElement;
    jest.spyOn(api, 'getElement').mockImplementation(async (...args: unknown[]) => {
      const res: any = await real(...args);
      return {...res, result: {...res.result, uuid: 'asked-' + res.result.numInPage}};
    });
    const del = deleted();
    const report = await replace();
    expect(report).toMatchObject({undo: 'refused', removed: 3, removeFailed: null, drawn: 3, reloaded: true});
    expect(note.calls).not.toContain('getElements');
    expect(note.calls).not.toContain('deleteLassoElements');
    expect(note.calls).not.toContain('insertSticker');
    expect(calls('lassoElements')).toBe(1);
    expect(calls('getElement')).toBe(2);
    expect(del.mock.calls.map(c => c[2])).toEqual([[7, 8, 9]]);
    expect(note.releasedIds).toEqual(expect.arrayContaining(['asked-7', 'asked-9']));
    expect(numbers()).toContain(5);
    expect(numbers()).not.toEqual(expect.arrayContaining([7]));
    // The selection is closed before the note's file is changed.
    expect(note.calls.indexOf('setLassoBoxState', note.calls.indexOf('getLassoElements'))).toBeLessThan(note.calls.indexOf('getElement'));
    expect(logged().filter(l => /^TFTIME replace: the page is not read, because .*: 3 old marks in 1 runs, checked in \d+ ms$/.test(l))).toHaveLength(1);
  });

  it.each<[ReplaceRule, number[]]>([
    ['all', [MAIN]],
    ['tagged', [TONE]],
  ])('never puts anything but the old tone in the numbers it deletes, rule %s', async (_rule, layers) => {
    const nearby = shape(12, 370, 'tf1|zzzzzz|shape');
    nearby.geometry.points = [{x: 370, y: 370}, {x: 900, y: 900}];
    const elsewhere = shape(13, 300, 'tf1|abc123|shape', MAIN);
    note.page = [outline(), shape(7, 200), shape(9, 300, 'fg1|k3x9a2|ball'), nearby, elsewhere];
    // The lasso holds only the open layer on the device; here it is given the mark of another layer too.
    const api = commApi();
    const real = api.getLassoElements;
    jest.spyOn(api, 'getLassoElements').mockImplementation(async () => {
      const res: any = await real();
      return {...res, result: [...res.result, {...elsewhere}]};
    });
    const del = deleted();
    expect(await replace(layers)).toMatchObject({removed: 1, removeFailed: null});
    expect(del.mock.calls.map(c => c[2])).toEqual([[7]]);
    expect(note.calls).not.toContain('getElements');
    expect(note.calls).not.toContain('deleteLassoElements');
    expect(numbers()).toEqual(expect.arrayContaining([5, 9, 12, 13]));
    expect(numbers()).not.toContain(7);
    // The neighbour's mark is not taken, so there is no copy of it in a sticker.
    expect(note.page.filter(e => e.userData === 'tf1|zzzzzz|shape')).toHaveLength(1);
  });

  it("reads the page, and keeps the user's stroke, when a number of the lasso points at it in the note's file", async () => {
    note.page = [outline(), shape(7, 200)];
    // The lasso calls the old mark 5, which in the file is the user's stroke, and the stroke 50.
    const api = commApi();
    const real = api.getLassoElements;
    jest.spyOn(api, 'getLassoElements').mockImplementation(async () => {
      const res: any = await real();
      return {...res, result: res.result.map((e: El) => ({...e, numInPage: e.numInPage === 5 ? 50 : 5}))};
    });
    const del = deleted();
    expect(await replace()).toMatchObject({removed: 1, removeFailed: null});
    expect(note.calls).toContain('getElements');
    expect(del.mock.calls.map(c => c[2])).toEqual([[7]]);
    expect(numbers()).toContain(5);
    expect(logged().some(l => l.startsWith("TFTIME replace: from the page, because mark 5 in the note's file is not the one the lasso held"))).toBe(true);
  });

  it.each<[string, (e: any) => any]>([
    ['another number', e => ({...e, numInPage: 99})],
    ['another layer', e => ({...e, layerNum: MAIN})],
    ['another tag', e => ({...e, userData: 'tf1|qqqqqq|shape'})],
    ['another kind', e => ({...e, geometry: {...e.geometry, type: 'GEO_polygon'}})],
    ['another first point', e => ({...e, geometry: {...e.geometry, points: [{x: 202, y: 200}, e.geometry.points[1]]}})],
    ['another last point', e => ({...e, geometry: {...e.geometry, points: [e.geometry.points[0], {x: 230, y: 242}]}})],
  ])('reads the page when the last mark of a run has %s', async (_what, change) => {
    note.page = [outline(), shape(6, 180), shape(7, 200)];
    const api = fileApi();
    const real = api.getElement;
    jest.spyOn(api, 'getElement').mockImplementation(async (...args: unknown[]) => {
      const res: any = await real(...args);
      return args[2] === 7 ? {...res, result: change(res.result)} : res;
    });
    expect(await replace()).toMatchObject({removed: 2, removeFailed: null});
    expect(calls('getElements')).toBe(1);
    expect(numbers()).toContain(5);
  });

  it('reads the page when getElement is refused', async () => {
    note.page = [outline(), shape(7, 200)];
    note.refuse = ['getElement'];
    const del = deleted();
    expect(await replace()).toMatchObject({removed: 1, removeFailed: null});
    expect(calls('getElements')).toBe(1);
    expect(del.mock.calls.map(c => c[2])).toEqual([[7]]);
    expect(note.calls.indexOf('getElements')).toBeLessThan(note.calls.indexOf('deleteElements'));
    expect(numbers()).toContain(5);
    expect(logged().some(l => l.startsWith('TFTIME replace: from the page, because getElement 7: refused'))).toBe(true);
  });

  it.each([
    [MAX_CHECKED_RUNS, 0],
    [MAX_CHECKED_RUNS + 1, 1],
  ])('checks %i runs of numbers at most, and reads the page for more (getElements: %i)', async (runs, reads) => {
    // Every other number, so each old mark is a run of its own.
    note.page = [outline(), ...Array.from({length: runs}, (_, i) => shape(10 + 2 * i, 120 + 10 * i))];
    expect(await replace()).toMatchObject({removed: runs, removeFailed: null});
    expect(calls('getElements')).toBe(reads);
    expect(calls('getElement')).toBe(reads ? 0 : runs);
    expect(numbers()).toContain(5);
  });

  it('reads the page, without asking for single marks, when the selection does not go away', async () => {
    Object.assign(note, {linger: 1000, page: [outline(), shape(7, 200)]});
    expect(await replace()).toMatchObject({undo: 'refused', removed: 1, removeFailed: null});
    expect(note.calls).not.toContain('getElement');
    expect(calls('getElements')).toBe(1);
    expect(numbers()).toContain(5);
  });
});

describe('Replace looks at the old tone before it makes the new tone (TASK-0089)', () => {
  let log: jest.SpyInstance;
  const logged = () => log.mock.calls.map(c => String(c[0]));
  beforeEach(() => {
    log = jest.spyOn(console, 'log').mockImplementation(() => undefined);
    jest.spyOn(Vibration, 'vibrate').mockImplementation(() => undefined);
    jest.spyOn(Vibration, 'cancel').mockImplementation(() => undefined);
    jest.spyOn(global, 'setTimeout').mockImplementation(atOnce as never);
    resetNote();
  });
  afterEach(() => {
    setProgressListener(null);
    jest.restoreAllMocks();
  });

  const commApi = () => jest.requireMock('sn-plugin-lib').PluginCommAPI;
  /** Old tone inside the area, on the tone's layer. */
  const old = (numInPage: number, at: number): El => ({
    numInPage,
    layerNum: TONE,
    userData: 'tf1|abc123|shape',
    type: 700,
    geometry: {type: 'straightLine', points: [{x: at, y: at}, {x: at + 50, y: at + 50}], penColor: 157, penType: 10, penWidth: 300},
  });
  /** A neighbouring fill's mark that reaches into the area's rectangle from outside it. */
  const nearby = (): El => ({...old(6, 395), userData: 'tf1|zzzzzz|shape', geometry: {type: 'straightLine', points: [{x: 395, y: 395}, {x: 900, y: 900}], penColor: 157, penType: 10, penWidth: 300}});
  /** A stroke of the user's on the tone layer, inside the area. */
  const theirs = () => penMark(9, 300, 320, '');
  const replace = () => draw([group(some(3))], {oldTone: 'replace'});
  const at = (name: string) => note.calls.indexOf(name);
  const calls = (name: string) => note.calls.filter(c => c === name).length;
  const numbers = () => note.page.map(e => e.numInPage);
  /** Does something to the selection while the sticker file is being written. */
  const whileWriting = (change: () => void) => {
    const api = commApi();
    const real = api.convertElement2Sticker;
    jest.spyOn(api, 'convertElement2Sticker').mockImplementation(async (p: unknown) => {
      change();
      return real(p);
    });
  };

  it.each<[string, El[], Record<string, number>]>([
    ['with nearby tone', [old(7, 200), nearby()], {}],
    ['without nearby tone', [old(7, 200)], {}],
    ['after the page was read', [old(7, 200), nearby()], {lassoElements: 1}],
  ])('writes the sticker once, and deletes nothing before it, %s', async (_what, page, refused) => {
    note.page = page;
    note.refuseTimes = {...refused};
    const api = commApi();
    const real = api.convertElement2Sticker;
    let pageAtWrite: number[] = [];
    jest.spyOn(api, 'convertElement2Sticker').mockImplementation(async (p: unknown) => {
      pageAtWrite = numbers();
      return real(p);
    });
    expect(await replace()).toMatchObject({undo: 'works', removed: 1, removeFailed: null});
    expect(pageAtWrite).toEqual(page.map(e => e.numInPage));
    expect(calls('convertElement2Sticker')).toBe(1);
    expect(at('getLassoElements')).toBeLessThan(at('convertElement2Sticker'));
    expect(at('convertElement2Sticker')).toBeLessThan(at('deleteLassoElements'));
    expect(numbers()).not.toContain(7);
    expect(openLayerId()).toBe(MAIN);
  });

  it.each<[string, Record<string, number>]>([
    ['the lasso alone says so', {}],
    ['the page was read', {lassoElements: 1}],
  ])("writes no sticker and makes no strokes for one when the user's marks are in the lasso, and %s", async (_what, refused) => {
    note.page = [old(7, 200), theirs()];
    note.refuseTimes = {...refused};
    const kotlin = kotlinModule();
    expect(await replace()).toMatchObject({undo: 'refused', removed: 1, removeFailed: null, drawn: 3});
    expect(kotlin.makeStrokes).not.toHaveBeenCalled();
    expect(note.calls).not.toContain('convertElement2Sticker');
    expect(note.calls).not.toContain('deleteLassoElements');
    // Only the strokes of the way through the note's file.
    expect(note.asked).toEqual({stroke: 3, shape: 0});
    expect(numbers()).toContain(9);
    delete NativeModules.ToneFillGrid;
  });

  it('closes the selection before the note file is used when no sticker can be written', async () => {
    note.page = [old(7, 200), nearby()];
    note.refuse = ['convertElement2Sticker'];
    const api = jest.requireMock('sn-plugin-lib').PluginFileAPI;
    const real = api.getElements;
    let open: unknown = 'not asked';
    jest.spyOn(api, 'getElements').mockImplementation(async () => {
      open = note.held;
      return real();
    });
    expect(await replace()).toMatchObject({undo: 'refused', removed: 1, removeFailed: null});
    expect(open).toBeNull();
    expect(note.calls).not.toContain('deleteLassoElements');
    expect(numbers()).toContain(6);
  });

  it('leaves the page as it was, closes the selection and opens the layer again when no stroke can be made', async () => {
    const before = [old(7, 200), nearby()];
    note.page = before;
    note.noStrokes = true;
    note.noShapes = true;
    await expect(replace()).rejects.toThrow('createElement failed');
    expect(note.page).toEqual(before);
    expect(note.held).toBeNull();
    expect(openLayerId()).toBe(MAIN);
    expect(note.calls).not.toContain('deleteLassoElements');
    expect(note.calls.lastIndexOf('setLassoBoxState')).toBeLessThan(note.calls.lastIndexOf('modifyLayers'));
  });

  it.each<[string, () => void]>([
    ['the selection is gone', () => Object.assign(note, {held: null, box: null, lassoBefore: null})],
    ['the selection changed', () => (note.box = {...note.box!, right: note.box!.right + 2})],
  ])('deletes nothing with the lasso when %s before the delete', async (why, change) => {
    note.page = [old(7, 200), nearby()];
    whileWriting(change);
    expect(await replace()).toMatchObject({undo: 'refused', removed: 1, removeFailed: null, drawn: 3});
    expect(note.calls).not.toContain('deleteLassoElements');
    expect(note.calls).not.toContain('insertSticker');
    expect(note.held).toBeNull();
    expect(numbers()).toContain(6);
    expect(numbers()).not.toContain(7);
    expect(openLayerId()).toBe(MAIN);
    expect(logged().some(l => l.startsWith(`TFTIME fill: ${why} before the delete`))).toBe(true);
  });

  it('takes a box that moved by one pixel for the same selection', async () => {
    note.page = [old(7, 200)];
    whileWriting(() => (note.box = {...note.box!, right: note.box!.right + 1}));
    expect(await replace()).toMatchObject({undo: 'works', removed: 1});
    expect(note.calls).toContain('deleteLassoElements');
  });

  it('waits for the box of the selection when it does not come at once', async () => {
    note.page = [old(7, 200)];
    const api = commApi();
    const real = api.lassoElements;
    jest.spyOn(api, 'lassoElements').mockImplementation(async (rect: unknown) => {
      const res = await real(rect);
      note.refuseTimes = {getLassoRect: 2};
      return res;
    });
    expect(await replace()).toMatchObject({undo: 'works', removed: 1});
  });

  it('takes the way through the note file, and makes no sticker, when the selection gives no box', async () => {
    note.page = [old(7, 200)];
    const api = commApi();
    const real = api.lassoElements;
    jest.spyOn(api, 'lassoElements').mockImplementation(async (rect: unknown) => {
      const res = await real(rect);
      note.box = null;
      return res;
    });
    expect(await replace()).toMatchObject({undo: 'refused', removed: 1, removeFailed: null});
    expect(note.calls).not.toContain('convertElement2Sticker');
    expect(note.calls).not.toContain('deleteLassoElements');
  });

  it('makes no sticker when the layer of the tone cannot be opened', async () => {
    note.page = [old(7, 200)];
    note.refuse = ['modifyLayers'];
    expect(await replace()).toMatchObject({undo: 'refused', removed: 1, removeFailed: null});
    expect(note.calls).not.toContain('lassoElements');
    expect(note.calls).not.toContain('convertElement2Sticker');
  });

  it.each<[string, El[]]>([
    ["the user's marks are in the lasso", [old(7, 200), theirs()]],
    ['there is no old tone', []],
  ])('never moves the bar back when %s', async (_what, page) => {
    note.page = page;
    const shares: number[] = [];
    setProgressListener((stage, _label, fraction) => shares.push(fillProgress(stage, fraction)));
    await replace();
    expect(shares).toEqual([...shares].sort((a, b) => a - b));
  });
});

/**
 * The stand-in for the plugin's Kotlin: it makes elements as the library's createElement does, with the fields it is
 * sent, keeps them by fill, and writes the sticker from copies of them.
 */
type Spec = Record<string, any>;
function kotlinModule(over: Record<string, unknown> = {}) {
  const sent: Spec[] = [];
  /** The elements kept, and the fill they belong to; the fills released, one entry for each release of something. */
  const state = {fill: null as string | null, kept: [] as El[], released: [] as string[], extras: [] as number[]};
  const release = () => {
    if (state.fill !== null) {
      state.released.push(state.fill);
    }
    Object.assign(state, {fill: null, kept: []});
  };
  const module = {
    sent,
    state,
    version: async () => NATIVE_VERSION,
    makeStrokes: jest.fn(async ({fill, from, strokes}: {fill: string; from: number; strokes: Spec[]}) => {
      if (from === 0) {
        release();
        state.fill = fill;
      }
      expect([state.fill, state.kept.length]).toEqual([fill, from]);
      for (const spec of strokes) {
        sent.push(spec);
        const {pageNum, layerNum, thickness, userData, recognizeResult, penType, penColor} = spec;
        const lists = {points: new MockList([...spec.points]), pressures: new MockList([...spec.pressures]), flagDraw: new MockList([...spec.flagDraw])};
        state.kept.push({pageNum, layerNum, thickness, userData, recognizeResult, type: 0, numInPage: 1, stroke: {penType, penColor, ...lists}} as unknown as El);
      }
      return {count: state.kept.length, libraryMs: 3, kotlinMs: 1};
    }),
    writeSticker: jest.fn(async ({fill, count, stickerPath, extra}: {fill: string; count: number; stickerPath: string; extra: El[]}) => {
      expect([state.fill, state.kept.length]).toEqual([fill, count]);
      state.extras.push(extra.length);
      const elements = [...state.kept.map(e => ({...e})), ...extra];
      const res = await jest.requireMock('sn-plugin-lib').PluginCommAPI.convertElement2Sticker({elements, stickerPath});
      return {...res, libraryMs: 5, kotlinMs: 2};
    }),
    releaseStrokes: jest.fn(async (fill: string) => {
      if (fill === state.fill) {
        release();
      }
      return {};
    }),
    ...over,
  };
  NativeModules.ToneFillGrid = module;
  return module;
}

describe('making the strokes (TASK-0080)', () => {
  let log: jest.SpyInstance;
  const logged = () => log.mock.calls.map(c => String(c[0]));
  beforeEach(() => {
    log = jest.spyOn(console, 'log').mockImplementation(() => undefined);
    jest.spyOn(Vibration, 'vibrate').mockImplementation(() => undefined);
    jest.spyOn(Vibration, 'cancel').mockImplementation(() => undefined);
    jest.spyOn(global, 'setTimeout').mockImplementation(atOnce as never);
    resetNote();
  });
  afterEach(() => jest.restoreAllMocks());

  describe('in JavaScript, side by side', () => {
    it('works on 25 strokes at once, and keeps the order of the marks when a later one is ready first', async () => {
      note.delay = asked => 100 - asked;
      const lines = some(60);
      const report = await draw([group(lines)]);
      expect(report).toMatchObject({undo: 'works', drawn: 60});
      expect(note.mostMaking).toBe(25);
      expect(marksOf(note.converted[0])).toEqual(lines.map(l => [l.a, l.b]));
    });

    it('writes the three lists of a stroke without waiting for each other', async () => {
      await draw([group(some(1))]);
      expect(MockList.peak).toBe(3);
    });

    it('waits for the calls still running when one stroke is refused, then releases every element', async () => {
      note.refuseStroke = 8;
      // The strokes after the refused one are ready after it.
      note.delay = asked => asked;
      note.noShapes = true;
      await expect(draw([group(some(60))])).rejects.toThrow('createElement failed');
      expect(logged().some(l => l.includes('making the marks failed after 7 of 60: createElement failed for a pen stroke'))).toBe(true);
      // The first 25 were asked for, and no more; the 24 that were made are all released.
      expect(note.asked.stroke).toBe(25);
      expect(note.made).toHaveLength(24);
      expect(note.recycled).toHaveLength(24);
      expect(note.making).toBe(0);
    });

    it('releases a stroke with a refused list only after its other two lists are written', async () => {
      MockList.refusedList = values => values[0] === true;
      note.noShapes = true;
      let writesAtRelease = -1;
      const push = note.recycled.push.bind(note.recycled);
      note.recycled.push = (...els: El[]) => {
        writesAtRelease = note.calls.filter(c => c === 'setRange').length;
        return push(...els);
      };
      await expect(draw([group(some(1))])).rejects.toThrow();
      expect(writesAtRelease).toBe(3);
      expect(note.recycled).toHaveLength(1);
    });
  });

  it('releases by uuid the elements the library gives without a recycle of their own', async () => {
    note.plainElements = true;
    await draw([group(some(3))]);
    expect(note.releasedIds).toEqual(['js-1', 'js-2', 'js-3']);
  });

  describe('through Kotlin', () => {
    const line_ = (start: string) => logged().filter(l => l.startsWith('TFTIME ' + start));
    /** Every fill Kotlin kept something for has been released. */
    const nothingKept = (kotlin: ReturnType<typeof kotlinModule>) => expect([kotlin.state.fill, kotlin.state.kept]).toEqual([null, []]);
    /** Replaces in a triangle, with old tone in it and, in the far corner of the lasso's rectangle, a neighbouring fill's mark. */
    const replaceBesideNeighbour = () => {
      const triangle: OutlineStroke[] = [{points: [{x: 100, y: 100}, {x: 400, y: 100}, {x: 100, y: 400}, {x: 100, y: 100}], widthPx: 3}];
      const neighbour = penMark(3, 370, 395, 'tf1|far222|shape');
      neighbour.stroke!.points.data = [{x: 370, y: 375}, {x: 385, y: 390}, {x: 395, y: 395}];
      note.page = [stroke(1, MAIN), penMark(2, 120), neighbour];
      return drawTone([group(some(6))], FILE, {layer: {kind: 'existing', layerId: TONE}, oldTone: 'replace', region: regionOf(triangle), outlineLayers: [MAIN]});
    };

    it('makes the strokes there and writes the sticker there, also a large fill', async () => {
      const kotlin = kotlinModule();
      const lines = some(250);
      const report = await draw([group(lines)]);
      expect(report).toMatchObject({undo: 'works', drawn: 250});
      expect(note.asked.stroke).toBe(0);
      expect(kotlin.makeStrokes.mock.calls.map(c => [c[0].from, c[0].strokes.length])).toEqual([
        [0, KOTLIN_GROUP],
        [100, KOTLIN_GROUP],
        [200, 50],
      ]);
      expect(marksOf(tagged())).toEqual(lines.map(l => [l.a, l.b]));
      expect(kotlin.writeSticker).toHaveBeenCalledTimes(1);
      expect(note.stickerPath).toBe('/plugin/tone.sticker');
      expect(line_('made 250 pen strokes')[0]).toMatch(/through Kotlin in \d+ ms \(library calls 9 ms, in Kotlin 3 ms\)$/);
      expect(line_('made the sticker')[0]).toMatch(/of 250 marks through Kotlin in \d+ ms \(library calls 5 ms, in Kotlin 2 ms\)$/);
      expect(kotlin.state.released).toHaveLength(1);
      nothingKept(kotlin);
    });

    it('moves the progress bar after each group', async () => {
      kotlinModule();
      const seen: number[] = [];
      setProgressListener((stage: FillStage, _label, fraction) => {
        if (stage === 'make') {
          seen.push(fraction!);
        }
      });
      await draw([group(some(250))]);
      setProgressListener(null);
      expect(seen).toEqual([0, 0.4, 0.8, 1]);
    });

    it('is asked for the same strokes as JavaScript makes: a background, a bent line and a dot', async () => {
      jest.spyOn(Date, 'now').mockReturnValue(1_700_000_000_000);
      jest.spyOn(Math, 'random').mockReturnValue(0.5);
      const groups = () => [group(some(3), 201, 'background'), group([line(120.4, 130.6, 180.2, 170.8), bent, line(250, 250, 250, 250)], 157, 'shape')];
      await draw(groups(), {layer: {kind: 'existing', layerId: TONE}});
      const fields = note.converted[0].map((e: any) => ({
        pageNum: e.pageNum,
        layerNum: e.layerNum,
        thickness: e.thickness,
        penType: e.stroke.penType,
        penColor: e.stroke.penColor,
        userData: e.userData,
        recognizeResult: e.recognizeResult,
        points: e.stroke.points.data,
        pressures: e.stroke.pressures.data,
        flagDraw: e.stroke.flagDraw.data,
      }));
      expect(fields).toHaveLength(6);
      resetNote();
      const kotlin = kotlinModule();
      await draw(groups(), {layer: {kind: 'existing', layerId: TONE}});
      expect(kotlin.sent).toEqual(fields);
    });

    const refusedGroup = (nth: number, why: string) => () => {
      const kotlin = kotlinModule();
      const make = kotlin.makeStrokes.getMockImplementation()!;
      let calls = 0;
      kotlin.makeStrokes.mockImplementation(async request => {
        if (++calls === nth) {
          throw new Error(why);
        }
        return make(request);
      });
      return kotlin;
    };

    it.each([
      ['the plugin host did not load the module ToneFillGrid', () => null],
      ['the module is version 7', () => kotlinModule({version: async () => 7})],
      ['mod.makeStrokes is not a function', () => kotlinModule({makeStrokes: undefined})],
      ['createElement refused', refusedGroup(1, 'createElement refused')],
      ['no answer to setRange of points in 3000 ms', refusedGroup(3, 'no answer to setRange of points in 3000 ms')],
      ['Kotlin keeps 0 strokes after 100', () => kotlinModule({makeStrokes: async () => ({count: 0, libraryMs: 0, kotlinMs: 0})})],
    ])('leaves the pen strokes to JavaScript and says why: %s', async (why, set) => {
      const kotlin = set();
      const report = await draw([group(some(250))]);
      expect(report).toMatchObject({undo: 'works', drawn: 250});
      expect(note.asked).toEqual({stroke: 250, shape: 0});
      expect(line_('fill: the strokes are not made through Kotlin (').some(l => l.includes(why))).toBe(true);
      expect(line_('made the sticker')).toEqual([]);
      expect(logged().some(l => l.includes('Replace finds') || l.includes('replace: finds'))).toBe(false);
      if (kotlin) {
        nothingKept(kotlin as ReturnType<typeof kotlinModule>);
      }
    });

    it.each(['convertElement2Sticker', 'insertSticker'])('makes the strokes again in JavaScript when %s refuses the ones from Kotlin, and keeps undo', async name => {
      const kotlin = kotlinModule();
      note.refuseTimes = {[name]: 1};
      const report = await draw([group(some(6))]);
      expect(report).toMatchObject({undo: 'works', drawn: 6});
      expect(note.asked).toEqual({stroke: 6, shape: 0});
      expect(tagged()).toHaveLength(6);
      expect(kotlin.writeSticker).toHaveBeenCalledTimes(1);
      expect(kotlin.state.released).toHaveLength(1);
      nothingKept(kotlin);
      expect(line_('fill: the elements made through Kotlin were refused')).toHaveLength(1);
    });

    it('makes the pen strokes in JavaScript when the sticker call through Kotlin rejects', async () => {
      const asked: string[] = [];
      const writeSticker = async ({stickerPath}: {stickerPath: string}) => {
        asked.push(stickerPath);
        throw new Error('no answer to convertElement2Sticker');
      };
      const kotlin = kotlinModule({writeSticker});
      expect(await draw([group(some(6))])).toMatchObject({undo: 'works', drawn: 6});
      // The library may still be writing Kotlin's file, so JavaScript writes and places another.
      expect([asked, note.stickerPath]).toEqual([['/plugin/tone.sticker'], '/plugin/tone-js.sticker']);
      expect(note.asked).toEqual({stroke: 6, shape: 0});
      expect(line_('fill: the elements made through Kotlin were refused')[0]).toContain('no answer to convertElement2Sticker');
      nothingKept(kotlin);
    });

    it('writes the sticker once, with the copies of nearby tone after the strokes', async () => {
      const kotlin = kotlinModule();
      const report = await replaceBesideNeighbour();
      expect(report).toMatchObject({undo: 'works', drawn: 6, removed: 1, removeFailed: null});
      expect(kotlin.makeStrokes).toHaveBeenCalledTimes(1);
      expect(kotlin.state.extras).toEqual([1]);
      expect(note.converted).toHaveLength(1);
      expect(note.converted[0]).toHaveLength(7);
      expect(readTag(note.converted[0][6].userData)!.fillId).toBe('far222');
      expect(tagged()).toHaveLength(7);
      // Released once, after the last write.
      expect(kotlin.releaseStrokes).toHaveBeenCalledTimes(1);
      nothingKept(kotlin);
    });

    it('makes the strokes in JavaScript when the write with nearby tone is refused, and still writes the sticker before anything goes', async () => {
      const kotlin = kotlinModule();
      const write = kotlin.writeSticker.getMockImplementation()!;
      let writes = 0;
      kotlin.writeSticker.mockImplementation(async request => (++writes === 1 ? {success: false, error: {code: 1, message: 'refused'}, libraryMs: 0, kotlinMs: 0} : write(request)) as never);
      const report = await replaceBesideNeighbour();
      expect(report).toMatchObject({undo: 'works', drawn: 6, removed: 1, removeFailed: null});
      // The copy, then the fill's six strokes, then the copy again for the new write.
      expect(note.asked).toEqual({stroke: 8, shape: 0});
      expect(note.calls.lastIndexOf('convertElement2Sticker')).toBeLessThan(note.calls.indexOf('deleteLassoElements'));
      expect(tagged()).toHaveLength(7);
      expect(fileCalls()).toEqual([]);
      expect(line_('fill: the elements made through Kotlin were refused')).toHaveLength(1);
      nothingKept(kotlin);
    });

    it('releases what Kotlin keeps when the fill fails', async () => {
      const kotlin = kotlinModule();
      note.refuse = ['modifyLayers', 'insertElements'];
      note.noStrokes = true;
      note.noShapes = true;
      await draw([group(some(6))]).catch(() => undefined);
      nothingKept(kotlin);
      expect(kotlin.state.released).toHaveLength(1);
    });

    it('counts at the next Replace how many marks of a large fill made through Kotlin carry its tag', async () => {
      kotlinModule();
      await draw([group(some(250))]);
      const fillId = readTag(tagged()[0].userData)!.fillId;
      await draw([group(some(3))], {oldTone: 'replace'});
      expect(line_('replace: finds')[0]).toContain(`of the 250 marks of fill ${fillId}, made through Kotlin, by their tag, among what the lasso held`);
      expect(note.calls).not.toContain('getElements');
    });

    it('counts them on the whole page when Replace has to read it', async () => {
      kotlinModule();
      await draw([group(some(6))]);
      const fillId = readTag(tagged()[0].userData)!.fillId;
      note.refuseTimes = {lassoElements: 1};
      await draw([group(some(3))], {oldTone: 'replace'});
      expect(logged()).toContain(`TFTIME replace: finds 6 of the 6 marks of fill ${fillId}, made through Kotlin, by their tag, on the whole page`);
    });
  });
});

describe('nearby tone goes back without being copied (TASK-0091)', () => {
  let log: jest.SpyInstance;
  const logged = () => log.mock.calls.map(c => String(c[0]));
  const line_ = (start: string) => logged().filter(l => l.startsWith('TFTIME ' + start));
  beforeEach(() => {
    log = jest.spyOn(console, 'log').mockImplementation(() => undefined);
    jest.spyOn(Vibration, 'vibrate').mockImplementation(() => undefined);
    jest.spyOn(Vibration, 'cancel').mockImplementation(() => undefined);
    jest.spyOn(global, 'setTimeout').mockImplementation(atOnce as never);
    resetNote();
    held.length = 0;
    change = e => e;
    const api = commApi();
    const real = api.getLassoElements;
    let reads = 0;
    // As the library hands them out: with a uuid, one for each element of each read.
    jest.spyOn(api, 'getLassoElements').mockImplementation(async () => {
      const res: any = await real();
      if (!res.success) {
        return res;
      }
      const read = ++reads;
      held.splice(0, held.length, ...res.result.map((e: El) => change({...e, uuid: `held${read}-${e.numInPage}`} as El)));
      return {...res, result: [...held]};
    });
  });
  afterEach(() => jest.restoreAllMocks());

  const commApi = () => jest.requireMock('sn-plugin-lib').PluginCommAPI;
  /** What the lasso handed over last, the very objects. */
  const held: any[] = [];
  let change: (e: El) => El;
  const nearStroke = (numInPage = 3, x = 370): El => {
    const e = penMark(numInPage, x, 395, 'tf1|far222|shape');
    e.stroke!.points.data = [{x, y: 375}, {x: 385, y: 390}, {x: 395, y: 395}];
    return e;
  };
  const nearLine = (): El => ({
    numInPage: 4,
    layerNum: TONE,
    userData: 'tf1|line22|shape',
    type: 700,
    geometry: {type: 'straightLine', points: [{x: 395, y: 395}, {x: 900, y: 900}], penColor: 157, penType: 10, penWidth: 300},
  });
  const setPage = (...near: El[]) => {
    note.page = [stroke(1, MAIN), penMark(2, 120), ...near];
  };
  // A triangle: the nearby marks lie in the far corner of the lasso's rectangle, outside the area.
  const triangle: OutlineStroke[] = [{points: [{x: 100, y: 100}, {x: 400, y: 100}, {x: 100, y: 400}, {x: 100, y: 100}], widthPx: 3}];
  const replace = () => drawTone([group(some(3))], FILE, {layer: {kind: 'existing', layerId: TONE}, oldTone: 'replace', region: regionOf(triangle), outlineLayers: [MAIN]});
  const releases = (uuid: string) => note.releasedIds.filter(id => id === uuid).length;
  const writes = () => note.calls.filter(c => c === 'convertElement2Sticker').length;
  const fromHeld = (els: El[]) => els.filter((e: any) => String(e.uuid).startsWith('held'));
  /** What was released when each sticker was written. */
  const releasedAtWrite = () => {
    const seen: string[][] = [];
    const api = commApi();
    const real = api.convertElement2Sticker;
    jest.spyOn(api, 'convertElement2Sticker').mockImplementation(async (p: unknown) => {
      seen.push([...note.releasedIds]);
      return real(p);
    });
    return seen;
  };

  it('puts the held stroke in the sticker, on layer 0, makes none for it, and releases it after the write', async () => {
    setPage(nearStroke());
    const seen = releasedAtWrite();
    expect(await replace()).toMatchObject({undo: 'works', removed: 1, removeFailed: null, drawn: 3});
    expect(note.asked).toEqual({stroke: 3, shape: 0});
    const [sent] = fromHeld(note.converted[0]) as any[];
    expect(sent).toMatchObject({uuid: 'held1-3', layerNum: 0, pageNum: 0, userData: 'tf1|far222|shape', thickness: 300});
    expect(sent).not.toHaveProperty('strokePoints');
    // The element the plugin read its own checks from is as it was, with its points.
    const own = held.find(e => e.numInPage === 3);
    expect(own).toMatchObject({layerNum: TONE, strokePoints: [{x: 370, y: 375}, {x: 385, y: 390}, {x: 395, y: 395}]});
    expect(sent).not.toBe(own);
    expect(sent.stroke).not.toBe(own.stroke);
    expect(seen).toHaveLength(1);
    expect(seen[0]).not.toContain('held1-3');
    expect(releases('held1-3')).toBe(1);
    expect(releases('held1-2')).toBe(1);
    expect(note.calls.indexOf('convertElement2Sticker')).toBeLessThan(note.calls.indexOf('deleteLassoElements'));
    expect(tagged()).toHaveLength(4);
    expect(line_('fill: nearby tone for the sticker: 1 strokes as held, 0 marks copied, in ')).toHaveLength(1);
  });

  it('copies a nearby straight line as before, and keeps the order of the nearby marks', async () => {
    setPage(nearStroke(), nearLine());
    expect(await replace()).toMatchObject({undo: 'works', removed: 1, removeFailed: null});
    expect(note.asked).toEqual({stroke: 3, shape: 1});
    expect(note.converted[0].slice(3).map(e => e.userData)).toEqual(['tf1|far222|shape', 'tf1|line22|shape']);
    expect(line_('fill: nearby tone for the sticker: 1 strokes as held, 1 marks copied, in ')).toHaveLength(1);
  });

  it('copies a stroke the lasso handed over without a uuid', async () => {
    change = e => {
      const rest = {...e} as any;
      delete rest.uuid;
      return rest;
    };
    setPage(nearStroke());
    expect(await replace()).toMatchObject({undo: 'works', removed: 1});
    expect(note.asked).toEqual({stroke: 4, shape: 0});
  });

  it('sends the held stroke also after the page was read', async () => {
    setPage(nearStroke());
    note.refuseTimes = {lassoElements: 1};
    expect(await replace()).toMatchObject({undo: 'works', removed: 1, removeFailed: null});
    expect(note.calls).toContain('getElements');
    expect(note.asked).toEqual({stroke: 3, shape: 0});
    expect(fromHeld(note.converted[0])).toHaveLength(1);
    expect(releases('held1-3')).toBe(1);
  });

  it('hands Kotlin the held stroke with the extra elements', async () => {
    const kotlin = kotlinModule();
    setPage(nearStroke());
    expect(await replace()).toMatchObject({undo: 'works', removed: 1});
    expect(note.asked).toEqual({stroke: 0, shape: 0});
    expect(kotlin.state.extras).toEqual([1]);
    expect(kotlin.writeSticker.mock.calls[0][0].extra[0]).toMatchObject({uuid: 'held1-3', layerNum: 0});
    expect(releases('held1-3')).toBe(1);
  });

  it('copies the stroke and writes once more when the sticker with it is refused, before anything is deleted', async () => {
    setPage(nearStroke());
    note.refuseTimes = {convertElement2Sticker: 1};
    const seen = releasedAtWrite();
    expect(await replace()).toMatchObject({undo: 'works', removed: 1, removeFailed: null, drawn: 3});
    expect(writes()).toBe(2);
    expect(note.asked).toEqual({stroke: 4, shape: 0});
    expect(fromHeld(note.converted[0])).toEqual([]);
    // Held until it was refused, released before the copy was written.
    expect(seen.map(ids => ids.includes('held1-3'))).toEqual([false, true]);
    expect(releases('held1-3')).toBe(1);
    expect(note.calls.lastIndexOf('convertElement2Sticker')).toBeLessThan(note.calls.indexOf('deleteLassoElements'));
    expect(line_('fill: the sticker with 1 nearby strokes as held was not written (convertElement2Sticker: ')).toHaveLength(1);
    expect(tagged()).toHaveLength(4);
  });

  it('copies the stroke and keeps the strokes from Kotlin when Kotlin answers that the sticker is refused', async () => {
    const kotlin = kotlinModule();
    setPage(nearStroke());
    note.refuseTimes = {convertElement2Sticker: 1};
    expect(await replace()).toMatchObject({undo: 'works', removed: 1});
    expect(kotlin.makeStrokes).toHaveBeenCalledTimes(1);
    expect(kotlin.writeSticker).toHaveBeenCalledTimes(2);
    expect(note.asked).toEqual({stroke: 1, shape: 0});
    expect(releases('held1-3')).toBe(1);
  });

  it('adds one write, not more, when every sticker is refused', async () => {
    const count = async (uuid: boolean) => {
      resetNote();
      change = e => (uuid ? e : ({...e, uuid: undefined} as El));
      setPage(nearStroke());
      note.refuse = ['convertElement2Sticker'];
      expect(await replace()).toMatchObject({undo: 'refused', removed: 1});
      expect(note.calls).not.toContain('deleteLassoElements');
      return writes();
    };
    const copiesOnly = await count(false);
    expect(await count(true)).toBe(copiesOnly + 1);
  });

  it('copies the marks when the sticker is written again after the delete', async () => {
    setPage(nearStroke());
    note.refuseTimes = {insertSticker: 1};
    expect(await replace()).toMatchObject({undo: 'works', removed: 1, removeFailed: null});
    expect(writes()).toBe(2);
    expect(fromHeld(note.converted[0])).toHaveLength(1);
    expect(fromHeld(note.converted[1])).toEqual([]);
    expect(releases('held1-3')).toBe(1);
    expect(tagged()).toHaveLength(4);
  });

  it('releases the held stroke once when the delete is refused', async () => {
    setPage(nearStroke());
    note.refuse = ['deleteLassoElements'];
    expect(await replace()).toMatchObject({undo: 'refused', removed: 1});
    expect(releases('held1-3')).toBe(1);
  });

  it('releases the held stroke once when the fill stops with an error', async () => {
    setPage(nearStroke());
    note.noStrokes = true;
    note.noShapes = true;
    await expect(replace()).rejects.toThrow('createElement failed');
    expect(releases('held1-3')).toBe(1);
    expect(note.page.map(e => e.numInPage)).toEqual([1, 2, 3]);
  });

  it('releases the held stroke once when a nearby line cannot be copied', async () => {
    setPage(nearStroke(), nearLine());
    note.noShapes = true;
    expect(await replace()).toMatchObject({undo: 'refused'});
    expect(releases('held1-3')).toBe(1);
  });

  describe('the next Replace', () => {
    const checked = () => line_('replace: of the ');
    const second = async (edit: () => void = () => undefined) => {
      setPage(nearStroke(), nearStroke(5, 372));
      expect(await replace()).toMatchObject({undo: 'works', removed: 1});
      edit();
      note.calls.length = 0;
      log.mockClear();
      expect(await replace()).toMatchObject({undo: 'works'});
      return [...note.calls];
    };
    const sentBack = () => note.page.filter(e => e.userData === 'tf1|far222|shape');

    it('finds them unchanged', async () => {
      await second();
      expect(checked()).toEqual(['TFTIME replace: of the 2 nearby strokes that went back as held, 2 unchanged, 0 missing, 0 different, among what the lasso held']);
    });

    it('counts one that is gone and one that looks different', async () => {
      await second(() => {
        const [first, other] = sentBack();
        note.page = note.page.filter(e => e !== first);
        other.stroke = {...other.stroke!, penColor: 0};
      });
      expect(checked()[0]).toContain('0 unchanged, 1 missing, 1 different');
    });

    it('counts them on the whole page when it has to read it', async () => {
      await second(() => {
        note.refuseTimes = {lassoElements: 1};
      });
      expect(checked()[0]).toContain('2 unchanged, 0 missing, 0 different, on the whole page');
    });

    it('makes no device call of its own', async () => {
      const withCheck = await second();
      expect(checked()).toHaveLength(1);
      resetNote();
      setPage(nearStroke(), nearStroke(5, 372));
      await replace();
      forgetKotlinFill();
      note.calls.length = 0;
      log.mockClear();
      await replace();
      expect(checked()).toEqual([]);
      expect(note.calls).toEqual(withCheck);
    });
  });
});

describe('a fill that costs undo or the old tone (TASK-0101)', () => {
  beforeEach(() => {
    jest.spyOn(console, 'log').mockImplementation(() => undefined);
    jest.spyOn(Vibration, 'vibrate').mockImplementation(() => undefined);
    jest.spyOn(Vibration, 'cancel').mockImplementation(() => undefined);
    jest.spyOn(global, 'setTimeout').mockImplementation(atOnce as never);
    resetNote();
  });
  afterEach(() => jest.restoreAllMocks());

  /** Refuses to close the selection that holds the placed sticker, this many times. */
  const refuseStickerClose = (times: number) => {
    const api = jest.requireMock('sn-plugin-lib').PluginCommAPI;
    const real = api.setLassoBoxState;
    jest.spyOn(api, 'setLassoBoxState').mockImplementation((...args: unknown[]) => {
      if (note.before && times > 0) {
        times--;
        note.calls.push('setLassoBoxState');
        return Promise.resolve({success: false, error: {code: 1, message: 'refused'}});
      }
      return real(...args);
    });
  };
  const closesAfterSticker = () => note.calls.slice(note.calls.indexOf('insertSticker')).filter(c => c === 'setLassoBoxState').length;

  it('closes the selection once more when the first close is refused, and keeps undo', async () => {
    refuseStickerClose(1);
    const report = await draw([group(some(5))]);
    expect(closesAfterSticker()).toBe(2);
    expect(report).toMatchObject({undo: 'works', drawn: 5});
    undoOnce();
    undoOnce();
    expect(note.page).toEqual([stroke(1, MAIN)]);
  });

  it('keeps the marks and logs why when the selection does not close', async () => {
    refuseStickerClose(2);
    const report = await draw([group(some(5))]);
    expect(closesAfterSticker()).toBe(2);
    expect(report).toMatchObject({undo: 'works', drawn: 5, leftOnLayer: false, reloaded: true, error: null});
    expect(tagged()).toHaveLength(5);
    expect(openLayerId()).toBe(MAIN);
    expect(note.calls).toContain('saveCurrentNote');
    expect(fileCalls()).toEqual([]);
    expect(endLine()).toContain('undo works (the selection could not be closed: refused (code 1))');
  });

  it('logs the refused undo of a warned fill that removed no old tone', async () => {
    note.refuse = ['insertSticker'];
    const report = await drawTone([group(some(5))], FILE, {layer: {kind: 'existing', layerId: TONE}, oldTone: 'replace', region: REGION, outlineLayers: [TONE]});
    expect(report).toMatchObject({undo: 'refused', removed: 0, drawn: 5, reloaded: true});
    expect(endLine()).toContain('undo refused (insertSticker: refused (code 1))');
  });

  /** Old tone and a stroke of the user's in the area, so the old tone goes by way of the note's file. */
  const oldToneThroughFile = () => {
    note.page = [stroke(1, MAIN), penMark(7, 200), {numInPage: 9, layerNum: TONE, userData: '', type: 0, geometry: {points: [{x: 150, y: 300}, {x: 180, y: 320}]}}];
  };

  it.each<[string, () => unknown, string]>([
    ['no mark can be made', () => Object.assign(note, {noStrokes: true, noShapes: true}), 'createElement'],
    ['the insert is refused', () => (note.refuse = ['insertElements']), 'insertElements failed: refused (code 1)'],
  ])('logs that the old tone is gone, reloads and opens the user\'s layer, when %s', async (_why, refuse, reason) => {
    oldToneThroughFile();
    refuse();
    const report = await draw([group(some(3))], {oldTone: 'replace'});
    expect(report).toMatchObject({removed: 1, drawn: 0, requested: 3, reloaded: true, leftOnLayer: false});
    expect(note.calls).toContain('reloadFile');
    expect(openLayerId()).toBe(MAIN);
    expect(report.error).toContain(reason);
    expect(endLine()).toContain('0 of 3 marks on "Tone"');
    expect(endLine()).toContain('1 old marks removed');
    expect(endLine()).toContain(reason);
  });

  it('logs the same when the lasso took the old tone and no new mark goes in after it', async () => {
    note.page = [stroke(1, MAIN), penMark(7, 200)];
    note.refuse = ['insertSticker', 'insertElements'];
    const report = await draw([group(some(3))], {oldTone: 'replace'});
    expect(note.calls).toContain('deleteLassoElements');
    expect(report).toMatchObject({removed: 1, drawn: 0, reloaded: true, leftOnLayer: false});
    expect(report.error).toBe('insertElements failed: refused (code 1)');
    expect(endLine()).toContain('1 old marks removed');
    expect(endLine()).toContain('insertElements failed: refused (code 1)');
  });

  it('logs that nearby tone is gone when it cannot be put back', async () => {
    // The mark in the rectangle's far corner is a neighbour's: the lasso takes it with the old tone.
    const triangle: OutlineStroke[] = [{points: [{x: 100, y: 100}, {x: 400, y: 100}, {x: 100, y: 400}, {x: 100, y: 100}], widthPx: 3}];
    note.page = [stroke(1, MAIN), penMark(7, 200), penMark(6, 370, 395, 'tf1|zzzzzz|shape')];
    note.refuse = ['insertSticker'];
    const api = jest.requireMock('sn-plugin-lib').PluginFileAPI;
    const real = api.insertElements;
    let inserts = 0;
    jest.spyOn(api, 'insertElements').mockImplementation((...args: unknown[]) =>
      ++inserts === 1 ? Promise.resolve({success: false, error: {code: 1, message: 'refused'}}) : real(...args),
    );
    const report = await drawTone([group(some(3))], FILE, {layer: {kind: 'existing', layerId: TONE}, oldTone: 'replace', region: regionOf(triangle), outlineLayers: [MAIN]});
    expect(report).toMatchObject({undo: 'refused', removed: 1, drawn: 3});
    // The first insert was the nearby mark going back, and it was refused.
    expect(inserts).toBe(2);
    expect(report.removeFailed).toBe('Nearby tone could not be put back: refused (code 1)');
    expect(endLine()).toContain('(remove failed: Nearby tone could not be put back: refused (code 1))');
    expect(unfinishedText(report)).toBe(NEARBY_LOST_TEXT);
  });

  it('logs that the note was not reloaded and that the tone\'s layer is still open', async () => {
    oldToneThroughFile();
    note.refuse = ['insertElements', 'reloadFile'];
    const api = jest.requireMock('sn-plugin-lib').PluginFileAPI;
    const real = api.modifyLayers;
    jest.spyOn(api, 'modifyLayers').mockImplementation((...args: unknown[]) =>
      (args[2] as typeof note.layers).find(l => l.isCurrentLayer)!.layerId === MAIN ? Promise.resolve({success: false, error: {code: 1, message: 'refused'}}) : real(...args),
    );
    const report = await draw([group(some(3))], {oldTone: 'replace'});
    expect(report).toMatchObject({reloaded: false, leftOnLayer: true, error: 'insertElements failed: refused (code 1)'});
    expect(deviceLog()).toContain('TFTIME fill: reloadFile refused: refused (code 1)');
    expect(endLine()).toContain(', left on the tone layer, reload failed, insertElements failed: refused (code 1)');
  });
});

describe('a large fill refused halfway (TASK-0102)', () => {
  beforeEach(() => {
    jest.spyOn(console, 'log').mockImplementation(() => undefined);
    jest.spyOn(Vibration, 'vibrate').mockImplementation(() => undefined);
    jest.spyOn(Vibration, 'cancel').mockImplementation(() => undefined);
    jest.spyOn(global, 'setTimeout').mockImplementation(atOnce as never);
    resetNote();
  });
  afterEach(() => jest.restoreAllMocks());

  it('keeps the first insert call\'s marks, says how many, and does not draw the fill again', async () => {
    const count = INSERT_PROBE_MIN + 50;
    note.refuse = ['insertSticker'];
    const api = jest.requireMock('sn-plugin-lib').PluginFileAPI;
    const real = api.insertElements;
    let inserts = 0;
    jest.spyOn(api, 'insertElements').mockImplementation((...args: unknown[]) => {
      if (++inserts === 2) {
        note.calls.push('insertElements');
        return Promise.resolve({success: false, error: {code: 1, message: 'refused'}});
      }
      return real(...args);
    });
    const report = await draw([group(some(count))]);
    expect(tagged()).toHaveLength(INSERT_PROBE);
    expect(report).toMatchObject({requested: count, drawn: INSERT_PROBE, error: 'insertElements failed: refused (code 1)'});
    expect(inserts).toBe(2);
    expect(endLine()).toContain(`${INSERT_PROBE} of ${count} marks on "Tone"`);
    expect(endLine()).toContain('insertElements failed: refused (code 1)');
  });
});


describe('what a fill that did not go as asked leaves in the device log (TASK-0104)', () => {
  beforeEach(() => {
    jest.spyOn(console, 'log').mockImplementation(() => undefined);
    jest.spyOn(Vibration, 'vibrate').mockImplementation(() => undefined);
    jest.spyOn(Vibration, 'cancel').mockImplementation(() => undefined);
    jest.spyOn(global, 'setTimeout').mockImplementation(atOnce as never);
    resetNote();
  });
  afterEach(() => jest.restoreAllMocks());

  it('says why the fill stopped with nothing drawn', async () => {
    note.refuse = ['saveCurrentNote'];
    await expect(draw([group(some(3))])).rejects.toThrow('nothing was drawn');
    expect(deviceLog().some(l => l.startsWith('TFTIME fill: stopped by an error after ') && l.includes('Could not save the note first'))).toBe(true);
  });

  it('says how long the tablet slept', async () => {
    let now = 1_000_000;
    jest.spyOn(Date, 'now').mockImplementation(() => now);
    const api = jest.requireMock('sn-plugin-lib').PluginCommAPI;
    const real = api.insertSticker;
    jest.spyOn(api, 'insertSticker').mockImplementation((...args: unknown[]) => {
      now += 60_000;
      return real(...args);
    });
    const report = await draw([group(some(3))]);
    expect(report.asleepMs).toBeGreaterThan(0);
    expect(endLine()).toContain(`, asleep ${report.asleepMs} ms,`);
  });
});

describe('a fill lands right however the note and the tablet are held (TASK-0121)', () => {
  let log: jest.SpyInstance;
  const logged = () => log.mock.calls.map(c => String(c[0]));
  const sizeLines = () => logged().filter(l => l.startsWith('TFTIME fill: sticker size '));
  beforeEach(() => {
    log = jest.spyOn(console, 'log').mockImplementation(() => undefined);
    jest.spyOn(Vibration, 'vibrate').mockImplementation(() => undefined);
    jest.spyOn(Vibration, 'cancel').mockImplementation(() => undefined);
    jest.spyOn(global, 'setTimeout').mockImplementation(atOnce as never);
    resetNote();
  });
  afterEach(() => jest.restoreAllMocks());

  type Holding = 'upright' | 'sideways';
  type Page = {width: number; height: number};
  const PAGES: [number, number][] = [[1920, 2560], [2560, 1920], [1404, 1872], [1872, 1404]];
  const set = (width: number, height: number, holding: Holding) => {
    note.size = {width, height};
    note.holding = holding;
  };
  const fill = (groups: FillGroup[], opts: {oldTone?: OldTone; region?: Region} = {}) =>
    drawTone(groups, {...FILE, size: note.size}, {layer: {kind: 'existing', layerId: TONE}, oldTone: opts.oldTone ?? 'keep', region: opts.region ?? REGION, outlineLayers: [MAIN]});

  const FILLS: Record<string, (page: Page) => ToneMark[]> = {
    'the whole page': ({width: w, height: h}) => [
      ...Array.from({length: 10}, (_, i) => line(0, (i * (h - 1)) / 9, w - 1, (i * (h - 1)) / 9)),
      ...Array.from({length: 5}, (_, i) => line((i * (w - 1)) / 4, 0, (i * (w - 1)) / 4, h - 1)),
    ],
    'the middle': ({width: w, height: h}) => Array.from({length: 8}, (_, i) => line(w / 2 - 200, h / 2 - 150 + i * 40, w / 2 + 200, h / 2 - 100 + i * 40)),
    'a few dots': () => [line(500, 700, 501, 700), line(520, 712, 521, 712), line(540, 700, 541, 700)],
    'the right edge': ({width: w}) => Array.from({length: 8}, (_, i) => line(w - 120, 300 + i * 40, w - 1, 330 + i * 40)),
    // Smaller than the box adds to it: only the sticker's own size tells whether it was placed smaller.
    'one dot': () => [line(500, 700, 501, 700)],
    'a few dots at the right edge': ({width: w}) => [line(w - 30, 700, w - 29, 700), line(w - 4, 712, w - 3, 712)],
  };

  /** Every mark of these groups is on the page: each point within 2 pixels of its place, the pen as wide (within half a pixel). */
  const landed = (els: El[], groups: FillGroup[]) => {
    const wanted = drawnGroups(groups).map(m => ({points: m.element.kind === 'line' ? [m.element.a, m.element.b] : m.element.points, width: penWidthFor(m.element.widthPx)}));
    expect(els).toHaveLength(wanted.length);
    els.forEach((el, i) => {
      const points = pathOf(el);
      expect(points).toHaveLength(wanted[i].points.length);
      points.forEach((p, k) => {
        expect(Math.abs(p.x - wanted[i].points[k].x)).toBeLessThanOrEqual(2);
        expect(Math.abs(p.y - wanted[i].points[k].y)).toBeLessThanOrEqual(2);
      });
      expect(Math.abs((el.thickness ?? el.geometry.penWidth!) - wanted[i].width)).toBeLessThanOrEqual(48);
    });
  };

  describe.each(PAGES)('on a page of %i × %i', (width, height) => {
    describe.each<Holding>(['upright', 'sideways'])('with the tablet %s', holding => {
      it.each(Object.keys(FILLS))('puts every mark in its place for %s', async name => {
        set(width, height, holding);
        const groups = [group(FILLS[name](note.size))];
        const report = await fill(groups);
        expect(report).toMatchObject({undo: 'works', leftOnLayer: false, error: null});
        landed(tagged(), groups);
        expect(note.calls.filter(c => c === 'insertSticker')).toHaveLength(1);
        expect(note.calls.indexOf('getStickerSize')).toBeLessThan(note.calls.indexOf('insertSticker'));
      });
    });
  });

  it('asks the box to the sticker\'s size only when it was placed smaller, and logs one line about it', async () => {
    const groups = [group(FILLS['the middle']({width: 1920, height: 2560}))];
    const api = jest.requireMock('sn-plugin-lib').PluginCommAPI;
    const resize = jest.spyOn(api, 'resizeLassoRect');
    set(1920, 2560, 'upright');
    await fill(groups);
    // Upright both ways: the box keeps the size it has and goes by the middle of the marks.
    expect(resize.mock.calls).toEqual([[{left: 752, top: 1122, right: 1168, bottom: 1468}]]);
    expect(sizeLines()).toEqual([
      'TFTIME fill: sticker size {"width":416,"height":346}, box {"left":752,"top":1107,"right":1168,"bottom":1453}, placed at share 1, box asked for {"left":752,"top":1122,"right":1168,"bottom":1468}',
    ]);
    resize.mockClear();
    log.mockClear();
    set(1920, 2560, 'sideways');
    await fill(groups);
    expect(resize.mock.calls).toEqual([[{left: 752, top: 1122, right: 1168, bottom: 1469}]]);
    expect(sizeLines()).toEqual([expect.stringContaining('placed at share 0.75, box asked for {"left":752,"top":1122,"right":1168,"bottom":1469}')]);
  });

  it('makes the same calls on the page as without the page\'s size, with note and tablet upright, but for asking the size', async () => {
    const groups = [group(FILLS['the middle']({width: 1920, height: 2560}))];
    const api = jest.requireMock('sn-plugin-lib').PluginCommAPI;
    const resize = jest.spyOn(api, 'resizeLassoRect');
    await drawTone(groups, FILE, {layer: {kind: 'existing', layerId: TONE}, oldTone: 'keep', region: REGION, outlineLayers: [MAIN]});
    const before = {calls: note.calls, resize: [...resize.mock.calls], marks: marksOf(tagged())};
    resetNote();
    resize.mockClear();
    await fill(groups);
    expect(note.calls).toEqual(before.calls);
    expect(resize.mock.calls).toEqual(before.resize);
    expect(marksOf(tagged())).toEqual(before.marks);
  });

  it('changes nothing where the page\'s size is not known', async () => {
    set(1920, 2560, 'sideways');
    const report = await drawTone([group(FILLS['the middle'](note.size))], FILE, {layer: {kind: 'existing', layerId: TONE}, oldTone: 'keep', region: REGION, outlineLayers: [MAIN]});
    const box = boundsOf(tagged());
    expect(box.right - box.left).toBeCloseTo(300);
    expect(report).toMatchObject({undo: 'works', error: null});
    // Placing the sticker is a step of its own, as on the tablet.
    while (tagged().length > 0 && note.undo.length > 0) {
      undoOnce();
    }
    expect(tagged()).toEqual([]);
  });

  describe.each(['refused', 'throws', 'never'] as const)('when getStickerSize is %s', how => {
    it.each<[number, number, Holding]>([
      [1920, 2560, 'sideways'],
      [2560, 1920, 'upright'],
      [2560, 1920, 'sideways'],
      [1920, 2560, 'upright'],
      [1872, 1404, 'upright'],
    ])('still lands the fill on %i × %i with the tablet %s', async (width, height, holding) => {
      for (const name of ['the whole page', 'the middle', 'the right edge']) {
        resetNote();
        set(width, height, holding);
        if (how === 'refused') {
          note.refuse = ['getStickerSize'];
        } else {
          note.stickerSizeFails = how;
        }
        log.mockClear();
        const groups = [group(FILLS[name](note.size))];
        expect(await fill(groups)).toMatchObject({undo: 'works', error: null});
        landed(tagged(), groups);
        expect(sizeLines()).toEqual([expect.stringContaining('sticker size null')]);
        const why = {refused: 'getStickerSize gave no size: refused', throws: 'getStickerSize failed: native error', never: 'getStickerSize did not answer in 2000 ms'}[how];
        expect(logged().filter(l => l.includes(why))).toHaveLength(1);
      }
    });
  });

  it('writes the sticker at the left edge only when the marks reach past the short side of a sideways page', async () => {
    const wrote = () => boundsOf(note.converted[note.converted.length - 1]);
    set(2560, 1920, 'sideways');
    await fill([group([line(1500, 100, 1900, 200)])]);
    expect(wrote().left).toBe(1500);
    await fill([group([line(1500, 100, 2100.5, 200)])]);
    expect(wrote()).toMatchObject({left: 0, right: 600.5});
    set(1920, 2560, 'sideways');
    await fill([group([line(1500, 100, 1919, 2500)])]);
    expect(wrote().left).toBe(1500);
  });

  it('writes the moved marks through Kotlin too', async () => {
    const kotlin = kotlinModule();
    set(2560, 1920, 'upright');
    const groups = [group(FILLS['the right edge'](note.size))];
    expect(await fill(groups)).toMatchObject({undo: 'works'});
    expect(kotlin.writeSticker).toHaveBeenCalledTimes(1);
    expect(Math.min(...kotlin.sent.flatMap(spec => spec.points.map((p: Pt) => p.x)))).toBe(0);
    landed(tagged(), groups);
  });

  describe.each<[number, number, Holding]>([
    [1920, 2560, 'upright'],
    [1920, 2560, 'sideways'],
    [2560, 1920, 'upright'],
    [2560, 1920, 'sideways'],
  ])('Replace on a page of %i × %i with the tablet %s', (width, height, holding) => {
    const triangle: OutlineStroke[] = [{points: [{x: 100, y: 100}, {x: 400, y: 100}, {x: 100, y: 400}, {x: 100, y: 100}], widthPx: 3}];
    const area = regionOf(triangle);
    /** A neighbouring fill's pen stroke and straight line, in the far corner of the lasso's rectangle. The line reaches to `to`. */
    const nearby = (to: number): El[] => {
      const pen = penMark(3, 370, 395, 'tf1|far222|shape');
      pen.stroke!.points.data = [{x: 370, y: 375}, {x: 385, y: 390}, {x: 395, y: 395}];
      const straight: El = {numInPage: 4, layerNum: TONE, userData: 'tf1|line22|shape', type: 700, geometry: {type: 'straightLine', points: [{x: 395, y: 395}, {x: to, y: 900}], penColor: 157, penType: 10, penWidth: 300}};
      return [pen, straight];
    };
    const groups = () => [
      group([line(120, 130, 250, 140), line(120, 160, 220, 170)], 201, 'background'),
      group([line(130, 135, 200, 200), line(150, 135, 151, 135)], 157, 'shape'),
    ];
    /** As the library hands the lasso's elements out: with a uuid, so a pen stroke can be held for the sticker. */
    beforeEach(() => {
      const api = jest.requireMock('sn-plugin-lib').PluginCommAPI;
      const real = api.getLassoElements;
      jest.spyOn(api, 'getLassoElements').mockImplementation(async () => {
        const res: any = await real();
        return res.success ? {...res, result: res.result.map((e: El) => ({...e, uuid: 'held-' + e.numInPage}))} : res;
      });
    });
    const heldInSticker = () => note.converted[note.converted.length - 1].filter((e: any) => String(e.uuid).startsWith('held'));
    const sameAs = (mark: El, was: El) => {
      const now = pathOf(mark);
      pathOf(was).forEach((p, i) => {
        expect(Math.abs(now[i].x - p.x)).toBeLessThanOrEqual(2);
        expect(Math.abs(now[i].y - p.y)).toBeLessThanOrEqual(2);
      });
      expect(Math.abs((mark.thickness ?? mark.geometry.penWidth!) - (was.thickness ?? was.geometry.penWidth!))).toBeLessThanOrEqual(48);
    };

    it.each([900, 2300])('gives nearby tone that reaches to x = %i its size and place back with the rest', async to => {
      set(width, height, holding);
      note.page = [stroke(1, MAIN), penMark(2, 120), ...nearby(to)];
      const [pen, straight] = nearby(to);
      expect(await fill(groups(), {oldTone: 'replace', region: area})).toMatchObject({undo: 'works', removed: 1, removeFailed: null});
      const now = tagged();
      expect(now).toHaveLength(6);
      sameAs(now.find(e => e.userData === 'tf1|far222|shape')!, pen);
      sameAs(now.find(e => e.userData === 'tf1|line22|shape')!, straight);
      landed(now.filter(e => !['tf1|far222|shape', 'tf1|line22|shape'].includes(e.userData)), groups());
      // A held stroke cannot be moved, so a sticker that is moved left takes a moved copy of it.
      const moved = width > height && to > height;
      expect(heldInSticker()).toHaveLength(moved ? 0 : 1);
      if (moved) {
        expect(boundsOf(note.converted[0]).left).toBeLessThan(1);
      }
    });

    it('takes a second fill over the first, which had to grow back, and undo brings the first one back', async () => {
      set(width, height, holding);
      note.page = [stroke(1, MAIN)];
      await fill(groups(), {region: area});
      const first = marksOf(tagged());
      const report = await fill(groups(), {oldTone: 'replace', region: area});
      expect(report).toMatchObject({undo: 'works', removed: 4, removeFailed: null, drawn: 4});
      expect(fileCalls()).toEqual([]);
      landed(tagged(), groups());
      // The second fill: the sticker is one step, the old tone's delete another.
      while (tagged().length > 0) {
        undoOnce();
      }
      while (tagged().length === 0) {
        undoOnce();
      }
      expect(marksOf(tagged())).toEqual(first);
      expect(note.page).toContainEqual(stroke(1, MAIN));
    });
  });
});
