/**
 * The screen asks the Kotlin module for Shape tone's area and Edge tone's band, and falls back to the JavaScript (TASK-0054).
 * The module here is a fake that answers from the JavaScript's own search, packed the way the Kotlin packs it, so the test
 * shows what the screen does with a module's answer, not what the Kotlin gives (the shared fixtures check that).
 */
/* eslint-disable no-bitwise -- packing bits needs shifts and masks */
import {NativeModules} from 'react-native';

jest.mock('sn-plugin-lib', () => ({PluginCommAPI: {}, PluginFileAPI: {}, PluginManager: {}, PluginNoteAPI: {}}));

import {
  DEFAULT_EDGE_SETTINGS,
  DEFAULT_SETTINGS,
  backgroundLines,
  edgeBackgroundLines,
  compareLinesOnScreen,
  createPictureMaker,
  keptPictureOf,
  noteWanted,
  shadeBackgroundLines,
  tapLine,
  type NativePictures,
  type PictureMarks,
  type WantedPicture,
  bringUpToDate,
  bringUpToDateLater,
  currentWork,
  forgetWork,
  resetNativeComparison,
  runInTurns,
  sampleBox,
  toneSampleScene,
  workKeys,
  type EdgeSettings,
  type NativeSource,
  type ScreenKind,
  type ToneSettings,
  type WorkInputs,
  type WorkStore,
} from '../src/plan';
import {edgeScene} from '../testing/edgeScene';
import {NATIVE_VERSION, readNativeGrid} from '../src/supernote';
import {
  areaGridOf,
  edgeBandFrom,
  edgeGridOf,
  edgeGroundDetails,
  edgeLines,
  findEdgeGround,
  findInsideBoth,
  isBentLine,
  linesFromNative,
  toneLines,
  usableStrokes,
  type NativePackedLines,
  type NativeToneAnswer,
  type NativeToneRequest,
  type ToneLine,
  type EdgeBandCells,
  type EdgeGround,
  type NativeEdgeAnswer,
  type NativeEdgeBandAnswer,
  type NativeEdgeLinesRequest,
  type NativeGrid,
  type NativeInsideSide,
  type NativeRegion,
  type OutlineStroke,
  type Region,
} from '../src/tone';

const PAGE = {width: 1404, height: 1872};
const BOX = sampleBox(780, 180);
const SQUARE: OutlineStroke[] = [
  {
    points: [
      {x: 400, y: 500},
      {x: 800, y: 500},
      {x: 800, y: 900},
      {x: 400, y: 900},
      {x: 400, y: 500},
    ],
    widthPx: 3,
  },
];
const EDGE_SCENE = edgeScene(BOX);
const EDGE_DRAWING: OutlineStroke[] = EDGE_SCENE.strokes.map(s => ({...s, points: s.points.map(p => ({x: p.x + 300, y: p.y + 800}))}));

// ---- What the module sends, packed here the way the Kotlin packs it ----
function packBits(cells: Uint8Array): Buffer {
  const out = Buffer.alloc(Math.ceil(cells.length / 8));
  for (let i = 0; i < cells.length; i++) {
    if (cells[i] === 1) {
      out[i >> 3] |= 1 << (i & 7);
    }
  }
  return out;
}
function packInts(values: ArrayLike<number>): Buffer {
  const out = Buffer.alloc(values.length * 4);
  for (let i = 0; i < values.length; i++) {
    out.writeInt32LE(values[i], i * 4);
  }
  return out;
}
function packDoubles(values: ArrayLike<number>): Buffer {
  const out = Buffer.alloc(values.length * 8);
  for (let i = 0; i < values.length; i++) {
    out.writeDoubleLE(values[i], i * 8);
  }
  return out;
}
function packRuns(values: Int32Array): Buffer {
  const runs: number[] = [];
  let i = 0;
  while (i < values.length) {
    let j = i;
    while (j < values.length && values[j] === values[i]) {
      j++;
    }
    runs.push(values[i], j - i);
    i = j;
  }
  return packInts(runs);
}
function distinct(grids: (Uint8Array | null)[]): {list: Uint8Array[]; of: number[]} {
  const list: Uint8Array[] = [];
  const of = grids.map(g => {
    if (!g) {
      return -1;
    }
    let at = list.indexOf(g);
    if (at < 0) {
      list.push(g);
      at = list.length - 1;
    }
    return at;
  });
  return {list, of};
}
/** Lines packed as ToneFillLines.pack packs them. */
function packLines(lines: ToneLine[]): NativePackedLines {
  const kinds: number[] = [];
  const widths: number[] = [];
  const points: number[] = [];
  for (const line of lines) {
    const through = isBentLine(line) ? line.points : [line.a, line.b];
    kinds.push(!isBentLine(line) ? 0 : line.closed ? -through.length : through.length);
    widths.push(line.widthPx);
    for (const p of through) {
      points.push(p.x, p.y);
    }
  }
  return {kinds: packInts(kinds).toString('base64'), widths: packDoubles(widths).toString('base64'), points: packDoubles(points).toString('base64')};
}

function regionOf(region: Region, areas: number): NativeRegion {
  let count = 0;
  for (const c of region.cells) {
    count += c;
  }
  return {
    cols: region.cols,
    rows: region.rows,
    originX: region.origin.x,
    originY: region.origin.y,
    left: region.bounds.left,
    top: region.bounds.top,
    right: region.bounds.right,
    bottom: region.bounds.bottom,
    count,
    areas,
    cells: packBits(region.cells).toString('base64'),
    ...(region.parts ? {parts: region.parts.map(p => regionOf(p, p.areas))} : {}),
  };
}

/** The area the module's answers carry in "areas", where the JavaScript says 1: a way to see whose answer the screen used. */
const NATIVE_AREAS = 99;

type Fake = NativeGrid & {
  calls: {findInside: number; findEdge: number; bandCells: number; toneLines: number; edgeLines: number};
  /** The requests toneLines was given. */
  requests: NativeToneRequest[];
  /** The requests edgeLines was given. */
  edgeRequests: NativeEdgeLinesRequest[];
  /** How often the screen read each large part of findEdge's and bandCells' answers. */
  unpacked: Record<string, number>;
  /** The module forgets every area it holds. */
  dropAreas: () => void;
  /** Holds the next toneLines answer until release() is called. */
  holdLines: () => {release: () => void};
  /** Changes the answer of the next toneLines. */
  changeLines: (change: (answer: NativeToneAnswer) => void) => void;
  /** toneLines, and only it, rejects with this from now on. */
  failLinesWith: (message: string) => void;
  /** The module forgets every band it holds, as when it keeps only the last few. */
  dropAll: () => void;
  /** Holds the next findInside answer until release() is called. */
  hold: () => {release: () => void};
  /** Changes the answer of the next findInside. */
  changeArea: (change: (answer: Awaited<ReturnType<NativeGrid['findInside']>>) => void) => void;
  failWith: (message: string) => void;
};

function fakeModule(): Fake {
  const calls = {findInside: 0, findEdge: 0, bandCells: 0, toneLines: 0, edgeLines: 0};
  const requests: NativeToneRequest[] = [];
  const edgeRequests: NativeEdgeLinesRequest[] = [];
  const unpacked: Record<string, number> = {};
  /** The answer with a count of the reads of each named part. */
  const counting = <T extends object>(answer: T, parts: (keyof T & string)[]): T => {
    for (const part of parts) {
      const value = answer[part];
      unpacked[part] = 0;
      Object.defineProperty(answer, part, {
        enumerable: true,
        get: () => {
          unpacked[part]++;
          return value;
        },
      });
    }
    return answer;
  };
  const areas = new Map<number, (underInk: boolean) => Region>();
  let linesGate: Promise<void> | null = null;
  let linesChange: ((answer: NativeToneAnswer) => void) | null = null;
  let linesFailure: string | null = null;
  const kept = new Map<number, EdgeGround>();
  let nextId = 1;
  let gate: Promise<void> | null = null;
  let change: ((answer: Awaited<ReturnType<NativeGrid['findInside']>>) => void) | null = null;
  let failure: string | null = null;
  const sideOf = (r: ReturnType<ReturnType<typeof findInsideBoth>>): NativeInsideSide => (r.ok ? {status: 'ok', ...regionOf(r.region, NATIVE_AREAS)} : {status: r.reason});
  return {
    calls,
    requests,
    edgeRequests,
    unpacked,
    async edgeLines(bandId, request): Promise<NativeToneAnswer> {
      calls.edgeLines++;
      edgeRequests.push(request);
      if (failure || linesFailure) {
        throw new Error(failure ?? linesFailure!);
      }
      const ground = kept.get(bandId);
      if (!ground) {
        throw Object.assign(new Error('the band is no longer kept'), {code: 'E_TONE_BAND_GONE'});
      }
      const waiting = linesGate;
      linesGate = null;
      if (waiting) {
        await waiting;
      }
      const bandFor = (underInk: boolean) => edgeBandFrom(underInk ? ground : ground.forInk(false), {boundary: request.boundary, core: request.core});
      const tone = edgeLines(bandFor(request.underInk), request.options);
      const background = request.background ? edgeBackgroundLines(bandFor(request.backgroundUnderInk), {pattern: 'lines', background: 0}) : [];
      const answer = {ms: 13, marksId: nextId++, tone: packLines(tone), background: packLines(background)};
      if (linesChange) {
        linesChange(answer);
        linesChange = null;
      }
      return answer;
    },
    dropAreas: () => areas.clear(),
    holdLines: () => {
      let release: () => void = () => undefined;
      linesGate = new Promise<void>(resolve => {
        release = resolve;
      });
      return {release};
    },
    changeLines: c => {
      linesChange = c;
    },
    failLinesWith: message => {
      linesFailure = message;
    },
    async toneLines(areaId, request): Promise<NativeToneAnswer> {
      calls.toneLines++;
      requests.push(request);
      if (failure || linesFailure) {
        throw new Error(failure ?? linesFailure!);
      }
      const area = areas.get(areaId);
      if (!area) {
        throw Object.assign(new Error('the area is no longer kept'), {code: 'E_TONE_AREA_GONE'});
      }
      const waiting = linesGate;
      linesGate = null;
      if (waiting) {
        await waiting;
      }
      const tone = toneLines(area(request.underInk), request.options);
      const under = request.background === 'none' ? null : area(request.backgroundUnderInk);
      const background = !under
        ? []
        : request.background === 'whole'
          ? backgroundLines(under, {pattern: 'lines', background: 0})
          : shadeBackgroundLines(under, request.options.fade);
      const answer = {ms: 13, marksId: nextId++, tone: packLines(tone), background: packLines(background)};
      if (linesChange) {
        linesChange(answer);
        linesChange = null;
      }
      return answer;
    },
    dropAll: () => kept.clear(),
    hold: () => {
      let release: () => void = () => undefined;
      gate = new Promise<void>(resolve => {
        release = resolve;
      });
      return {release};
    },
    changeArea: c => {
      change = c;
    },
    failWith: message => {
      failure = message;
    },
    async findInside(strokes, page, opts) {
      calls.findInside++;
      if (failure) {
        throw new Error(failure);
      }
      const waiting = gate;
      gate = null;
      if (waiting) {
        await waiting;
      }
      const both = findInsideBoth(strokes, page, opts);
      const id = nextId++;
      areas.set(id, underInk => {
        const found = both(underInk);
        if (!found.ok) {
          throw new Error('there is no area to fill');
        }
        return found.region;
      });
      const answer = {ms: 7, id, under: sideOf(both(true)), off: sideOf(both(false))};
      if (change) {
        change(answer);
        change = null;
      }
      return answer;
    },
    async findEdge(strokes, page, opts): Promise<NativeEdgeAnswer> {
      calls.findEdge++;
      if (failure) {
        throw new Error(failure);
      }
      const ground = findEdgeGround(strokes, page, opts);
      if (!ground) {
        return {status: 'nothing', ms: 3};
      }
      const d = edgeGroundDetails(ground)!.data;
      const borders = distinct(d.borders);
      const walls = distinct(d.walls);
      const id = nextId++;
      kept.set(id, ground);
      const answer: NativeEdgeAnswer = {
        status: 'ok',
        id,
        ms: 11,
        cols: d.cols,
        rows: d.rows,
        originX: d.origin.x,
        originY: d.origin.y,
        areas: d.areas,
        near: packRuns(d.near).toString('base64'),
        enclosed: packBits(d.enclosed).toString('base64'),
        ink: packBits(d.ink).toString('base64'),
        startFree: Array.from(d.startFree),
        endFree: Array.from(d.endFree),
        borderGrids: borders.list.map(g => packBits(g).toString('base64')),
        borderOf: borders.of,
        wallGrids: walls.list.map(g => packBits(g).toString('base64')),
        wallOf: walls.of,
      };
      return counting(answer, ['near', 'enclosed', 'ink']);
    },
    async bandCells(id, underInk, boundary, core): Promise<NativeEdgeBandAnswer> {
      calls.bandCells++;
      const ground = kept.get(id);
      if (!ground) {
        throw Object.assign(new Error('the band is no longer kept'), {code: 'E_TONE_BAND_GONE'});
      }
      const found: EdgeBandCells = edgeGroundDetails(ground)!.cellsOf(underInk, boundary, core);
      const b = found.bounds ?? {left: 0, top: 0, right: 0, bottom: 0};
      const answer: NativeEdgeBandAnswer = {
        ms: 2,
        count: found.count,
        left: b.left,
        top: b.top,
        right: b.right,
        bottom: b.bottom,
        cells: packBits(found.cells).toString('base64'),
        underAt: packInts(found.underAt).toString('base64'),
        underShare: packDoubles(found.underShare).toString('base64'),
      };
      return counting(answer, ['cells', 'underAt', 'underShare']);
    },
  };
}

const inputsFor = (kind: ScreenKind, settings: ToneSettings, edge: EdgeSettings, strokes: OutlineStroke[]): WorkInputs => ({
  kind,
  settings,
  edge,
  selection: {strokes, page: PAGE},
  sampleBox: BOX,
  toneScene: toneSampleScene(BOX),
});

const sourceOf = (module: NativeGrid): NativeSource => () => Promise.resolve(module);
const missing: NativeSource = () => Promise.reject(new Error('the plugin host did not load the module ToneFillGrid'));

/** Works out the pieces of the main screen the way the screen's steps do: the module's pieces later, the others at once. */
async function workMain(store: WorkStore, inputs: WorkInputs, source: NativeSource, log: string[], opening = 1): Promise<void> {
  const keys = workKeys(inputs.kind, inputs.settings, inputs.edge, opening);
  const pieces = inputs.kind === 'edge' ? ['band', 'bandShare', 'marks', 'count'] : ['area', 'marks', 'count'];
  for (const piece of pieces as (keyof typeof keys)[]) {
    if (piece === 'area' || piece === 'band' || piece === 'bandShare') {
      await bringUpToDateLater(store, piece, keys, inputs, t => log.push(t), () => 0, source, false);
    } else {
      bringUpToDate(store, piece, keys, inputs, t => log.push(t), () => 0);
    }
  }
}

const areaOf = (store: WorkStore, kind: ScreenKind, inputs: WorkInputs, opening = 1) => currentWork(store, workKeys(kind, inputs.settings, inputs.edge, opening));

describe('the grid the screen expects of the module', () => {
  it('is the grid the JavaScript searches on', () => {
    for (const closeGaps of ['off', 'small', 'large'] as const) {
      const found = findInsideBoth(SQUARE, PAGE, {closeGaps, inner: 'fill'})(true);
      const used = usableStrokes(SQUARE);
      const shape = areaGridOf(used)!;
      expect(found.ok && [found.region.cols, found.region.rows, found.region.origin.x, found.region.origin.y]).toEqual([shape.cols, shape.rows, shape.originX, shape.originY]);
    }
    for (const width of ['narrow', 'medium', 'wide'] as const) {
      const opts = {light: 'left' as const, shadow: 'form' as const, width, closeGaps: 'small' as const};
      const ground = findEdgeGround(EDGE_DRAWING, PAGE, opts)!;
      const band = edgeBandFrom(ground, {});
      const shape = edgeGridOf(usableStrokes(EDGE_DRAWING), opts)!;
      expect([band.cols, band.rows, band.origin.x, band.origin.y]).toEqual([shape.cols, shape.rows, shape.originX, shape.originY]);
    }
    expect(areaGridOf([])).toBeNull();
    expect(edgeGridOf([], {light: 'left', shadow: 'form', width: 'medium', closeGaps: 'off'})).toBeNull();
  });
});

describe("Shape tone's area from the module (TASK-0054)", () => {
  const inputs = inputsFor('fill', DEFAULT_SETTINGS, DEFAULT_EDGE_SETTINGS, SQUARE);

  it("uses the module's answer, and does not search in JavaScript", async () => {
    const module = fakeModule();
    const store: WorkStore = new Map();
    const log: string[] = [];
    await workMain(store, inputs, sourceOf(module), log);
    expect(module.calls.findInside).toBe(1);
    expect(log.filter(t => /^screen: area native \d+ ms \(in Kotlin 7 ms\)$/.test(t))).toHaveLength(1);
    expect(log.some(t => /^screen: area native split: Kotlin 7 ms, bridge \d+ ms, unpack \d+ ms$/.test(t))).toBe(true);
    expect(log.some(t => /^screen: area \d+ ms$/.test(t))).toBe(false);
    expect(log.some(t => t.includes('native unavailable'))).toBe(false);
    const area = areaOf(store, 'fill', inputs).area!;
    // The answer is the module's (its area count says so), and its cells are the JavaScript's.
    const js = findInsideBoth(SQUARE, PAGE, {closeGaps: DEFAULT_SETTINGS.closeGaps, inner: DEFAULT_SETTINGS.inner})(true);
    expect('result' in area && area.result.ok && area.result.region.areas).toBe(NATIVE_AREAS);
    expect('result' in area && area.result.ok && js.ok && Array.from(area.result.region.cells)).toEqual(js.ok ? Array.from(js.region.cells) : []);
    // The marks and the count are worked out from it.
    expect(areaOf(store, 'fill', inputs).count).toBeGreaterThan(0);
  });

  it('works in JavaScript and says why when the module is missing', async () => {
    const store: WorkStore = new Map();
    const log: string[] = [];
    await workMain(store, inputs, missing, log);
    expect(log).toContain('screen: native unavailable: the plugin host did not load the module ToneFillGrid');
    expect(log.some(t => /^screen: area \d+ ms$/.test(t))).toBe(true);
    const area = areaOf(store, 'fill', inputs).area!;
    expect('result' in area && area.result.ok && area.result.region.areas).toBe(1);
  });

  it('works in JavaScript and says why when the module rejects', async () => {
    const module = fakeModule();
    module.failWith('out of memory');
    const store: WorkStore = new Map();
    const log: string[] = [];
    await workMain(store, inputs, sourceOf(module), log);
    expect(log).toContain('screen: native unavailable: out of memory');
    expect(log.some(t => /^screen: area \d+ ms$/.test(t))).toBe(true);
    expect(areaOf(store, 'fill', inputs).count).toBeGreaterThan(0);
  });

  it("works in JavaScript when the module's grid is not the one the JavaScript uses", async () => {
    const module = fakeModule();
    module.changeArea(answer => {
      for (const side of [answer.under, answer.off]) {
        if (side.status === 'ok') {
          side.cols += 1;
        }
      }
    });
    const store: WorkStore = new Map();
    const log: string[] = [];
    await workMain(store, inputs, sourceOf(module), log);
    expect(log.some(t => t.startsWith("screen: native unavailable: the module's grid"))).toBe(true);
    const area = areaOf(store, 'fill', inputs).area!;
    expect('result' in area && area.result.ok && area.result.region.areas).toBe(1);
  });

  it('works in JavaScript when the module sees no line where the JavaScript does', async () => {
    const module = fakeModule();
    module.changeArea(answer => {
      answer.under = {status: 'nothing'};
      answer.off = {status: 'nothing'};
    });
    const log: string[] = [];
    await workMain(new Map(), inputs, sourceOf(module), log);
    expect(log.some(t => t.startsWith('screen: native unavailable: the module found no usable line'))).toBe(true);
  });

  it('keeps an answer that arrives after the settings changed under its own settings, and does not show it', async () => {
    const module = fakeModule();
    const store: WorkStore = new Map();
    const log: string[] = [];
    const small: WorkInputs = inputsFor('fill', {...DEFAULT_SETTINGS, closeGaps: 'small'}, DEFAULT_EDGE_SETTINGS, SQUARE);
    const off: WorkInputs = inputsFor('fill', {...DEFAULT_SETTINGS, closeGaps: 'off'}, DEFAULT_EDGE_SETTINGS, SQUARE);
    const keysSmall = workKeys('fill', small.settings, small.edge, 1);
    const keysOff = workKeys('fill', off.settings, off.edge, 1);
    const slow = module.hold();
    const first = bringUpToDateLater(store, 'area', keysSmall, small, t => log.push(t), () => 0, sourceOf(module), false);
    // The tap: the new settings start their own work while the module is still working on the old.
    const second = bringUpToDateLater(store, 'area', keysOff, off, t => log.push(t), () => 0, sourceOf(module), false);
    await second;
    slow.release();
    await first;
    expect(module.calls.findInside).toBe(2);
    // The latest answer is the one for the settings on the screen; the late one is not shown.
    expect(store.get('area')!.key).toBe(keysOff.area);
    expect(currentWork(store, keysOff).area).toBeDefined();
    expect(currentWork(store, keysSmall).area).toBeUndefined();
    // It is kept: going back to it asks the module for nothing.
    const again: string[] = [];
    await bringUpToDateLater(store, 'area', keysSmall, small, t => again.push(t), () => 0, sourceOf(module), false);
    expect(again).toEqual(['screen: area kept']);
    expect(module.calls.findInside).toBe(2);
  });

  it.each(['fill', 'edge'] as const)('makes an answer the latest when the user taps away and back while it is worked out (%s)', async kind => {
    const module = fakeModule();
    const store: WorkStore = new Map();
    const piece = kind === 'fill' ? 'area' : 'band';
    const other = kind === 'fill' ? {...DEFAULT_SETTINGS, closeGaps: 'off' as const} : DEFAULT_SETTINGS;
    const first = inputsFor(kind, {...DEFAULT_SETTINGS, closeGaps: 'small'}, DEFAULT_EDGE_SETTINGS, SQUARE);
    const second = inputsFor(kind, other, {...DEFAULT_EDGE_SETTINGS, width: 'wide'}, SQUARE);
    const keys = workKeys(kind, first.settings, first.edge, 1);
    const otherKeys = workKeys(kind, second.settings, second.edge, 1);
    const ask = (k: typeof keys, i: WorkInputs) => {
      noteWanted(store, k);
      return bringUpToDateLater(store, piece, k, i, () => undefined, () => 0, sourceOf(module), false);
    };
    const slow = module.hold();
    const asked = [ask(keys, first), ask(otherKeys, second), ask(keys, first)];
    slow.release();
    await Promise.all(asked);
    expect(store.get(piece)!.key).toBe(keys[piece]);
    expect(otherKeys[piece]).not.toBe(keys[piece]);
  });

  it('asks the module once for the same settings asked twice', async () => {
    const module = fakeModule();
    const store: WorkStore = new Map();
    const keys = workKeys('fill', inputs.settings, inputs.edge, 1);
    const slow = module.hold();
    const a = bringUpToDateLater(store, 'area', keys, inputs, () => undefined, () => 0, sourceOf(module), false);
    const b = bringUpToDateLater(store, 'area', keys, inputs, () => undefined, () => 0, sourceOf(module), false);
    slow.release();
    expect((await a) > 0 && (await b) > 0).toBe(true);
    expect(module.calls.findInside).toBe(1);
  });

  it('drops an answer that arrives after the screen was opened again', async () => {
    const module = fakeModule();
    const store: WorkStore = new Map();
    const keys = workKeys('fill', inputs.settings, inputs.edge, 1);
    const slow = module.hold();
    const late = bringUpToDateLater(store, 'area', keys, inputs, () => undefined, () => 0, sourceOf(module), false);
    forgetWork(store);
    slow.release();
    await late;
    expect(store.size).toBe(0);
  });
});

describe("Edge tone's band from the module (TASK-0054)", () => {
  const inputs = inputsFor('edge', DEFAULT_SETTINGS, DEFAULT_EDGE_SETTINGS, EDGE_DRAWING);
  const js = (settings: ToneSettings = inputs.settings, edge: EdgeSettings = inputs.edge) => {
    const store: WorkStore = new Map();
    const at = inputsFor('edge', settings, edge, EDGE_DRAWING);
    const keys = workKeys('edge', settings, edge, 1);
    for (const piece of ['band', 'bandShare', 'marks', 'count'] as const) {
      bringUpToDate(store, piece, keys, at, () => undefined, () => 0);
    }
    return currentWork(store, keys);
  };

  it("uses the module's band and its share, and does not search in JavaScript", async () => {
    const module = fakeModule();
    const store: WorkStore = new Map();
    const log: string[] = [];
    await workMain(store, inputs, sourceOf(module), log);
    expect(module.calls.findEdge).toBe(1);
    expect(log.some(t => /^screen: band native \d+ ms \(in Kotlin 11 ms\)$/.test(t))).toBe(true);
    expect(log.some(t => /^screen: band's share native \d+ ms \(in Kotlin \d+ ms\)$/.test(t))).toBe(true);
    expect(log.some(t => /^screen: band native split: Kotlin 11 ms, bridge \d+ ms, unpack \d+ ms$/.test(t))).toBe(true);
    expect(log.some(t => /^screen: band \d+ ms$/.test(t))).toBe(false);
    expect(log.some(t => t.includes('native unavailable'))).toBe(false);
    // The same band, cell for cell and mark for mark, as the JavaScript's.
    const now = areaOf(store, 'edge', inputs);
    const before = js();
    const a = now.bandShare as {result: {ok: boolean; band: {cells: Uint8Array}}};
    const b = before.bandShare as {result: {ok: boolean; band: {cells: Uint8Array}}};
    expect(Array.from(a.result.band.cells)).toEqual(Array.from(b.result.band.cells));
    expect(now.marks).toEqual(before.marks);
    expect(now.count).toBe(before.count);
  });

  it('works in JavaScript and says why when the module is missing, band and share both', async () => {
    const store: WorkStore = new Map();
    const log: string[] = [];
    await workMain(store, inputs, missing, log);
    expect(log.filter(t => t.startsWith('screen: native unavailable'))).toHaveLength(1);
    expect(log.some(t => /^screen: band \d+ ms$/.test(t))).toBe(true);
    expect(log.some(t => /^screen: band's share \d+ ms$/.test(t))).toBe(true);
    expect(areaOf(store, 'edge', inputs).marks).toEqual(js().marks);
  });

  it('works in JavaScript and says why when findEdge rejects', async () => {
    const module = fakeModule();
    module.failWith('boom');
    const store: WorkStore = new Map();
    const log: string[] = [];
    await workMain(store, inputs, sourceOf(module), log);
    expect(log).toContain('screen: native unavailable: boom');
    expect(module.calls.bandCells).toBe(0);
    expect(areaOf(store, 'edge', inputs).marks).toEqual(js().marks);
  });

  it('asks the module again for the band when it has dropped the id, and the answer is the same', async () => {
    const module = fakeModule();
    const store: WorkStore = new Map();
    const log: string[] = [];
    await workMain(store, inputs, sourceOf(module), log);
    expect(module.calls.findEdge).toBe(1);
    // The module drops its grids; the screen goes to another Boundary, which needs a band from them.
    module.dropAll();
    const hard = inputsFor('edge', {...DEFAULT_SETTINGS, boundary: 'hard'}, DEFAULT_EDGE_SETTINGS, EDGE_DRAWING);
    const log2: string[] = [];
    await workMain(store, hard, sourceOf(module), log2);
    expect(log2).toContain('screen: band native gone from the module, asked again');
    expect(module.calls.findEdge).toBe(2);
    expect(log2.some(t => t.includes('native unavailable'))).toBe(false);
    expect(log2.some(t => /^screen: band \d+ ms$/.test(t))).toBe(false);
    const now = areaOf(store, 'edge', hard);
    expect(now.marks).toEqual(js(hard.settings).marks);
  });

  it('works the band out in JavaScript when the module cannot give it again', async () => {
    const module = fakeModule();
    const store: WorkStore = new Map();
    await workMain(store, inputs, sourceOf(module), []);
    module.dropAll();
    module.failWith('gone for good');
    const hard = inputsFor('edge', {...DEFAULT_SETTINGS, boundary: 'hard'}, DEFAULT_EDGE_SETTINGS, EDGE_DRAWING);
    const log: string[] = [];
    // findEdge now fails too, so the band's share is worked out in JavaScript, band included.
    await workMain(store, hard, sourceOf(module), log);
    expect(log.some(t => t.startsWith('screen: native unavailable: gone for good'))).toBe(true);
    expect(areaOf(store, 'edge', hard).marks).toEqual(js(hard.settings).marks);
  });

  it('uses a kept band for a choice already tried without asking the module', async () => {
    const module = fakeModule();
    const store: WorkStore = new Map();
    await workMain(store, inputs, sourceOf(module), []);
    const hard = inputsFor('edge', {...DEFAULT_SETTINGS, boundary: 'hard'}, DEFAULT_EDGE_SETTINGS, EDGE_DRAWING);
    await workMain(store, hard, sourceOf(module), []);
    const calls = {...module.calls};
    const log: string[] = [];
    await workMain(store, inputs, sourceOf(module), log);
    expect(log).toContain("screen: band's share kept");
    expect(module.calls).toEqual(calls);
  });
});

describe('the lines of Shape tone from the module (TASK-0079)', () => {
  /** Area, marks and count as the screen's steps run them, with the module's pieces through bringUpToDateLater. */
  const run = async (store: WorkStore, inputs: WorkInputs, module: Fake | null, log: string[], compare = false) => {
    const keys = workKeys('fill', inputs.settings, inputs.edge, 1);
    const source = module ? sourceOf(module) : missing;
    await bringUpToDateLater(store, 'area', keys, inputs, t => log.push(t), () => 0, source, compare);
    await bringUpToDateLater(store, 'marks', keys, inputs, t => log.push(t), () => 0, source, compare);
    bringUpToDate(store, 'count', keys, inputs, t => log.push(t), () => 0);
    return currentWork(store, keys);
  };
  const withSettings = (patch: Partial<ToneSettings>): WorkInputs => inputsFor('fill', {...DEFAULT_SETTINGS, ...patch}, DEFAULT_EDGE_SETTINGS, SQUARE);

  const CASES: [string, Partial<ToneSettings>][] = [
    ['the default settings', {}],
    ['Along with Hand Loose and Form', {pattern: 'along', hand: 'loose', shading: 'form', light: 'upLeft'}],
    ['Dots, Flat, with a background under the shade only', {pattern: 'dots', shading: 'flat', light: 'left', background: 0, covers: 'shade'}],
    ['a White tone on a background with its own area', {shade: 254, background: 0}],
  ];
  for (const [name, patch] of CASES) {
    it('gives the lines the JavaScript gives: ' + name, async () => {
      const inputs = withSettings(patch);
      const module = fakeModule();
      const log: string[] = [];
      const native = await run(new Map(), inputs, module, log);
      const js = await run(new Map(), inputs, null, []);
      expect(module.calls.toneLines).toBe(1);
      expect(native.marks).toEqual(js.marks);
      expect(native.count).toEqual(js.count);
      expect(log).toContain('screen: marks native 0 ms (in Kotlin 13 ms)');
      expect(keptPictureOf(native.marks!)).toEqual(expect.any(Number));
      expect(keptPictureOf(js.marks!)).toBeUndefined();
      // The user's own lines go along with the request, once.
      expect(module.requests[0].own.counts).toEqual([SQUARE[0].points.length]);
      expect(module.requests[0].own.layers).toEqual([2]);
    });
  }

  it('does not have the area found again for a tap that changes only the lines', async () => {
    const module = fakeModule();
    const store: WorkStore = new Map();
    await run(store, withSettings({}), module, []);
    await run(store, withSettings({density: 60}), module, []);
    expect(module.calls).toMatchObject({findInside: 1, toneLines: 2});
  });

  it('has the area found again when the module has dropped it', async () => {
    const module = fakeModule();
    const store: WorkStore = new Map();
    await run(store, withSettings({}), module, []);
    module.dropAreas();
    const log: string[] = [];
    const inputs = withSettings({density: 60});
    const got = await run(store, inputs, module, log);
    expect(log).toContain('screen: marks native area gone from the module, found again');
    expect(module.calls).toMatchObject({findInside: 2, toneLines: 3});
    expect(got.marks).toEqual((await run(new Map(), inputs, null, [])).marks);
  });

  it('works the lines out in JavaScript, and says why, when the module answers an error or lines that do not fit', async () => {
    const module = fakeModule();
    module.failLinesWith('out of memory');
    const log: string[] = [];
    const inputs = withSettings({});
    const got = await run(new Map(), inputs, module, log);
    expect(log).toContain('screen: native unavailable: out of memory');
    expect(log).toContain('screen: marks 0 ms');
    expect(got.marks).toEqual((await run(new Map(), inputs, null, [])).marks);

    const broken = fakeModule();
    broken.changeLines(answer => {
      answer.tone.points = answer.tone.points.slice(0, 8);
    });
    const second: string[] = [];
    await run(new Map(), inputs, broken, second);
    expect(second.some(t => t.startsWith('screen: native unavailable: the module'))).toBe(true);
  });

  it('does not ask the module for lines when the area was worked out in JavaScript', async () => {
    const module = fakeModule();
    module.failWith('no search today');
    const log: string[] = [];
    await run(new Map(), withSettings({}), module, log);
    expect(module.calls.toneLines).toBe(0);
    expect(log.filter(t => t.startsWith('screen: native unavailable'))).toHaveLength(1);
  });

  it('does not make the latest an answer for settings the screen has left, also when it went back to settings it had', async () => {
    const module = fakeModule();
    const store: WorkStore = new Map();
    const first = withSettings({});
    await run(store, first, module, []);
    const keys = workKeys('fill', first.settings, first.edge, 1);
    const next = withSettings({density: 60});
    const nextKeys = workKeys('fill', next.settings, next.edge, 1);
    noteWanted(store, nextKeys);
    const held = module.holdLines();
    const late = bringUpToDateLater(store, 'marks', nextKeys, next, () => undefined, () => 0, sourceOf(module), false);
    await new Promise(resolve => setTimeout(resolve, 0));
    // The user taps back: the screen has these lines already, and starts no search.
    noteWanted(store, keys);
    held.release();
    await late;
    expect(currentWork(store, keys).marks).toBeDefined();
    expect(currentWork(store, nextKeys).marks).toBeUndefined();
    // The late answer is kept under its own settings.
    const log: string[] = [];
    await bringUpToDateLater(store, 'marks', nextKeys, next, t => log.push(t), () => 0, sourceOf(module), false);
    expect(log).toEqual(['screen: marks kept']);
  });

  it('compares the lines once, when the screen says the pictures show them', async () => {
    resetNativeComparison();
    const module = fakeModule();
    const inputs = withSettings({});
    const keys = workKeys('fill', inputs.settings, inputs.edge, 1);
    const log: string[] = [];
    await run(new Map(), inputs, module, log, true);
    expect(log.some(t => t.includes('compare lines'))).toBe(false);
    compareLinesOnScreen('other marks');
    expect(log.some(t => t.includes('compare lines'))).toBe(false);
    compareLinesOnScreen(keys.marks);
    compareLinesOnScreen(keys.marks);
    expect(log.filter(t => /^screen: marks compare lines native (\d+), js \1, differ 0$/.test(t))).toHaveLength(1);
    await run(new Map(), withSettings({density: 60}), module, log, true);
    compareLinesOnScreen(workKeys('fill', {...inputs.settings, density: 60}, inputs.edge, 1).marks);
    expect(log.filter(t => t.includes('compare lines'))).toHaveLength(1);
  });

  it('counts the lines that differ', async () => {
    resetNativeComparison();
    const module = fakeModule();
    module.changeLines(answer => {
      const bytes = Buffer.from(answer.tone.points, 'base64');
      bytes.writeDoubleLE(bytes.readDoubleLE(0) + 0.5, 0);
      answer.tone.points = bytes.toString('base64');
    });
    const inputs = withSettings({});
    const log: string[] = [];
    await run(new Map(), inputs, module, log, true);
    compareLinesOnScreen(workKeys('fill', inputs.settings, inputs.edge, 1).marks);
    expect(log.some(t => /^screen: marks compare lines native \d+, js \d+, differ 1$/.test(t))).toBe(true);
    expect(log.some(t => t.startsWith('screen: marks compare first differing line 0: '))).toBe(true);
  });

  it('draws the pictures from the lines the module holds, and sends them once it has dropped them', async () => {
    const drawn: number[] = [];
    let sent = 0;
    let dropped = false;
    const pictures: NativePictures = {
      keepMarks: async () => {
        sent++;
        return 900;
      },
      drawPart: async (id, part) => {
        if (dropped && id === 7) {
          throw Object.assign(new Error('gone'), {code: 'E_TONE_MARKS_GONE'});
        }
        drawn.push(id);
        return {uri: part.box + drawn.length, ms: 1};
      },
    };
    const marks = (): PictureMarks => ({points: [], counts: [], widths: [], layers: []});
    const wanted = (key: string): WantedPicture => ({marksKey: key, marks, kept: 7, part: {box: 'sample', x: 0, y: 0, scale: 1, width: 1, height: 1, ground: '', shade: '', background: '', ink: '', minLinePx: 0}});
    const maker = createPictureMaker(async () => pictures, () => undefined, () => 0, () => undefined);
    const settle = () => new Promise(resolve => setTimeout(resolve, 0));
    maker.want('sample', wanted('a'));
    await settle();
    expect([sent, drawn]).toEqual([0, [7]]);
    dropped = true;
    maker.want('sample', wanted('b'));
    await settle();
    expect([sent, drawn]).toEqual([1, [7, 900]]);
  });

  it('names the settings on the line of a tap', () => {
    const settings = {...DEFAULT_SETTINGS, pattern: 'along' as const, size: 'fine' as const, hand: 'loose' as const, shading: 'form' as const, density: 40};
    expect(tapLine(100, 940, 1, settings)).toBe('screen: tap to result 840 ms, 1 tap, pattern=along size=fine hand=loose shading=form density=40');
  });

  it('refuses lines whose parts do not fit together', () => {
    const packed = packLines([{a: {x: 1, y: 2}, b: {x: 3, y: 4}, widthPx: 1}]);
    expect(linesFromNative(packed)).toEqual([{a: {x: 1, y: 2}, b: {x: 3, y: 4}, widthPx: 1}]);
    expect(() => linesFromNative({...packed, widths: ''})).toThrow('do not fit together');
  });
});

describe('the lines of Edge tone from the module (TASK-0090)', () => {
  /** Band, share, marks and count as the screen's steps run them, with the module's pieces through bringUpToDateLater. */
  const run = async (store: WorkStore, inputs: WorkInputs, module: Fake | null, log: string[], compare = false) => {
    const keys = workKeys('edge', inputs.settings, inputs.edge, 1);
    const source = module ? sourceOf(module) : missing;
    for (const piece of ['band', 'bandShare', 'marks'] as const) {
      await bringUpToDateLater(store, piece, keys, inputs, t => log.push(t), () => 0, source, compare);
    }
    bringUpToDate(store, 'count', keys, inputs, t => log.push(t), () => 0);
    return currentWork(store, keys);
  };
  const withSettings = (patch: Partial<ToneSettings>, edge: Partial<EdgeSettings> = {}): WorkInputs =>
    inputsFor('edge', {...DEFAULT_SETTINGS, ...patch}, {...DEFAULT_EDGE_SETTINGS, ...edge}, EDGE_DRAWING);
  const inJs = async (inputs: WorkInputs) => (await run(new Map(), inputs, null, [])).marks;

  const CASES: [string, Partial<ToneSettings>, Partial<EdgeSettings>?][] = [
    ['the default settings', {}],
    ['Along with Hand Loose and a Hard boundary with Core', {pattern: 'along', hand: 'loose', boundary: 'hard', core: true}],
    ['Strokes', {hand: 'steady'}, {strokes: true}],
    ['Dots on a background', {pattern: 'dots', background: 0}],
    ['a White tone on a background with its own band', {shade: 254, background: 0}],
  ];
  for (const [name, patch, edge] of CASES) {
    it('gives the lines the JavaScript gives, and unpacks no large grid: ' + name, async () => {
      const inputs = withSettings(patch, edge);
      const module = fakeModule();
      const log: string[] = [];
      const native = await run(new Map(), inputs, module, log);
      expect(module.unpacked).toEqual({near: 0, enclosed: 0, ink: 0, cells: 0, underAt: 0, underShare: 0});
      expect(module.calls.edgeLines).toBe(1);
      // One search serves the marks and the background, also when the two have bands of their own (TASK-0057).
      expect(module.calls.findEdge).toBe(1);
      const js = await run(new Map(), inputs, null, []);
      expect(native.marks).toEqual(js.marks);
      expect(native.count).toEqual(js.count);
      expect(log).toContain('screen: marks native 0 ms (in Kotlin 13 ms)');
      expect(log.some(t => t.includes('native unavailable'))).toBe(false);
      expect(keptPictureOf(native.marks!)).toEqual(expect.any(Number));
      expect(keptPictureOf(js.marks!)).toBeUndefined();
      expect(module.edgeRequests[0].own.layers).toEqual(EDGE_DRAWING.map(() => 2));
      if (patch.shade === 254) {
        expect(module.edgeRequests[0].underInk).not.toBe(module.edgeRequests[0].backgroundUnderInk);
      }
    });
  }

  it("unpacks the band when Replace reads its cells, and they are the JavaScript's", async () => {
    const inputs = withSettings({});
    const module = fakeModule();
    const native = await run(new Map(), inputs, module, []);
    const js = await run(new Map(), inputs, null, []);
    type Read = {result: {band: {cells: Uint8Array; toLine: Float64Array}}};
    const a = (native.bandShare as Read).result.band;
    const b = (js.bandShare as Read).result.band;
    expect(Array.from(a.cells)).toEqual(Array.from(b.cells));
    expect(module.unpacked.cells).toBe(1);
    expect(module.unpacked.near).toBe(0);
    expect(Array.from(a.toLine)).toEqual(Array.from(b.toLine));
    expect(module.unpacked.near).toBe(1);
  });

  it('does not send the band again for a tap that changes only the lines', async () => {
    const module = fakeModule();
    const store: WorkStore = new Map();
    await run(store, withSettings({}), module, []);
    await run(store, withSettings({density: 60}), module, []);
    expect(module.calls).toMatchObject({findEdge: 1, bandCells: 1, edgeLines: 2});
  });

  it('has the band found again, once, when the module has dropped it', async () => {
    const module = fakeModule();
    const store: WorkStore = new Map();
    await run(store, withSettings({}), module, []);
    module.dropAll();
    const log: string[] = [];
    const inputs = withSettings({density: 60});
    const got = await run(store, inputs, module, log);
    expect(log).toContain('screen: band native gone from the module, asked again');
    expect(module.calls).toMatchObject({findEdge: 2, edgeLines: 3});
    expect(got.marks).toEqual(await inJs(inputs));
  });

  it('works the lines out in JavaScript, and says why, when the module answers an error or lines that do not fit', async () => {
    const inputs = withSettings({});
    const js = await inJs(inputs);
    const module = fakeModule();
    module.failLinesWith('out of memory');
    const log: string[] = [];
    expect((await run(new Map(), inputs, module, log)).marks).toEqual(js);
    expect(log).toContain('screen: native unavailable: out of memory');
    expect(log).toContain('screen: marks 0 ms');

    const broken = fakeModule();
    broken.changeLines(answer => {
      answer.tone.points = answer.tone.points.slice(0, 8);
    });
    const second: string[] = [];
    expect((await run(new Map(), inputs, broken, second)).marks).toEqual(js);
    expect(second.some(t => t.startsWith('screen: native unavailable: the module'))).toBe(true);
  });

  it('does not ask the module for lines when the band was worked out in JavaScript', async () => {
    const module = fakeModule();
    module.failWith('no band today');
    const log: string[] = [];
    await run(new Map(), withSettings({}), module, log);
    expect(module.calls.edgeLines).toBe(0);
    expect(log.filter(t => t.startsWith('screen: native unavailable'))).toHaveLength(1);
  });

  it('keeps a late answer under its own settings and does not show it', async () => {
    const module = fakeModule();
    const store: WorkStore = new Map();
    const first = withSettings({});
    await run(store, first, module, []);
    const keys = workKeys('edge', first.settings, first.edge, 1);
    const next = withSettings({density: 60});
    const nextKeys = workKeys('edge', next.settings, next.edge, 1);
    noteWanted(store, nextKeys);
    const held = module.holdLines();
    const late = bringUpToDateLater(store, 'marks', nextKeys, next, () => undefined, () => 0, sourceOf(module), false);
    await new Promise(resolve => setTimeout(resolve, 0));
    noteWanted(store, keys);
    held.release();
    await late;
    expect(currentWork(store, keys).marks).toBeDefined();
    expect(currentWork(store, nextKeys).marks).toBeUndefined();
  });

  it("compares Edge tone's lines once, after the pictures, also when Shape tone's were compared", async () => {
    resetNativeComparison();
    const module = fakeModule();
    const shape = inputsFor('fill', DEFAULT_SETTINGS, DEFAULT_EDGE_SETTINGS, SQUARE);
    const shapeKeys = workKeys('fill', shape.settings, shape.edge, 1);
    const log: string[] = [];
    const store: WorkStore = new Map();
    await bringUpToDateLater(store, 'area', shapeKeys, shape, t => log.push(t), () => 0, sourceOf(module), true);
    await bringUpToDateLater(store, 'marks', shapeKeys, shape, t => log.push(t), () => 0, sourceOf(module), true);
    compareLinesOnScreen(shapeKeys.marks);
    const inputs = withSettings({});
    const keys = workKeys('edge', inputs.settings, inputs.edge, 1);
    await run(new Map(), inputs, module, log, true);
    expect(log.filter(t => t.includes('compare lines'))).toHaveLength(1);
    compareLinesOnScreen(keys.marks);
    compareLinesOnScreen(keys.marks);
    expect(log.filter(t => /^screen: marks compare lines native (\d+), js \1, differ 0$/.test(t))).toHaveLength(2);
  });
});

describe('the comparison with the JavaScript (COMPARE_NATIVE_WITH_JS)', () => {
  const run = async (kind: ScreenKind, strokes: OutlineStroke[], module: NativeGrid, compare: boolean) => {
    resetNativeComparison();
    const at = inputsFor(kind, DEFAULT_SETTINGS, DEFAULT_EDGE_SETTINGS, strokes);
    const keys = workKeys(kind, at.settings, at.edge, 1);
    const log: string[] = [];
    const store: WorkStore = new Map();
    for (const piece of kind === 'edge' ? (['band', 'bandShare'] as const) : (['area'] as const)) {
      await bringUpToDateLater(store, piece, keys, at, t => log.push(t), () => 0, sourceOf(module), compare);
    }
    return log;
  };

  it('writes nothing when it is off', async () => {
    expect((await run('fill', SQUARE, fakeModule(), false)).some(t => t.includes('compare'))).toBe(false);
    expect((await run('edge', EDGE_DRAWING, fakeModule(), false)).some(t => t.includes('compare'))).toBe(false);
  });

  it('counts no difference when the module gives the JavaScript answer, for the area and the band, once', async () => {
    const area = await run('fill', SQUARE, fakeModule(), true);
    expect(area.filter(t => /^screen: area compare cells native (\d+), js \1, differ 0$/.test(t))).toHaveLength(1);
    const band = await run('edge', EDGE_DRAWING, fakeModule(), true);
    expect(band.filter(t => /^screen: band compare cells native (\d+), js \1, differ 0$/.test(t))).toHaveLength(1);
    expect(band.some(t => t.startsWith('screen: band compare largest difference in the share 0'))).toBe(true);
    // Once after the plugin starts: a second worked-out area does not compare again.
    const module = fakeModule();
    const at = inputsFor('fill', DEFAULT_SETTINGS, DEFAULT_EDGE_SETTINGS, SQUARE);
    resetNativeComparison();
    const log: string[] = [];
    for (const closeGaps of ['off', 'small'] as const) {
      const next = {...at, settings: {...at.settings, closeGaps}};
      await bringUpToDateLater(new Map(), 'area', workKeys('fill', next.settings, next.edge, 1), next, t => log.push(t), () => 0, sourceOf(module), true);
    }
    expect(log.filter(t => t.includes('area compare cells'))).toHaveLength(1);
  });

  it('counts the cells that differ and says where', async () => {
    const module = fakeModule();
    module.changeArea(answer => {
      if (answer.under.status === 'ok') {
        // One cell of the area is missing from the module's answer.
        const bytes = Buffer.from(answer.under.cells, 'base64');
        for (let i = 0; i < bytes.length; i++) {
          if (bytes[i] !== 0) {
            bytes[i] &= bytes[i] - 1;
            break;
          }
        }
        answer.under.cells = bytes.toString('base64');
      }
    });
    const log = await run('fill', SQUARE, module, true);
    expect(log.some(t => /^screen: area compare cells native \d+, js \d+, differ 1$/.test(t))).toBe(true);
    expect(log.some(t => t.startsWith('screen: area compare first differing cells (col,row): '))).toBe(true);
  });
});

describe('the module as src/supernote.ts reads it (TASK-0054)', () => {
  const modules = NativeModules as unknown as Record<string, unknown>;
  afterEach(() => {
    delete modules.ToneFillGrid;
  });

  it('rejects, saying why, when the plugin host did not load the module', async () => {
    await expect(readNativeGrid()).rejects.toThrow('the plugin host did not load the module ToneFillGrid');
  });

  it('rejects when the module is of another version', async () => {
    modules.ToneFillGrid = {version: () => Promise.resolve(NATIVE_VERSION - 1)};
    await expect(readNativeGrid()).rejects.toThrow('the module is version ' + (NATIVE_VERSION - 1) + ', this plugin reads version ' + NATIVE_VERSION);
  });

  it('passes the strokes flat, as the module takes them, and gives its answers back', async () => {
    const findInside = jest.fn(() => Promise.resolve({ms: 1, under: {status: 'nothing'}, off: {status: 'nothing'}}));
    modules.ToneFillGrid = {version: () => Promise.resolve(NATIVE_VERSION), findInside};
    const grid = await readNativeGrid();
    const answer = await grid.findInside(
      [
        {points: [{x: 1, y: 2}, {x: 3, y: NaN}, {x: 5, y: 6}], widthPx: 4},
        {points: [{x: 9, y: 9}], widthPx: 4},
      ],
      {width: 100, height: 200},
      {closeGaps: 'small', inner: 'each'},
    );
    // The point that is not a number goes, and so does the stroke with one point, as in the JavaScript.
    expect(findInside).toHaveBeenCalledWith([1, 2, 5, 6], [2], [4], 100, 200, 'small', 'each');
    expect(answer.ms).toBe(1);
  });

  it('passes the settings of the lines flat, as ToneFillGridModule reads them', async () => {
    const toneLinesCall = jest.fn(() => Promise.resolve({ms: 1}));
    modules.ToneFillGrid = {version: () => Promise.resolve(NATIVE_VERSION), toneLines: toneLinesCall};
    const grid = await readNativeGrid();
    const own = {points: [1, 2, 3, 4], counts: [2], widths: [5], layers: [2]};
    const request = {underInk: true, background: 'shade' as const, backgroundUnderInk: false, penUnitsPerPx: 90, penMin: 100, own};
    const flat = {...request, pattern: 'dots', angle: 45, density: 30, size: 'fine'};
    await grid.toneLines(3, {...request, options: {pattern: 'dots', angle: 45, density: 30, size: 'fine', fade: {shape: 'none', direction: 'down', toward: 'edges', to: 0}}});
    expect(toneLinesCall).toHaveBeenLastCalledWith(3, {...flat, hand: 'even', towardLight: 'stops', shape: 'none', direction: 'down', toward: 'edges', to: 0});
    const profile = {reach: 0.5, boundary: 'hard' as const, core: true};
    await grid.toneLines(3, {
      ...request,
      options: {pattern: 'dots', angle: 45, density: 30, size: 'fine', hand: 'loose', towardLight: 'breaksUp', fade: {shape: 'lit', direction: 'up', toward: 'middle', to: 10, profile}},
    });
    expect(toneLinesCall).toHaveBeenLastCalledWith(3, {...flat, hand: 'loose', towardLight: 'breaksUp', shape: 'lit', direction: 'up', toward: 'middle', to: 10, profile});
  });
});

describe("the module's edgeLines as src/supernote.ts calls it (TASK-0090)", () => {
  const modules = NativeModules as unknown as Record<string, unknown>;
  afterEach(() => {
    delete modules.ToneFillGrid;
  });

  it('passes the request flat, as ToneFillGridModule reads it', async () => {
    const call = jest.fn(() => Promise.resolve({ms: 1}));
    modules.ToneFillGrid = {version: () => Promise.resolve(NATIVE_VERSION), edgeLines: call};
    const grid = await readNativeGrid();
    const own = {points: [1, 2, 3, 4], counts: [2], widths: [5], layers: [2]};
    const rest = {underInk: true, boundary: 'hard' as const, core: true, background: true, backgroundUnderInk: false, penUnitsPerPx: 90, penMin: 100, own};
    await grid.edgeLines(4, {...rest, options: {pattern: 'strokes', angle: 45, density: 30, size: 'fine', fade: {shape: 'none', direction: 'down', toward: 'edges', to: 0}}});
    expect(call).toHaveBeenLastCalledWith(4, {...rest, pattern: 'strokes', angle: 45, density: 30, size: 'fine', hand: 'even', towardLight: 'stops'});
  });
});

describe('runInTurns with steps that finish later (TASK-0054)', () => {
  it('starts the next step when the step before has settled, not before', async () => {
    const ran: string[] = [];
    let finish: () => void = () => undefined;
    let done = 0;
    runInTurns(
      [
        () => {
          ran.push('a');
          return new Promise<void>(resolve => {
            finish = resolve;
          });
        },
        () => {
          ran.push('b');
        },
      ],
      run => {
        run();
        return () => undefined;
      },
      () => done++,
    );
    expect(ran).toEqual(['a']);
    finish();
    await Promise.resolve();
    await Promise.resolve();
    expect(ran).toEqual(['a', 'b']);
    expect(done).toBe(1);
  });

  it('does not start the next step, or finish, when stopped while a step works', async () => {
    const ran: string[] = [];
    let finish: () => void = () => undefined;
    let done = 0;
    const stop = runInTurns(
      [
        () => {
          ran.push('a');
          return new Promise<void>(resolve => {
            finish = resolve;
          });
        },
        () => {
          ran.push('b');
        },
      ],
      run => {
        run();
        return () => undefined;
      },
      () => done++,
    );
    stop();
    finish();
    await Promise.resolve();
    await Promise.resolve();
    expect(ran).toEqual(['a']);
    expect(done).toBe(0);
  });
});
